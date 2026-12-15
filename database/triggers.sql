-- Core counter and status triggers for the simplified 10-table schema.

DROP TRIGGER IF EXISTS trg_event_reg_before_insert;
DROP TRIGGER IF EXISTS trg_event_reg_after_insert;
DROP TRIGGER IF EXISTS trg_event_reg_after_update;
DROP TRIGGER IF EXISTS trg_event_reg_after_delete;
DROP TRIGGER IF EXISTS trg_club_membership_after_insert;
DROP TRIGGER IF EXISTS trg_club_membership_after_update;
DROP TRIGGER IF EXISTS trg_lost_found_before_update;
DROP TRIGGER IF EXISTS trg_skill_post_after_insert;

DELIMITER //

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

CREATE TRIGGER trg_event_reg_after_insert
AFTER INSERT ON event_registrations
FOR EACH ROW
BEGIN
  IF NEW.status = 'Registered' THEN
    UPDATE events
       SET registered_participants = registered_participants + 1
     WHERE event_id = NEW.event_id;

    IF NEW.user_id IS NOT NULL THEN
      UPDATE users
         SET events_joined_count = events_joined_count + 1
       WHERE user_id = NEW.user_id;
    END IF;
  END IF;
END //

CREATE TRIGGER trg_event_reg_after_update
AFTER UPDATE ON event_registrations
FOR EACH ROW
BEGIN
  IF OLD.status <> 'Cancelled' AND NEW.status = 'Cancelled' THEN
    UPDATE events
       SET registered_participants = GREATEST(0, registered_participants - 1)
     WHERE event_id = NEW.event_id;
    IF NEW.user_id IS NOT NULL THEN
      UPDATE users
         SET events_joined_count = GREATEST(0, events_joined_count - 1)
       WHERE user_id = NEW.user_id;
    END IF;
  ELSEIF OLD.status = 'Cancelled' AND NEW.status = 'Registered' THEN
    UPDATE events
       SET registered_participants = registered_participants + 1
     WHERE event_id = NEW.event_id;
    IF NEW.user_id IS NOT NULL THEN
      UPDATE users
         SET events_joined_count = events_joined_count + 1
       WHERE user_id = NEW.user_id;
    END IF;
  END IF;
END //

CREATE TRIGGER trg_event_reg_after_delete
AFTER DELETE ON event_registrations
FOR EACH ROW
BEGIN
  IF OLD.status = 'Registered' THEN
    UPDATE events
       SET registered_participants = GREATEST(0, registered_participants - 1)
     WHERE event_id = OLD.event_id;
    IF OLD.user_id IS NOT NULL THEN
      UPDATE users
         SET events_joined_count = GREATEST(0, events_joined_count - 1)
       WHERE user_id = OLD.user_id;
    END IF;
  END IF;
END //

CREATE TRIGGER trg_club_membership_after_insert
AFTER INSERT ON club_memberships
FOR EACH ROW
BEGIN
  IF NEW.status = 'Active' THEN
    UPDATE clubs
       SET member_count = member_count + 1
     WHERE club_id = NEW.club_id;
  END IF;
END //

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
END //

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

CREATE TRIGGER trg_skill_post_after_insert
AFTER INSERT ON skill_exchange_posts
FOR EACH ROW
BEGIN
  IF NEW.user_id IS NOT NULL THEN
    UPDATE users
       SET skills_shared_count = skills_shared_count + 1
     WHERE user_id = NEW.user_id;
  END IF;
END //

DELIMITER ;
