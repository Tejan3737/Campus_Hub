# Campus Hub — DBMS Design, Normalization & Aiven MySQL Guide

This document details the relational database schema, normalization steps (1NF → 2NF → 3NF / BCNF), MySQL 8 triggers, and Aiven for MySQL setup for Campus Hub.

---

## 1. Database Normalization (1NF → 2NF → 3NF / BCNF)

The original frontend stored flat JavaScript objects with repeating string values and multi-valued arrays. Below is how each anomaly was eliminated:

### First Normal Form (1NF) — Atomic Attributes & Primary Keys
- **Problem in flat data**: `SkillExchangeData` stored `skills: ["JavaScript", "React", "Node.js"]` as a multi-valued array on each post, and `users` stored a combined full name string.
- **1NF Solution**:
  - Split `users.name` into atomic `first_name` and `last_name`.
  - Extracted `skills` into an atomic lookup table (`skills`) and a junction table (`skill_exchange_post_skills(post_id, skill_id)`).
  - Assigned an explicit `PRIMARY KEY` to every table (also required by Aiven MySQL's `sql_require_primary_key = ON` default).

### Second Normal Form (2NF) — No Partial Dependencies
- **Problem**: Any table with a composite primary key must have every non-key column depend on the *entire* composite key.
- **2NF Solution**:
  - `skill_exchange_post_skills(post_id, skill_id)` contains only the composite primary key (`post_id`, `skill_id`). Metadata about the mentor (`person_name`, `level`, `level_rating`) depends solely on `post_id` and stays in `skill_exchange_posts`; the skill label depends solely on `skill_id` and stays in `skills`.
  - `club_memberships(membership_id)` uses a surrogate PK with `UNIQUE(club_id, user_id)` so `club_role`, `status`, and `joined_at` depend on the full membership relationship.

### Third Normal Form (3NF) & BCNF — No Transitive Dependencies
- **Problem**: Non-key attributes must depend *only* on the candidate key, not on another non-key attribute.
- **3NF / BCNF Solutions**:
  - **Roles (`roles`)**: `role_code` → `role_label` is isolated in `roles` rather than repeated across every row of `users`.
  - **Departments (`departments`)**: `department_code` → `department_name` is isolated in `departments` rather than repeated in `student_profiles`.
  - **Student Profiles (`student_profiles`)**: Academic attributes (`roll_no`, `department_id`, `program_name`, `study_year`, `events_joined_count`, `skills_shared_count`) depend on a student user, not on admins or club leads; separating them avoids `NULL`-heavy rows in `users`.
  - **Categories (`categories`)**: Domain-scoped categories (`event`, `marketplace`, `lost_found`, `club`) are normalized via `category_id` foreign keys instead of duplicating category names as raw strings across `events`, `marketplace_items`, `lost_found_reports`, and `clubs`.
  - **Clubs & Events (`clubs`, `events`)**: Events reference `club_id` and `category_id` rather than repeating club metadata on every event row.

---

## 2. Database Triggers (`database/triggers.sql`)

All triggers omit `DEFINER` so they deploy cleanly on managed **Aiven for MySQL 8** instances without needing `SUPER` privileges.

| # | Trigger Name | Timing & Event | Purpose |
|---|---|---|---|
| 1 | `trg_event_reg_before_insert` | `BEFORE INSERT ON event_registrations` | Enforces capacity (`registered_participants < max_participants`) and blocks registration on `Cancelled` / `Completed` events via `SIGNAL SQLSTATE '45000'`. |
| 2 | `trg_event_reg_after_insert` | `AFTER INSERT ON event_registrations` | Increments `events.registered_participants` and `student_profiles.events_joined_count`, inserts a user confirmation in `notifications`, and writes an entry to `audit_logs`. |
| 3 | `trg_event_reg_after_update` | `AFTER UPDATE ON event_registrations` | Keeps `events.registered_participants` synchronized when status toggles between `Registered` and `Cancelled`, and logs to `audit_logs`. |
| 4 | `trg_event_reg_after_delete` | `AFTER DELETE ON event_registrations` | Decrements `events.registered_participants` when a registration is deleted and logs to `audit_logs`. |
| 5 | `trg_club_membership_after_insert` | `AFTER INSERT ON club_memberships` | Increments `clubs.member_count` for `Active` memberships and logs to `audit_logs`. |
| 6 | `trg_club_membership_after_update` | `AFTER UPDATE ON club_memberships` | Synchronizes `clubs.member_count` on `Pending` → `Active` or `Active` → `Removed` transitions and logs to `audit_logs`. |
| 7 | `trg_lost_found_before_update` | `BEFORE UPDATE ON lost_found_reports` | Automatically sets `resolved_at = CURRENT_TIMESTAMP` when marked `Found` / `Claimed` / `Resolved`, and resets to `NULL` if reopened as `Lost`. |
| 8 | `trg_lost_found_after_update` | `AFTER UPDATE ON lost_found_reports` | Logs Lost & Found status changes to `audit_logs` and creates a `notifications` alert for the original reporter. |
| 9 | `trg_marketplace_inquiry_after_insert` | `AFTER INSERT ON marketplace_inquiries` | Creates a `notifications` alert for the seller and logs the buyer inquiry in `audit_logs`. |
| 10 | `trg_skill_post_after_insert` | `AFTER INSERT ON skill_exchange_posts` | Increments `student_profiles.skills_shared_count` and logs the new mentor post to `audit_logs`. |

---

## 3. Setting Up Aiven for MySQL

1. **Create a MySQL Service on Aiven**:
   - Sign in to [Aiven Console](https://console.aiven.io/) and click **Create Service** → **MySQL** (select the free tier or desired cloud region).
   - Once the service status is **Running**, open the **Overview** tab.
2. **Download the SSL CA Certificate**:
   - Under **Connection information**, click **Download CA certificate** (`ca.pem`).
   - Save it to `server/certs/ca.pem`.
3. **Configure `.env`**:
   - Copy `.env.example` to `.env` in the project root:
     ```bash
     cp .env.example .env
     ```
   - Fill in `DB_HOST`, `DB_PORT`, `DB_USER` (`avnadmin`), `DB_PASSWORD`, and `DB_NAME` (`defaultdb`) from your Aiven Console.
4. **Install Dependencies & Initialize Schema + Triggers + Seed Data**:
   ```bash
   npm install
   npm run db:setup
   ```
5. **Run Frontend + Backend Together**:
   ```bash
   npm run dev:all
   ```
   - Frontend: `http://localhost:5173` (proxies `/api/*` to the backend)
   - Backend API: `http://localhost:5000` (health check at `http://localhost:5000/api/health`)
