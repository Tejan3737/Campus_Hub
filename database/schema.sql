-- Campus Hub simplified schema (10 tables)
-- Compatible with MySQL 8 and Aiven MySQL.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- Remove tables from the previous schema version.
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS club_announcements;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS student_profiles;
DROP TABLE IF EXISTS skill_exchange_post_skills;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS departments;
DROP TABLE IF EXISTS roles;
DROP TABLE IF EXISTS skills;

DROP TABLE IF EXISTS skill_exchange_requests;
DROP TABLE IF EXISTS skill_exchange_posts;
DROP TABLE IF EXISTS lost_found_reports;
DROP TABLE IF EXISTS marketplace_inquiries;
DROP TABLE IF EXISTS marketplace_items;
DROP TABLE IF EXISTS event_registrations;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS club_memberships;
DROP TABLE IF EXISTS clubs;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
  user_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  role ENUM('student', 'admin', 'club_lead', 'guest') NOT NULL DEFAULT 'student',
  first_name VARCHAR(64) NOT NULL,
  last_name VARCHAR(64) NOT NULL,
  username VARCHAR(64) NOT NULL,
  email VARCHAR(160) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(32) NULL,
  avatar_initials VARCHAR(8) NOT NULL,
  avatar_bg VARCHAR(16) NOT NULL DEFAULT '#2f4f73',
  status ENUM('Active', 'Pending', 'Suspended') NOT NULL DEFAULT 'Active',
  roll_no VARCHAR(32) NULL,
  department VARCHAR(120) NULL,
  program_name VARCHAR(100) NULL,
  study_year TINYINT UNSIGNED NULL,
  headline VARCHAR(160) NULL,
  about TEXT NULL,
  location VARCHAR(120) NULL,
  linkedin_handle VARCHAR(120) NULL,
  avatar_url VARCHAR(500) NULL,
  events_joined_count INT UNSIGNED NOT NULL DEFAULT 0,
  skills_shared_count INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role_status (role, status),
  UNIQUE KEY uq_users_roll_no (roll_no),
  CONSTRAINT chk_users_study_year CHECK (study_year IS NULL OR study_year BETWEEN 1 AND 6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE clubs (
  club_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(64) NOT NULL DEFAULT 'General',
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
  KEY idx_clubs_status (status),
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

CREATE TABLE events (
  event_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  club_id INT UNSIGNED NULL,
  organizer_name VARCHAR(140) NOT NULL,
  category VARCHAR(64) NOT NULL DEFAULT 'General',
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
  KEY idx_events_date (event_date),
  CONSTRAINT fk_events_club FOREIGN KEY (club_id) REFERENCES clubs (club_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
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

CREATE TABLE marketplace_items (
  item_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  seller_user_id INT UNSIGNED NULL,
  seller_name VARCHAR(120) NOT NULL,
  category VARCHAR(64) NOT NULL DEFAULT 'General',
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
  KEY idx_market_status (status),
  CONSTRAINT fk_market_seller FOREIGN KEY (seller_user_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE SET NULL,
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

CREATE TABLE lost_found_reports (
  report_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  reporter_user_id INT UNSIGNED NULL,
  category VARCHAR(64) NOT NULL DEFAULT 'General',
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
  KEY idx_laf_status (status),
  CONSTRAINT fk_laf_reporter FOREIGN KEY (reporter_user_id) REFERENCES users (user_id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE skill_exchange_posts (
  post_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NULL,
  person_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NULL,
  linkedin_handle VARCHAR(120) NULL,
  skills JSON NOT NULL,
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