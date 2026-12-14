-- ============================================================================
-- Campus Hub — Normalized MySQL 8 Schema (1NF -> 2NF -> 3NF / BCNF)
-- Compatible with Aiven for MySQL (sql_require_primary_key = ON, InnoDB, utf8mb4)
-- ============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS skill_exchange_requests;
DROP TABLE IF EXISTS skill_exchange_post_skills;
DROP TABLE IF EXISTS skill_exchange_posts;
DROP TABLE IF EXISTS skills;
DROP TABLE IF EXISTS lost_found_reports;
DROP TABLE IF EXISTS marketplace_inquiries;
DROP TABLE IF EXISTS marketplace_items;
DROP TABLE IF EXISTS event_registrations;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS club_announcements;
DROP TABLE IF EXISTS club_memberships;
DROP TABLE IF EXISTS clubs;
DROP TABLE IF EXISTS student_profiles;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS departments;
DROP TABLE IF EXISTS roles;

SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------------------------------------------------------
-- 1. Lookup / Reference Tables (Eliminate Repeating Values & Transitive Deps)
-- ----------------------------------------------------------------------------

CREATE TABLE roles (
  role_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  role_code VARCHAR(32) NOT NULL,
  role_label VARCHAR(64) NOT NULL,
  PRIMARY KEY (role_id),
  UNIQUE KEY uq_roles_code (role_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE departments (
  department_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(20) NOT NULL,
  name VARCHAR(120) NOT NULL,
  PRIMARY KEY (department_id),
  UNIQUE KEY uq_departments_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE categories (
  category_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  domain ENUM('event', 'marketplace', 'lost_found', 'club') NOT NULL,
  name VARCHAR(64) NOT NULL,
  PRIMARY KEY (category_id),
  UNIQUE KEY uq_categories_domain_name (domain, name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE skills (
  skill_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(80) NOT NULL,
  PRIMARY KEY (skill_id),
  UNIQUE KEY uq_skills_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Core Identity & Student Profile Tables (3NF Separation of Concerns)
-- ----------------------------------------------------------------------------

CREATE TABLE users (
  user_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  role_id INT UNSIGNED NOT NULL,
  first_name VARCHAR(64) NOT NULL,
  last_name VARCHAR(64) NOT NULL,
  username VARCHAR(64) NOT NULL,
  email VARCHAR(160) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(32) NULL,
  avatar_initials VARCHAR(8) NOT NULL,
  avatar_bg VARCHAR(16) NOT NULL DEFAULT '#2f4f73',
  status ENUM('Active', 'Pending', 'Suspended') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role (role_id),
  KEY idx_users_status (status),
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles (role_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE student_profiles (
  user_id INT UNSIGNED NOT NULL,
  roll_no VARCHAR(32) NULL,
  department_id INT UNSIGNED NULL,
  program_name VARCHAR(100) NULL,
  study_year TINYINT UNSIGNED NULL,
  headline VARCHAR(160) NULL,
  about TEXT NULL,
  location VARCHAR(120) NULL DEFAULT 'New Delhi, India',
  linkedin_handle VARCHAR(120) NULL,
  avatar_url VARCHAR(500) NULL,
  events_joined_count INT UNSIGNED NOT NULL DEFAULT 0,
  skills_shared_count INT UNSIGNED NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  UNIQUE KEY uq_student_roll_no (roll_no),
  KEY idx_student_dept (department_id),
  CONSTRAINT fk_student_user FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_student_department FOREIGN KEY (department_id) REFERENCES departments (department_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_student_year CHECK (study_year IS NULL OR (study_year BETWEEN 1 AND 6))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Clubs, Memberships & Announcements
-- ----------------------------------------------------------------------------

CREATE TABLE clubs (
  club_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  category_id INT UNSIGNED NOT NULL,
  lead_user_id INT UNSIGNED NULL,
  lead_name VARCHAR(120) NOT NULL,
  tagline VARCHAR(200) NULL,
  description TEXT NULL,
  contact_email VARCHAR(160) NULL,
  location VARCHAR(160) NULL,
  member_count INT UNSIGNED NOT NULL DEFAULT 0,
  status ENUM('Active', 'Pending', 'Inactive') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (club_id),
  UNIQUE KEY uq_clubs_name (name),
  KEY idx_clubs_category (category_id),
  KEY idx_clubs_lead (lead_user_id),
  CONSTRAINT fk_clubs_category FOREIGN KEY (category_id) REFERENCES categories (category_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_clubs_lead FOREIGN KEY (lead_user_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE club_memberships (
  membership_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  club_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  club_role VARCHAR(64) NOT NULL DEFAULT 'Member',
  status ENUM('Pending', 'Active', 'Removed') NOT NULL DEFAULT 'Pending',
  joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (membership_id),
  UNIQUE KEY uq_club_membership (club_id, user_id),
  KEY idx_membership_user (user_id),
  CONSTRAINT fk_membership_club FOREIGN KEY (club_id) REFERENCES clubs (club_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_membership_user FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE club_announcements (
  announcement_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  club_id INT UNSIGNED NOT NULL,
  author_user_id INT UNSIGNED NULL,
  title VARCHAR(180) NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (announcement_id),
  KEY idx_announcement_club (club_id),
  CONSTRAINT fk_announcement_club FOREIGN KEY (club_id) REFERENCES clubs (club_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_announcement_author FOREIGN KEY (author_user_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Events & Event Registrations
-- ----------------------------------------------------------------------------

CREATE TABLE events (
  event_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  club_id INT UNSIGNED NULL,
  organizer_name VARCHAR(140) NOT NULL,
  category_id INT UNSIGNED NOT NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT NULL,
  event_date DATE NOT NULL,
  event_time VARCHAR(32) NOT NULL,
  location VARCHAR(160) NOT NULL,
  image_url VARCHAR(600) NULL,
  max_participants INT UNSIGNED NOT NULL DEFAULT 100,
  registered_participants INT UNSIGNED NOT NULL DEFAULT 0,
  approval_status ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
  lifecycle_status ENUM('Draft', 'Upcoming', 'Published', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Upcoming',
  created_by INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (event_id),
  KEY idx_events_club (club_id),
  KEY idx_events_category (category_id),
  KEY idx_events_date (event_date),
  CONSTRAINT fk_events_club FOREIGN KEY (club_id) REFERENCES clubs (club_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_events_category FOREIGN KEY (category_id) REFERENCES categories (category_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_events_creator FOREIGN KEY (created_by) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_events_capacity CHECK (max_participants > 0 AND registered_participants <= max_participants)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE event_registrations (
  registration_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  event_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NULL,
  attendee_name VARCHAR(120) NOT NULL,
  attendee_email VARCHAR(160) NOT NULL,
  roll_no VARCHAR(32) NULL,
  note TEXT NULL,
  status ENUM('Registered', 'Cancelled') NOT NULL DEFAULT 'Registered',
  registered_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (registration_id),
  UNIQUE KEY uq_event_attendee (event_id, attendee_email),
  KEY idx_reg_user (user_id),
  CONSTRAINT fk_reg_event FOREIGN KEY (event_id) REFERENCES events (event_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_reg_user FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. Campus Marketplace (Buy & Sell)
-- ----------------------------------------------------------------------------

CREATE TABLE marketplace_items (
  item_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  seller_user_id INT UNSIGNED NULL,
  seller_name VARCHAR(120) NOT NULL,
  category_id INT UNSIGNED NOT NULL,
  title VARCHAR(180) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  item_condition ENUM('New', 'Like New', 'Good', 'Fair') NOT NULL DEFAULT 'Good',
  image_url VARCHAR(600) NULL,
  description TEXT NULL,
  status ENUM('Available', 'Reserved', 'Sold', 'Removed') NOT NULL DEFAULT 'Available',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (item_id),
  KEY idx_market_seller (seller_user_id),
  KEY idx_market_category (category_id),
  KEY idx_market_status (status),
  CONSTRAINT fk_market_seller FOREIGN KEY (seller_user_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_market_category FOREIGN KEY (category_id) REFERENCES categories (category_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_market_price CHECK (price >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE marketplace_inquiries (
  inquiry_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  item_id INT UNSIGNED NOT NULL,
  buyer_user_id INT UNSIGNED NULL,
  buyer_name VARCHAR(120) NOT NULL,
  buyer_email VARCHAR(160) NULL,
  message TEXT NULL,
  status ENUM('Open', 'Accepted', 'Closed') NOT NULL DEFAULT 'Open',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (inquiry_id),
  KEY idx_inquiry_item (item_id),
  KEY idx_inquiry_buyer (buyer_user_id),
  CONSTRAINT fk_inquiry_item FOREIGN KEY (item_id) REFERENCES marketplace_items (item_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_inquiry_buyer FOREIGN KEY (buyer_user_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. Lost & Found Desk
-- ----------------------------------------------------------------------------

CREATE TABLE lost_found_reports (
  report_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  reporter_user_id INT UNSIGNED NULL,
  category_id INT UNSIGNED NOT NULL,
  item_name VARCHAR(160) NOT NULL,
  location VARCHAR(160) NOT NULL,
  report_date DATE NOT NULL,
  status ENUM('Lost', 'Found', 'Claimed', 'Resolved') NOT NULL DEFAULT 'Lost',
  image_url VARCHAR(600) NULL,
  description TEXT NULL,
  resolved_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (report_id),
  KEY idx_laf_reporter (reporter_user_id),
  KEY idx_laf_category (category_id),
  KEY idx_laf_status (status),
  CONSTRAINT fk_laf_reporter FOREIGN KEY (reporter_user_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_laf_category FOREIGN KEY (category_id) REFERENCES categories (category_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. Skill Exchange (1NF Junction Table for Atomic Skills)
-- ----------------------------------------------------------------------------

CREATE TABLE skill_exchange_posts (
  post_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NULL,
  person_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NULL,
  linkedin_handle VARCHAR(120) NULL,
  level ENUM('Easy', 'Intermediate', 'Difficult') NOT NULL DEFAULT 'Easy',
  level_rating DECIMAL(2, 1) NULL,
  description VARCHAR(255) NULL,
  image_url VARCHAR(600) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (post_id),
  KEY idx_skill_post_user (user_id),
  CONSTRAINT fk_skill_post_user FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_skill_rating CHECK (level_rating IS NULL OR (level_rating >= 0.0 AND level_rating <= 5.0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE skill_exchange_post_skills (
  post_id INT UNSIGNED NOT NULL,
  skill_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (post_id, skill_id),
  KEY idx_seps_skill (skill_id),
  CONSTRAINT fk_seps_post FOREIGN KEY (post_id) REFERENCES skill_exchange_posts (post_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_seps_skill FOREIGN KEY (skill_id) REFERENCES skills (skill_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE skill_exchange_requests (
  request_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  post_id INT UNSIGNED NOT NULL,
  requester_user_id INT UNSIGNED NULL,
  requester_email VARCHAR(160) NULL,
  message TEXT NULL,
  status ENUM('Sent', 'Accepted', 'Completed') NOT NULL DEFAULT 'Sent',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (request_id),
  KEY idx_ser_post (post_id),
  KEY idx_ser_requester (requester_user_id),
  CONSTRAINT fk_ser_post FOREIGN KEY (post_id) REFERENCES skill_exchange_posts (post_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_ser_requester FOREIGN KEY (requester_user_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. Notifications & Audit Logs (Populated Automatically by Triggers)
-- ----------------------------------------------------------------------------

CREATE TABLE notifications (
  notification_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  type VARCHAR(48) NOT NULL,
  title VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (notification_id),
  KEY idx_notif_user_read (user_id, is_read),
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE audit_logs (
  audit_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  table_name VARCHAR(64) NOT NULL,
  record_id BIGINT UNSIGNED NOT NULL,
  action ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
  actor_info VARCHAR(160) NULL,
  details VARCHAR(500) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (audit_id),
  KEY idx_audit_table_time (table_name, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
