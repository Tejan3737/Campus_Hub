-- ============================================================================
-- Campus Hub — MySQL 8 Triggers (Aiven Compatible: No DEFINER clause)
-- ============================================================================

DROP TRIGGER IF EXISTS trg_event_reg_before_insert;
DROP TRIGGER IF EXISTS trg_event_reg_after_insert;
DROP TRIGGER IF EXISTS trg_event_reg_after_update;
DROP TRIGGER IF EXISTS trg_event_reg_after_delete;
DROP TRIGGER IF EXISTS trg_club_membership_after_insert;
DROP TRIGGER IF EXISTS trg_club_membership_after_update;
DROP TRIGGER IF EXISTS trg_lost_found_before_update;
DROP TRIGGER IF EXISTS trg_lost_found_after_update;
DROP TRIGGER IF EXISTS trg_marketplace_inquiry_after_insert;
DROP TRIGGER IF EXISTS trg_skill_post_after_insert;

DELIMITER //

-- 1. Enforce event capacity and active lifecycle before inserting a registration
CREATE TRIGGER trg_event_reg_before_insert
BEFORE INSERT ON event_registrations
FOR EACH ROW
BEGIN
  DECLARE v_max INT UNSIGNED;
  DECLARE v_registered INT UNSIGNED;
  DECLARE v_lifecycle VARCHAR(32);

  SELECT max_participants, registered_participants, lifecycle_status
    INTO v_max, v_registered, v_lifecycle
    FROM events
   WHERE event_id = NEW.event_id;

  IF v_lifecycle IN ('Cancelled', 'Completed') THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Cannot register: event is cancelled or already completed.';
  END IF;

  IF NEW.status = 'Registered' AND v_registered >= v_max THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Cannot register: event has reached maximum participant capacity.';
  END IF;
END //

-- 2. Sync participant count, student stat, notification, and audit log on registration
CREATE TRIGGER trg_event_reg_after_insert
AFTER INSERT ON event_registrations
FOR EACH ROW
BEGIN
  DECLARE v_event_title VARCHAR(180);

  IF NEW.status = 'Registered' THEN
    UPDATE events
       SET registered_participants = registered_participants + 1
     WHERE event_id = NEW.event_id;

    IF NEW.user_id IS NOT NULL THEN
      UPDATE student_profiles
         SET events_joined_count = events_joined_count + 1
       WHERE user_id = NEW.user_id;

      SELECT title INTO v_event_title FROM events WHERE event_id = NEW.event_id;

      INSERT INTO notifications (user_id, type, title, message)
      VALUES (
        NEW.user_id,
        'event_registration',
        'Event Registration Confirmed',
        CONCAT('You are registered for ', COALESCE(v_event_title, 'campus event'), '.')
      );
    END IF;
  END IF;

  INSERT INTO audit_logs (table_name, record_id, action, actor_info, details)
  VALUES (
    'event_registrations',
    NEW.registration_id,
    'INSERT',
    NEW.attendee_email,
    CONCAT('Registered for event_id=', NEW.event_id, ' with status=', NEW.status)
  );
END //

-- 3. Keep participant count synchronized if a registration is cancelled or restored
CREATE TRIGGER trg_event_reg_after_update
AFTER UPDATE ON event_registrations
FOR EACH ROW
BEGIN
  IF OLD.status <> 'Cancelled' AND NEW.status = 'Cancelled' THEN
    UPDATE events
       SET registered_participants = GREATEST(0, registered_participants - 1)
     WHERE event_id = NEW.event_id;
  ELSEIF OLD.status = 'Cancelled' AND NEW.status = 'Registered' THEN
    UPDATE events
       SET registered_participants = registered_participants + 1
     WHERE event_id = NEW.event_id;
  END IF;

  IF OLD.status <> NEW.status THEN
    INSERT INTO audit_logs (table_name, record_id, action, actor_info, details)
    VALUES (
      'event_registrations',
      NEW.registration_id,
      'UPDATE',
      NEW.attendee_email,
      CONCAT('Registration status changed from ', OLD.status, ' to ', NEW.status)
    );
  END IF;
END //

-- 4. Decrement participant count when a registration record is deleted
CREATE TRIGGER trg_event_reg_after_delete
AFTER DELETE ON event_registrations
FOR EACH ROW
BEGIN
  IF OLD.status = 'Registered' THEN
    UPDATE events
       SET registered_participants = GREATEST(0, registered_participants - 1)
     WHERE event_id = OLD.event_id;
  END IF;

  INSERT INTO audit_logs (table_name, record_id, action, actor_info, details)
  VALUES (
    'event_registrations',
    OLD.registration_id,
    'DELETE',
    OLD.attendee_email,
    CONCAT('Removed registration for event_id=', OLD.event_id)
  );
END //

-- 5. Sync club member_count when an Active membership is added
CREATE TRIGGER trg_club_membership_after_insert
AFTER INSERT ON club_memberships
FOR EACH ROW
BEGIN
  IF NEW.status = 'Active' THEN
    UPDATE clubs
       SET member_count = member_count + 1
     WHERE club_id = NEW.club_id;
  END IF;

  INSERT INTO audit_logs (table_name, record_id, action, actor_info, details)
  VALUES (
    'club_memberships',
    NEW.membership_id,
    'INSERT',
    CONCAT('user_id=', NEW.user_id),
    CONCAT('Added membership to club_id=', NEW.club_id, ' as ', NEW.club_role, ' (', NEW.status, ')')
  );
END //

-- 6. Sync club member_count when membership status changes (Pending <-> Active <-> Removed)
CREATE TRIGGER trg_club_membership_after_update
AFTER UPDATE ON club_memberships
FOR EACH ROW
BEGIN
  IF OLD.status <> 'Active' AND NEW.status = 'Active' THEN
    UPDATE clubs
       SET member_count = member_count + 1
     WHERE club_id = NEW.club_id;
  ELSEIF OLD.status = 'Active' AND NEW.status <> 'Active' THEN
    UPDATE clubs
       SET member_count = GREATEST(0, member_count - 1)
     WHERE club_id = NEW.club_id;
  END IF;

  IF OLD.status <> NEW.status OR OLD.club_role <> NEW.club_role THEN
    INSERT INTO audit_logs (table_name, record_id, action, actor_info, details)
    VALUES (
      'club_memberships',
      NEW.membership_id,
      'UPDATE',
      CONCAT('user_id=', NEW.user_id),
      CONCAT('Membership status: ', OLD.status, ' -> ', NEW.status, '; role: ', OLD.club_role)
    );
  END IF;
END //

-- 7. Automatically stamp or clear resolved_at on Lost & Found status changes
CREATE TRIGGER trg_lost_found_before_update
BEFORE UPDATE ON lost_found_reports
FOR EACH ROW
BEGIN
  IF OLD.status = 'Lost' AND NEW.status IN ('Found', 'Claimed', 'Resolved') THEN
    SET NEW.resolved_at = CURRENT_TIMESTAMP;
  ELSEIF NEW.status = 'Lost' THEN
    SET NEW.resolved_at = NULL;
  END IF;
END //

-- 8. Audit Lost & Found transitions and notify the original reporter
CREATE TRIGGER trg_lost_found_after_update
AFTER UPDATE ON lost_found_reports
FOR EACH ROW
BEGIN
  IF OLD.status <> NEW.status THEN
    INSERT INTO audit_logs (table_name, record_id, action, actor_info, details)
    VALUES (
      'lost_found_reports',
      NEW.report_id,
      'UPDATE',
      'lost_found_desk',
      CONCAT(NEW.item_name, ' status changed from ', OLD.status, ' to ', NEW.status)
    );

    IF NEW.reporter_user_id IS NOT NULL THEN
      INSERT INTO notifications (user_id, type, title, message)
      VALUES (
        NEW.reporter_user_id,
        'lost_found_update',
        'Lost & Found Status Updated',
        CONCAT('Your report for "', NEW.item_name, '" is now marked as ', NEW.status, '.')
      );
    END IF;
  END IF;
END //

-- 9. Notify seller and log audit entry when a buyer sends a marketplace inquiry
CREATE TRIGGER trg_marketplace_inquiry_after_insert
AFTER INSERT ON marketplace_inquiries
FOR EACH ROW
BEGIN
  DECLARE v_seller_id INT UNSIGNED;
  DECLARE v_item_title VARCHAR(180);

  SELECT seller_user_id, title
    INTO v_seller_id, v_item_title
    FROM marketplace_items
   WHERE item_id = NEW.item_id;

  IF v_seller_id IS NOT NULL THEN
    INSERT INTO notifications (user_id, type, title, message)
    VALUES (
      v_seller_id,
      'marketplace_inquiry',
      'New Buyer Interest',
      CONCAT(NEW.buyer_name, ' expressed interest in "', COALESCE(v_item_title, 'your item'), '".')
    );
  END IF;

  INSERT INTO audit_logs (table_name, record_id, action, actor_info, details)
  VALUES (
    'marketplace_inquiries',
    NEW.inquiry_id,
    'INSERT',
    NEW.buyer_name,
    CONCAT('Buyer inquiry on item_id=', NEW.item_id)
  );
END //

-- 10. Increment skills_shared_count and audit when a new Skill Exchange post is created
CREATE TRIGGER trg_skill_post_after_insert
AFTER INSERT ON skill_exchange_posts
FOR EACH ROW
BEGIN
  IF NEW.user_id IS NOT NULL THEN
    UPDATE student_profiles
       SET skills_shared_count = skills_shared_count + 1
     WHERE user_id = NEW.user_id;
  END IF;

  INSERT INTO audit_logs (table_name, record_id, action, actor_info, details)
  VALUES (
    'skill_exchange_posts',
    NEW.post_id,
    'INSERT',
    COALESCE(NEW.email, NEW.person_name),
    CONCAT('Published skill exchange post for ', NEW.person_name, ' (level=', NEW.level, ')')
  );
END //

DELIMITER ;
