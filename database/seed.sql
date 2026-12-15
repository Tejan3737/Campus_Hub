-- Demo-only password for all seeded accounts: CampusHubDemo!2026
-- Use stable emails/names to make this seed safe to run more than once.
INSERT IGNORE INTO users (
  role, first_name, last_name, username, email, password_hash, phone,
  avatar_initials, avatar_bg, status, roll_no, department, program_name,
  study_year, headline, about, location, linkedin_handle
) VALUES
  ('admin', 'Campus', 'Admin', 'campus.admin', 'admin@campushub.test',
   'CampusHubDemo!2026', NULL, 'CA', '#334155', 'Active', NULL,
   'Administration', 'CampusHub', NULL, 'CampusHub administrator',
   'Demo administrator account for local testing.', 'Campus', NULL),
  ('club_lead', 'Jordan', 'Lee', 'jordan.lee', 'jordan.lee@campushub.test',
   'CampusHubDemo!2026', '555-0101', 'JL', '#2563eb', 'Active', 'CH-2024-001',
   'Computer Science', 'BSc Computer Science', 3, 'Robotics club lead',
   'Interested in robotics, embedded systems, and mentoring.', 'North Campus',
   'jordan-lee'),
  ('student', 'Maya', 'Patel', 'maya.patel', 'maya.patel@campushub.test',
   'CampusHubDemo!2026', '555-0102', 'MP', '#7c3aed', 'Active', 'CH-2025-014',
   'Computer Science', 'BSc Computer Science', 2, 'Frontend developer',
   'Learning React and building accessible interfaces.', 'North Campus',
   'maya-patel'),
  ('student', 'Aarav', 'Shah', 'aarav.shah', 'aarav.shah@campushub.test',
   'CampusHubDemo!2026', '555-0103', 'AS', '#059669', 'Active', 'CH-2024-027',
   'Engineering', 'BEng Software Engineering', 3, 'Python enthusiast',
   'Enjoys data science and peer-to-peer learning.', 'West Campus',
   'aarav-shah'),
  ('club_lead', 'Samira', 'Khan', 'samira.khan', 'samira.khan@campushub.test',
   'CampusHubDemo!2026', '555-0104', 'SK', '#db2777', 'Active', 'CH-2023-009',
   'Media Studies', 'BA Digital Media', 4, 'Photographer and club lead',
   'Campus photographer focused on portraits and events.', 'Arts Building',
   'samira-khan'),
  ('student', 'Noah', 'Wong', 'noah.wong', 'noah.wong@campushub.test',
   'CampusHubDemo!2026', '555-0105', 'NW', '#d97706', 'Active', 'CH-2025-031',
   'Business', 'BBA Entrepreneurship', 2, 'Student entrepreneur',
   'Interested in sustainable products and campus projects.', 'South Campus',
   'noah-wong'),
  ('student', 'Liam', 'Chen', 'liam.chen', 'liam.chen@campushub.test',
   'CampusHubDemo!2026', '555-0106', 'LC', '#0891b2', 'Active', 'CH-2024-042',
   'Computer Science', 'BSc Computer Science', 3, 'Full-stack developer',
   'Building projects with JavaScript and SQL.', 'North Campus',
   'liam-chen'),
  ('club_lead', 'Priya', 'Nair', 'priya.nair', 'priya.nair@campushub.test',
   'CampusHubDemo!2026', '555-0107', 'PN', '#65a30d', 'Active', 'CH-2023-015',
   'Environmental Science', 'BSc Environmental Science', 4, 'Sustainability advocate',
   'Organizes practical campus sustainability projects.', 'South Campus',
   'priya-nair'),
  ('student', 'Ethan', 'Brooks', 'ethan.brooks', 'ethan.brooks@campushub.test',
   'CampusHubDemo!2026', '555-0108', 'EB', '#4f46e5', 'Active', 'CH-2024-053',
   'Engineering', 'BEng Mechanical Engineering', 3, 'Robotics hobbyist',
   'Interested in prototyping and autonomous systems.', 'Engineering Building',
   'ethan-brooks'),
  ('student', 'Olivia', 'Garcia', 'olivia.garcia', 'olivia.garcia@campushub.test',
   'CampusHubDemo!2026', '555-0109', 'OG', '#c026d3', 'Active', 'CH-2025-022',
   'Psychology', 'BA Psychology', 2, 'Campus volunteer',
   'Enjoys photography, community events, and volunteering.', 'East Residence',
   'olivia-garcia'),
  ('student', 'Zoe', 'Kim', 'zoe.kim', 'zoe.kim@campushub.test',
   'CampusHubDemo!2026', '555-0110', 'ZK', '#0f766e', 'Active', 'CH-2024-051',
   'Computer Science', 'BSc Computer Science', 3, 'UI design learner',
   'Practicing interface design and frontend development.', 'North Campus',
   'zoe-kim'),
  ('student', 'Mateo', 'Rivera', 'mateo.rivera', 'mateo.rivera@campushub.test',
   'CampusHubDemo!2026', '555-0111', 'MR', '#b45309', 'Active', 'CH-2025-023',
   'Business', 'BBA Entrepreneurship', 2, 'Early-stage founder',
   'Exploring sustainable business ideas with other students.', 'South Campus',
   'mateo-rivera'),
  ('student', 'Isabella', 'Flores', 'isabella.flores', 'isabella.flores@campushub.test',
   'CampusHubDemo!2026', '555-0112', 'IF', '#be123c', 'Active', 'CH-2024-033',
   'Media Studies', 'BA Digital Media', 3, 'Photo editor',
   'Interested in documentary photography and visual storytelling.', 'Arts Building',
   'isabella-flores'),
  ('student', 'Daniel', 'Okafor', 'daniel.okafor', 'daniel.okafor@campushub.test',
   'CampusHubDemo!2026', '555-0113', 'DO', '#1d4ed8', 'Active', 'CH-2023-044',
   'Engineering', 'BEng Electrical Engineering', 4, 'Embedded systems student',
   'Builds microcontroller projects and mentors beginners.', 'Engineering Building',
   'daniel-okafor'),
  ('student', 'Sofia', 'Martinez', 'sofia.martinez', 'sofia.martinez@campushub.test',
   'CampusHubDemo!2026', '555-0114', 'SM', '#9333ea', 'Active', 'CH-2025-018',
   'Computer Science', 'BSc Computer Science', 2, 'Data science learner',
   'Learning Python and statistics through campus projects.', 'North Campus',
   'sofia-martinez'),
  ('student', 'Amir', 'Hassan', 'amir.hassan', 'amir.hassan@campushub.test',
   'CampusHubDemo!2026', '555-0115', 'AH', '#047857', 'Active', 'CH-2024-059',
   'Biology', 'BSc Biology', 3, 'Community garden volunteer',
   'Interested in biodiversity and environmental education.', 'Science Building',
   'amir-hassan'),
  ('student', 'Grace', 'Thompson', 'grace.thompson', 'grace.thompson@campushub.test',
   'CampusHubDemo!2026', '555-0116', 'GT', '#c2410c', 'Active', 'CH-2025-039',
   'Design', 'BA Graphic Design', 2, 'Visual designer',
   'Creates posters and identity systems for student groups.', 'Arts Building',
   'grace-thompson'),
  ('student', 'Lucas', 'Martin', 'lucas.martin', 'lucas.martin@campushub.test',
   'CampusHubDemo!2026', '555-0117', 'LM', '#0369a1', 'Active', 'CH-2024-063',
   'Economics', 'BA Economics', 3, 'Peer tutor',
   'Can help classmates with introductory economics and spreadsheets.', 'West Campus',
   'lucas-martin'),
  ('student', 'Nina', 'Park', 'nina.park', 'nina.park@campushub.test',
   'CampusHubDemo!2026', '555-0118', 'NP', '#a21caf', 'Active', 'CH-2025-046',
   'Computer Science', 'BSc Computer Science', 2, 'Web development student',
   'Building full-stack projects and learning database design.', 'North Campus',
   'nina-park');

SET @admin_id = COALESCE((SELECT user_id FROM users WHERE email = 'admin@campushub.test' LIMIT 1), 0);
SET @jordan_id = COALESCE((SELECT user_id FROM users WHERE email = 'jordan.lee@campushub.test' LIMIT 1), 0);
SET @maya_id = COALESCE((SELECT user_id FROM users WHERE email = 'maya.patel@campushub.test' LIMIT 1), 0);
SET @aarav_id = COALESCE((SELECT user_id FROM users WHERE email = 'aarav.shah@campushub.test' LIMIT 1), 0);
SET @samira_id = COALESCE((SELECT user_id FROM users WHERE email = 'samira.khan@campushub.test' LIMIT 1), 0);
SET @noah_id = COALESCE((SELECT user_id FROM users WHERE email = 'noah.wong@campushub.test' LIMIT 1), 0);
SET @liam_id = COALESCE((SELECT user_id FROM users WHERE email = 'liam.chen@campushub.test' LIMIT 1), 0);
SET @priya_id = COALESCE((SELECT user_id FROM users WHERE email = 'priya.nair@campushub.test' LIMIT 1), 0);
SET @ethan_id = COALESCE((SELECT user_id FROM users WHERE email = 'ethan.brooks@campushub.test' LIMIT 1), 0);
SET @olivia_id = COALESCE((SELECT user_id FROM users WHERE email = 'olivia.garcia@campushub.test' LIMIT 1), 0);
SET @zoe_id = COALESCE((SELECT user_id FROM users WHERE email = 'zoe.kim@campushub.test' LIMIT 1), 0);
SET @mateo_id = COALESCE((SELECT user_id FROM users WHERE email = 'mateo.rivera@campushub.test' LIMIT 1), 0);
SET @isabella_id = COALESCE((SELECT user_id FROM users WHERE email = 'isabella.flores@campushub.test' LIMIT 1), 0);
SET @daniel_id = COALESCE((SELECT user_id FROM users WHERE email = 'daniel.okafor@campushub.test' LIMIT 1), 0);
SET @sofia_id = COALESCE((SELECT user_id FROM users WHERE email = 'sofia.martinez@campushub.test' LIMIT 1), 0);
SET @amir_id = COALESCE((SELECT user_id FROM users WHERE email = 'amir.hassan@campushub.test' LIMIT 1), 0);
SET @grace_id = COALESCE((SELECT user_id FROM users WHERE email = 'grace.thompson@campushub.test' LIMIT 1), 0);
SET @lucas_id = COALESCE((SELECT user_id FROM users WHERE email = 'lucas.martin@campushub.test' LIMIT 1), 0);
SET @nina_id = COALESCE((SELECT user_id FROM users WHERE email = 'nina.park@campushub.test' LIMIT 1), 0);

INSERT INTO clubs (
  name, category, lead_user_id, lead_name, tagline, description,
  contact_email, location, status
)
SELECT 'Robotics Society', 'Technology', @jordan_id, 'Jordan Lee',
       'Build, code, and compete', 'A community for robotics projects, workshops, and competitions.',
       'jordan.lee@campushub.test', 'Engineering Lab', 'Active'
WHERE NOT EXISTS (SELECT 1 FROM clubs WHERE name = 'Robotics Society');

INSERT INTO clubs (
  name, category, lead_user_id, lead_name, tagline, description,
  contact_email, location, status
)
SELECT 'Photography Club', 'Arts', @samira_id, 'Samira Khan',
       'Find your campus perspective', 'Photo walks, editing sessions, and event photography.',
       'samira.khan@campushub.test', 'Arts Building', 'Active'
WHERE NOT EXISTS (SELECT 1 FROM clubs WHERE name = 'Photography Club');

INSERT INTO clubs (
  name, category, lead_user_id, lead_name, tagline, description,
  contact_email, location, status
)
SELECT 'Data Science Circle', 'Technology', @jordan_id, 'Jordan Lee',
       'Learn from real campus data', 'Beginner-friendly data science discussions and project sessions.',
       'jordan.lee@campushub.test', 'Library Room 204', 'Pending'
WHERE NOT EXISTS (SELECT 1 FROM clubs WHERE name = 'Data Science Circle');

INSERT INTO clubs (
  name, category, lead_user_id, lead_name, tagline, description,
  contact_email, location, status
)
SELECT 'Sustainability Society', 'Environment', @priya_id, 'Priya Nair',
       'Small changes, shared impact', 'Student-led campus gardening, recycling, and sustainability projects.',
       'priya.nair@campushub.test', 'Science Building', 'Active'
WHERE NOT EXISTS (SELECT 1 FROM clubs WHERE name = 'Sustainability Society');

INSERT INTO clubs (
  name, category, lead_user_id, lead_name, tagline, description,
  contact_email, location, status
)
SELECT 'Makers Guild', 'Technology', @jordan_id, 'Jordan Lee',
       'Make something that works', 'A shared space for practical design, prototyping, and peer learning.',
       'jordan.lee@campushub.test', 'Engineering Lab', 'Active'
WHERE NOT EXISTS (SELECT 1 FROM clubs WHERE name = 'Makers Guild');

INSERT INTO clubs (
  name, category, lead_user_id, lead_name, tagline, description,
  contact_email, location, status
)
SELECT 'Debate and Public Speaking Club', 'Community', @samira_id, 'Samira Khan',
       'Make your case with confidence', 'Practice structured debate, presentations, and respectful discussion.',
       'samira.khan@campushub.test', 'Humanities Hall', 'Active'
WHERE NOT EXISTS (SELECT 1 FROM clubs WHERE name = 'Debate and Public Speaking Club');

SET @robotics_club_id = COALESCE((SELECT club_id FROM clubs WHERE name = 'Robotics Society' LIMIT 1), 0);
SET @photography_club_id = COALESCE((SELECT club_id FROM clubs WHERE name = 'Photography Club' LIMIT 1), 0);
SET @data_club_id = COALESCE((SELECT club_id FROM clubs WHERE name = 'Data Science Circle' LIMIT 1), 0);
SET @sustainability_club_id = COALESCE((SELECT club_id FROM clubs WHERE name = 'Sustainability Society' LIMIT 1), 0);
SET @makers_club_id = COALESCE((SELECT club_id FROM clubs WHERE name = 'Makers Guild' LIMIT 1), 0);
SET @debate_club_id = COALESCE((SELECT club_id FROM clubs WHERE name = 'Debate and Public Speaking Club' LIMIT 1), 0);

INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @robotics_club_id, @jordan_id, 'Lead', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @robotics_club_id AND user_id = @jordan_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @robotics_club_id, @maya_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @robotics_club_id AND user_id = @maya_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @robotics_club_id, @aarav_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @robotics_club_id AND user_id = @aarav_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @robotics_club_id, @liam_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @robotics_club_id AND user_id = @liam_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @photography_club_id, @samira_id, 'Lead', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @photography_club_id AND user_id = @samira_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @photography_club_id, @maya_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @photography_club_id AND user_id = @maya_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @photography_club_id, @noah_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @photography_club_id AND user_id = @noah_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @data_club_id, @aarav_id, 'Applicant', 'Pending'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @data_club_id AND user_id = @aarav_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @robotics_club_id, @ethan_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @robotics_club_id AND user_id = @ethan_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @robotics_club_id, @daniel_id, 'Mentor', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @robotics_club_id AND user_id = @daniel_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @robotics_club_id, @zoe_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @robotics_club_id AND user_id = @zoe_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @robotics_club_id, @nina_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @robotics_club_id AND user_id = @nina_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @photography_club_id, @olivia_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @photography_club_id AND user_id = @olivia_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @photography_club_id, @isabella_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @photography_club_id AND user_id = @isabella_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @photography_club_id, @grace_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @photography_club_id AND user_id = @grace_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @photography_club_id, @sofia_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @photography_club_id AND user_id = @sofia_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @sustainability_club_id, @priya_id, 'Lead', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @sustainability_club_id AND user_id = @priya_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @sustainability_club_id, @amir_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @sustainability_club_id AND user_id = @amir_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @sustainability_club_id, @noah_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @sustainability_club_id AND user_id = @noah_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @sustainability_club_id, @olivia_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @sustainability_club_id AND user_id = @olivia_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @makers_club_id, @jordan_id, 'Lead', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @makers_club_id AND user_id = @jordan_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @makers_club_id, @ethan_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @makers_club_id AND user_id = @ethan_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @makers_club_id, @liam_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @makers_club_id AND user_id = @liam_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @makers_club_id, @daniel_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @makers_club_id AND user_id = @daniel_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @debate_club_id, @samira_id, 'Lead', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @debate_club_id AND user_id = @samira_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @debate_club_id, @mateo_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @debate_club_id AND user_id = @mateo_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @debate_club_id, @lucas_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @debate_club_id AND user_id = @lucas_id
);
INSERT INTO club_memberships (club_id, user_id, club_role, status)
SELECT @debate_club_id, @grace_id, 'Member', 'Active'
WHERE NOT EXISTS (
  SELECT 1 FROM club_memberships WHERE club_id = @debate_club_id AND user_id = @grace_id
);

INSERT INTO events (
  club_id, organizer_name, category, title, description, event_date,
  event_time, location, max_participants, approval_status,
  lifecycle_status, created_by
)
SELECT @robotics_club_id, 'Jordan Lee', 'Workshop', 'Build a Line-Following Robot',
       'Form a team and build a small robot that follows a course.',
       '2027-01-15', '14:00', 'Engineering Lab', 40, 'Approved', 'Published', @jordan_id
WHERE NOT EXISTS (
  SELECT 1 FROM events
  WHERE club_id = @robotics_club_id AND title = 'Build a Line-Following Robot' AND event_date = '2027-01-15'
);

INSERT INTO events (
  club_id, organizer_name, category, title, description, event_date,
  event_time, location, max_participants, approval_status,
  lifecycle_status, created_by
)
SELECT @photography_club_id, 'Samira Khan', 'Social', 'Golden Hour Campus Photo Walk',
       'Explore composition and portrait photography around campus.',
       '2027-01-22', '16:30', 'Main Quad', 30, 'Approved', 'Published', @samira_id
WHERE NOT EXISTS (
  SELECT 1 FROM events
  WHERE club_id = @photography_club_id AND title = 'Golden Hour Campus Photo Walk' AND event_date = '2027-01-22'
);

INSERT INTO events (
  club_id, organizer_name, category, title, description, event_date,
  event_time, location, max_participants, approval_status,
  lifecycle_status, created_by
)
SELECT @data_club_id, 'Jordan Lee', 'Meetup', 'Data Science Project Mixer',
       'Meet students interested in analytics and form project teams.',
       '2027-02-05', '17:00', 'Library Room 204', 50, 'Pending', 'Upcoming', @jordan_id
WHERE NOT EXISTS (
  SELECT 1 FROM events
  WHERE club_id = @data_club_id AND title = 'Data Science Project Mixer' AND event_date = '2027-02-05'
);

INSERT INTO events (
  club_id, organizer_name, category, title, description, event_date,
  event_time, location, max_participants, approval_status,
  lifecycle_status, created_by
)
SELECT @robotics_club_id, 'Jordan Lee', 'Workshop', 'Intro to Arduino and Sensors',
       'Connect basic sensors and write your first microcontroller program.',
       '2027-01-29', '15:00', 'Engineering Lab', 32, 'Approved', 'Published', @jordan_id
WHERE NOT EXISTS (
  SELECT 1 FROM events
  WHERE club_id = @robotics_club_id AND title = 'Intro to Arduino and Sensors' AND event_date = '2027-01-29'
);

INSERT INTO events (
  club_id, organizer_name, category, title, description, event_date,
  event_time, location, max_participants, approval_status,
  lifecycle_status, created_by
)
SELECT @robotics_club_id, 'Jordan Lee', 'Competition', 'Campus Mini-Robot Competition',
       'Teams compete to complete a short obstacle course with their robots.',
       '2027-02-19', '13:00', 'Engineering Atrium', 60, 'Approved', 'Published', @jordan_id
WHERE NOT EXISTS (
  SELECT 1 FROM events
  WHERE club_id = @robotics_club_id AND title = 'Campus Mini-Robot Competition' AND event_date = '2027-02-19'
);

INSERT INTO events (
  club_id, organizer_name, category, title, description, event_date,
  event_time, location, max_participants, approval_status,
  lifecycle_status, created_by
)
SELECT @photography_club_id, 'Samira Khan', 'Workshop', 'Mobile Photography Basics',
       'Practice framing, natural light, and simple editing using a phone camera.',
       '2027-01-30', '12:30', 'Arts Building Studio', 24, 'Approved', 'Published', @samira_id
WHERE NOT EXISTS (
  SELECT 1 FROM events
  WHERE club_id = @photography_club_id AND title = 'Mobile Photography Basics' AND event_date = '2027-01-30'
);

INSERT INTO events (
  club_id, organizer_name, category, title, description, event_date,
  event_time, location, max_participants, approval_status,
  lifecycle_status, created_by
)
SELECT @photography_club_id, 'Samira Khan', 'Community', 'Student Stories Portrait Session',
       'Create portraits for a student-led campus storytelling project.',
       '2027-03-12', '16:00', 'Arts Building Studio', 20, 'Approved', 'Published', @samira_id
WHERE NOT EXISTS (
  SELECT 1 FROM events
  WHERE club_id = @photography_club_id AND title = 'Student Stories Portrait Session' AND event_date = '2027-03-12'
);

INSERT INTO events (
  club_id, organizer_name, category, title, description, event_date,
  event_time, location, max_participants, approval_status,
  lifecycle_status, created_by
)
SELECT @sustainability_club_id, 'Priya Nair', 'Volunteer', 'Campus Garden Volunteer Morning',
       'Prepare planting beds and learn about native plants with campus volunteers.',
       '2027-03-20', '09:00', 'Community Garden', 35, 'Approved', 'Published', @priya_id
WHERE NOT EXISTS (
  SELECT 1 FROM events
  WHERE club_id = @sustainability_club_id AND title = 'Campus Garden Volunteer Morning' AND event_date = '2027-03-20'
);

INSERT INTO events (
  club_id, organizer_name, category, title, description, event_date,
  event_time, location, max_participants, approval_status,
  lifecycle_status, created_by
)
SELECT @makers_club_id, 'Jordan Lee', 'Workshop', 'CAD and 3D Printing Introduction',
       'Design a small useful object and learn how to prepare it for 3D printing.',
       '2027-04-02', '14:30', 'Makerspace', 28, 'Approved', 'Published', @jordan_id
WHERE NOT EXISTS (
  SELECT 1 FROM events
  WHERE club_id = @makers_club_id AND title = 'CAD and 3D Printing Introduction' AND event_date = '2027-04-02'
);

INSERT INTO events (
  club_id, organizer_name, category, title, description, event_date,
  event_time, location, max_participants, approval_status,
  lifecycle_status, created_by
)
SELECT @debate_club_id, 'Samira Khan', 'Practice', 'Public Speaking Practice Night',
       'Give a short talk, get supportive feedback, and practice speaking with confidence.',
       '2027-04-09', '18:00', 'Humanities Hall 105', 26, 'Approved', 'Published', @samira_id
WHERE NOT EXISTS (
  SELECT 1 FROM events
  WHERE club_id = @debate_club_id AND title = 'Public Speaking Practice Night' AND event_date = '2027-04-09'
);

SET @robotics_event_id = COALESCE((SELECT event_id FROM events WHERE club_id = @robotics_club_id AND title = 'Build a Line-Following Robot' AND event_date = '2027-01-15' LIMIT 1), 0);
SET @photo_event_id = COALESCE((SELECT event_id FROM events WHERE club_id = @photography_club_id AND title = 'Golden Hour Campus Photo Walk' AND event_date = '2027-01-22' LIMIT 1), 0);
SET @data_event_id = COALESCE((SELECT event_id FROM events WHERE club_id = @data_club_id AND title = 'Data Science Project Mixer' AND event_date = '2027-02-05' LIMIT 1), 0);
SET @arduino_event_id = COALESCE((SELECT event_id FROM events WHERE club_id = @robotics_club_id AND title = 'Intro to Arduino and Sensors' AND event_date = '2027-01-29' LIMIT 1), 0);
SET @robot_event_id = COALESCE((SELECT event_id FROM events WHERE club_id = @robotics_club_id AND title = 'Campus Mini-Robot Competition' AND event_date = '2027-02-19' LIMIT 1), 0);
SET @mobile_photo_event_id = COALESCE((SELECT event_id FROM events WHERE club_id = @photography_club_id AND title = 'Mobile Photography Basics' AND event_date = '2027-01-30' LIMIT 1), 0);
SET @portrait_event_id = COALESCE((SELECT event_id FROM events WHERE club_id = @photography_club_id AND title = 'Student Stories Portrait Session' AND event_date = '2027-03-12' LIMIT 1), 0);
SET @garden_event_id = COALESCE((SELECT event_id FROM events WHERE club_id = @sustainability_club_id AND title = 'Campus Garden Volunteer Morning' AND event_date = '2027-03-20' LIMIT 1), 0);
SET @cad_event_id = COALESCE((SELECT event_id FROM events WHERE club_id = @makers_club_id AND title = 'CAD and 3D Printing Introduction' AND event_date = '2027-04-02' LIMIT 1), 0);
SET @speaking_event_id = COALESCE((SELECT event_id FROM events WHERE club_id = @debate_club_id AND title = 'Public Speaking Practice Night' AND event_date = '2027-04-09' LIMIT 1), 0);

INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @robotics_event_id, @maya_id, 'Maya Patel', 'maya.patel@campushub.test', 'CH-2025-014', 'Interested in the sensor workshop.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @robotics_event_id AND attendee_email = 'maya.patel@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @robotics_event_id, @liam_id, 'Liam Chen', 'liam.chen@campushub.test', 'CH-2024-042', 'Bringing a laptop.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @robotics_event_id AND attendee_email = 'liam.chen@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @photo_event_id, @noah_id, 'Noah Wong', 'noah.wong@campushub.test', 'CH-2025-031', 'Beginner photographer.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @photo_event_id AND attendee_email = 'noah.wong@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @arduino_event_id, @ethan_id, 'Ethan Brooks', 'ethan.brooks@campushub.test', 'CH-2024-053', 'Bringing a small sensor kit.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @arduino_event_id AND attendee_email = 'ethan.brooks@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @arduino_event_id, @nina_id, 'Nina Park', 'nina.park@campushub.test', 'CH-2025-046', 'New to microcontrollers.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @arduino_event_id AND attendee_email = 'nina.park@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @arduino_event_id, @maya_id, 'Maya Patel', 'maya.patel@campushub.test', 'CH-2025-014', 'Interested in the coding portion.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @arduino_event_id AND attendee_email = 'maya.patel@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @robot_event_id, @daniel_id, 'Daniel Okafor', 'daniel.okafor@campushub.test', 'CH-2023-044', 'Registering as a team mentor.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @robot_event_id AND attendee_email = 'daniel.okafor@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @robot_event_id, @ethan_id, 'Ethan Brooks', 'ethan.brooks@campushub.test', 'CH-2024-053', 'Competing with a two-person team.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @robot_event_id AND attendee_email = 'ethan.brooks@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @robot_event_id, @zoe_id, 'Zoe Kim', 'zoe.kim@campushub.test', 'CH-2024-051', 'First robotics competition.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @robot_event_id AND attendee_email = 'zoe.kim@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @mobile_photo_event_id, @olivia_id, 'Olivia Garcia', 'olivia.garcia@campushub.test', 'CH-2025-022', 'Would like to learn about natural light.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @mobile_photo_event_id AND attendee_email = 'olivia.garcia@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @mobile_photo_event_id, @isabella_id, 'Isabella Flores', 'isabella.flores@campushub.test', 'CH-2024-033', 'Interested in editing tips.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @mobile_photo_event_id AND attendee_email = 'isabella.flores@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @mobile_photo_event_id, @grace_id, 'Grace Thompson', 'grace.thompson@campushub.test', 'CH-2025-039', 'Bringing a phone tripod.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @mobile_photo_event_id AND attendee_email = 'grace.thompson@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @portrait_event_id, @olivia_id, 'Olivia Garcia', 'olivia.garcia@campushub.test', 'CH-2025-022', 'Available to help with event setup.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @portrait_event_id AND attendee_email = 'olivia.garcia@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @portrait_event_id, @maya_id, 'Maya Patel', 'maya.patel@campushub.test', 'CH-2025-014', 'Interested in portraits for the project.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @portrait_event_id AND attendee_email = 'maya.patel@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @portrait_event_id, @grace_id, 'Grace Thompson', 'grace.thompson@campushub.test', 'CH-2025-039', 'Can help design the story cards.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @portrait_event_id AND attendee_email = 'grace.thompson@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @garden_event_id, @amir_id, 'Amir Hassan', 'amir.hassan@campushub.test', 'CH-2024-059', 'Can bring gardening gloves.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @garden_event_id AND attendee_email = 'amir.hassan@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @garden_event_id, @noah_id, 'Noah Wong', 'noah.wong@campushub.test', 'CH-2025-031', 'Interested in composting.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @garden_event_id AND attendee_email = 'noah.wong@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @garden_event_id, @olivia_id, 'Olivia Garcia', 'olivia.garcia@campushub.test', 'CH-2025-022', 'Volunteering with a friend.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @garden_event_id AND attendee_email = 'olivia.garcia@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @cad_event_id, @daniel_id, 'Daniel Okafor', 'daniel.okafor@campushub.test', 'CH-2023-044', 'Interested in designing an enclosure.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @cad_event_id AND attendee_email = 'daniel.okafor@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @cad_event_id, @liam_id, 'Liam Chen', 'liam.chen@campushub.test', 'CH-2024-042', 'New to CAD tools.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @cad_event_id AND attendee_email = 'liam.chen@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @cad_event_id, @ethan_id, 'Ethan Brooks', 'ethan.brooks@campushub.test', 'CH-2024-053', 'Would like to print a robot part.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @cad_event_id AND attendee_email = 'ethan.brooks@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @speaking_event_id, @mateo_id, 'Mateo Rivera', 'mateo.rivera@campushub.test', 'CH-2025-023', 'Practicing a short startup pitch.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @speaking_event_id AND attendee_email = 'mateo.rivera@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @speaking_event_id, @lucas_id, 'Lucas Martin', 'lucas.martin@campushub.test', 'CH-2024-063', 'Interested in giving clearer presentations.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @speaking_event_id AND attendee_email = 'lucas.martin@campushub.test');
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
SELECT @speaking_event_id, @nina_id, 'Nina Park', 'nina.park@campushub.test', 'CH-2025-046', 'Would like to practice a technical talk.', 'Registered'
WHERE NOT EXISTS (SELECT 1 FROM event_registrations WHERE event_id = @speaking_event_id AND attendee_email = 'nina.park@campushub.test');

INSERT INTO marketplace_items (
  seller_user_id, seller_name, category, title, price, item_condition, description, status
)
SELECT @maya_id, 'Maya Patel', 'Books', 'Introduction to Algorithms - 3rd Edition',
       35.00, 'Good', 'Used for one semester; notes are limited to a few chapters.', 'Available'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_items
  WHERE seller_user_id = @maya_id AND title = 'Introduction to Algorithms - 3rd Edition'
);
INSERT INTO marketplace_items (
  seller_user_id, seller_name, category, title, price, item_condition, description, status
)
SELECT @noah_id, 'Noah Wong', 'Electronics', 'USB-C Calculator',
       18.00, 'Like New', 'Scientific calculator with USB-C charging cable.', 'Available'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_items
  WHERE seller_user_id = @noah_id AND title = 'USB-C Calculator'
);
INSERT INTO marketplace_items (
  seller_user_id, seller_name, category, title, price, item_condition, description, status
)
SELECT @liam_id, 'Liam Chen', 'Accessories', 'Laptop Stand',
       22.00, 'Good', 'Adjustable aluminum laptop stand.', 'Available'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_items
  WHERE seller_user_id = @liam_id AND title = 'Laptop Stand'
);
INSERT INTO marketplace_items (
  seller_user_id, seller_name, category, title, price, item_condition, description, status
)
SELECT @ethan_id, 'Ethan Brooks', 'Electronics', 'Arduino Starter Kit',
       28.00, 'Good', 'Starter board and basic components; all tested before listing.', 'Available'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_items
  WHERE seller_user_id = @ethan_id AND title = 'Arduino Starter Kit'
);
INSERT INTO marketplace_items (
  seller_user_id, seller_name, category, title, price, item_condition, description, status
)
SELECT @zoe_id, 'Zoe Kim', 'Accessories', 'Adjustable Monitor Riser',
       16.00, 'Like New', 'Wooden monitor riser with a storage space underneath.', 'Available'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_items
  WHERE seller_user_id = @zoe_id AND title = 'Adjustable Monitor Riser'
);
INSERT INTO marketplace_items (
  seller_user_id, seller_name, category, title, price, item_condition, description, status
)
SELECT @isabella_id, 'Isabella Flores', 'Electronics', 'LED Ring Light',
       20.00, 'Good', 'Desk-size LED ring light with adjustable phone holder.', 'Available'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_items
  WHERE seller_user_id = @isabella_id AND title = 'LED Ring Light'
);
INSERT INTO marketplace_items (
  seller_user_id, seller_name, category, title, price, item_condition, description, status
)
SELECT @mateo_id, 'Mateo Rivera', 'Books', 'Business Model Generation',
       14.00, 'Good', 'Paperback copy with light highlighting in two chapters.', 'Reserved'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_items
  WHERE seller_user_id = @mateo_id AND title = 'Business Model Generation'
);
INSERT INTO marketplace_items (
  seller_user_id, seller_name, category, title, price, item_condition, description, status
)
SELECT @grace_id, 'Grace Thompson', 'Art Supplies', 'A3 Presentation Portfolio',
       12.00, 'Like New', 'Black portfolio suitable for design and studio reviews.', 'Available'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_items
  WHERE seller_user_id = @grace_id AND title = 'A3 Presentation Portfolio'
);
INSERT INTO marketplace_items (
  seller_user_id, seller_name, category, title, price, item_condition, description, status
)
SELECT @lucas_id, 'Lucas Martin', 'Books', 'Principles of Economics Textbook',
       25.00, 'Fair', 'Older edition in readable condition; no pages are missing.', 'Available'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_items
  WHERE seller_user_id = @lucas_id AND title = 'Principles of Economics Textbook'
);
INSERT INTO marketplace_items (
  seller_user_id, seller_name, category, title, price, item_condition, description, status
)
SELECT @nina_id, 'Nina Park', 'Electronics', 'Compact Mechanical Keyboard',
       32.00, 'Good', 'Compact wired keyboard with a standard USB connector.', 'Available'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_items
  WHERE seller_user_id = @nina_id AND title = 'Compact Mechanical Keyboard'
);
INSERT INTO marketplace_items (
  seller_user_id, seller_name, category, title, price, item_condition, description, status
)
SELECT @amir_id, 'Amir Hassan', 'Books', 'Campus Field Guide to Native Plants',
       9.00, 'Like New', 'Pocket field guide with notes on local native species.', 'Available'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_items
  WHERE seller_user_id = @amir_id AND title = 'Campus Field Guide to Native Plants'
);
INSERT INTO marketplace_items (
  seller_user_id, seller_name, category, title, price, item_condition, description, status
)
SELECT @priya_id, 'Priya Nair', 'Home and Garden', 'Seedling Tray Set',
       8.00, 'Good', 'Reusable seedling trays from the campus garden project.', 'Available'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_items
  WHERE seller_user_id = @priya_id AND title = 'Seedling Tray Set'
);
INSERT INTO marketplace_items (
  seller_user_id, seller_name, category, title, price, item_condition, description, status
)
SELECT @sofia_id, 'Sofia Martinez', 'Books', 'Statistics for the Behavioral Sciences',
       21.00, 'Good', 'Course text with a few pencil annotations.', 'Available'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_items
  WHERE seller_user_id = @sofia_id AND title = 'Statistics for the Behavioral Sciences'
);

SET @book_item_id = COALESCE((SELECT item_id FROM marketplace_items WHERE seller_user_id = @maya_id AND title = 'Introduction to Algorithms - 3rd Edition' LIMIT 1), 0);
SET @calculator_item_id = COALESCE((SELECT item_id FROM marketplace_items WHERE seller_user_id = @noah_id AND title = 'USB-C Calculator' LIMIT 1), 0);
SET @arduino_item_id = COALESCE((SELECT item_id FROM marketplace_items WHERE seller_user_id = @ethan_id AND title = 'Arduino Starter Kit' LIMIT 1), 0);
SET @portfolio_item_id = COALESCE((SELECT item_id FROM marketplace_items WHERE seller_user_id = @grace_id AND title = 'A3 Presentation Portfolio' LIMIT 1), 0);
SET @keyboard_item_id = COALESCE((SELECT item_id FROM marketplace_items WHERE seller_user_id = @nina_id AND title = 'Compact Mechanical Keyboard' LIMIT 1), 0);
SET @field_guide_item_id = COALESCE((SELECT item_id FROM marketplace_items WHERE seller_user_id = @amir_id AND title = 'Campus Field Guide to Native Plants' LIMIT 1), 0);
SET @seedling_item_id = COALESCE((SELECT item_id FROM marketplace_items WHERE seller_user_id = @priya_id AND title = 'Seedling Tray Set' LIMIT 1), 0);

INSERT INTO marketplace_inquiries (item_id, buyer_user_id, buyer_name, buyer_email, message, status)
SELECT @book_item_id, @aarav_id, 'Aarav Shah', 'aarav.shah@campushub.test',
       'Is the book available for pickup this week?', 'Open'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_inquiries
  WHERE item_id = @book_item_id AND buyer_user_id = @aarav_id
    AND message = 'Is the book available for pickup this week?'
);
INSERT INTO marketplace_inquiries (item_id, buyer_user_id, buyer_name, buyer_email, message, status)
SELECT @calculator_item_id, @maya_id, 'Maya Patel', 'maya.patel@campushub.test',
       'Could I see the calculator after class?', 'Open'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_inquiries
  WHERE item_id = @calculator_item_id AND buyer_user_id = @maya_id
    AND message = 'Could I see the calculator after class?'
);
INSERT INTO marketplace_inquiries (item_id, buyer_user_id, buyer_name, buyer_email, message, status)
SELECT @arduino_item_id, @daniel_id, 'Daniel Okafor', 'daniel.okafor@campushub.test',
       'Are the jumper wires and breadboard included?', 'Open'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_inquiries
  WHERE item_id = @arduino_item_id AND buyer_user_id = @daniel_id
    AND message = 'Are the jumper wires and breadboard included?'
);
INSERT INTO marketplace_inquiries (item_id, buyer_user_id, buyer_name, buyer_email, message, status)
SELECT @portfolio_item_id, @isabella_id, 'Isabella Flores', 'isabella.flores@campushub.test',
       'Would you be available to meet near the Arts Building?', 'Open'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_inquiries
  WHERE item_id = @portfolio_item_id AND buyer_user_id = @isabella_id
    AND message = 'Would you be available to meet near the Arts Building?'
);
INSERT INTO marketplace_inquiries (item_id, buyer_user_id, buyer_name, buyer_email, message, status)
SELECT @keyboard_item_id, @liam_id, 'Liam Chen', 'liam.chen@campushub.test',
       'Could I test the keyboard before buying it?', 'Open'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_inquiries
  WHERE item_id = @keyboard_item_id AND buyer_user_id = @liam_id
    AND message = 'Could I test the keyboard before buying it?'
);
INSERT INTO marketplace_inquiries (item_id, buyer_user_id, buyer_name, buyer_email, message, status)
SELECT @field_guide_item_id, @priya_id, 'Priya Nair', 'priya.nair@campushub.test',
       'Can you confirm which campus plants are covered?', 'Accepted'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_inquiries
  WHERE item_id = @field_guide_item_id AND buyer_user_id = @priya_id
    AND message = 'Can you confirm which campus plants are covered?'
);
INSERT INTO marketplace_inquiries (item_id, buyer_user_id, buyer_name, buyer_email, message, status)
SELECT @seedling_item_id, @amir_id, 'Amir Hassan', 'amir.hassan@campushub.test',
       'Could these trays be used for native wildflower seedlings?', 'Open'
WHERE NOT EXISTS (
  SELECT 1 FROM marketplace_inquiries
  WHERE item_id = @seedling_item_id AND buyer_user_id = @amir_id
    AND message = 'Could these trays be used for native wildflower seedlings?'
);

INSERT INTO lost_found_reports (
  reporter_user_id, category, item_name, location, report_date, status, description
)
SELECT @aarav_id, 'Electronics', 'Black wireless earbuds', 'Engineering Building, Room 112',
       '2026-12-12', 'Lost', 'Small black case with a blue sticker.'
WHERE NOT EXISTS (
  SELECT 1 FROM lost_found_reports
  WHERE reporter_user_id = @aarav_id AND item_name = 'Black wireless earbuds' AND report_date = '2026-12-12'
);
INSERT INTO lost_found_reports (
  reporter_user_id, category, item_name, location, report_date, status, description
)
SELECT @noah_id, 'Books', 'Green economics notebook', 'Student Centre cafe',
       '2026-12-10', 'Found', 'Found on a table near the east entrance.'
WHERE NOT EXISTS (
  SELECT 1 FROM lost_found_reports
  WHERE reporter_user_id = @noah_id AND item_name = 'Green economics notebook' AND report_date = '2026-12-10'
);
INSERT INTO lost_found_reports (
  reporter_user_id, category, item_name, location, report_date, status, description, resolved_at
)
SELECT @samira_id, 'Accessories', 'Silver water bottle', 'Library, second floor',
       '2026-12-08', 'Resolved', 'Returned to its owner at the library desk.', CURRENT_TIMESTAMP
WHERE NOT EXISTS (
  SELECT 1 FROM lost_found_reports
  WHERE reporter_user_id = @samira_id AND item_name = 'Silver water bottle' AND report_date = '2026-12-08'
);
INSERT INTO lost_found_reports (
  reporter_user_id, category, item_name, location, report_date, status, description
)
SELECT @ethan_id, 'Electronics', 'USB-C power adapter', 'Engineering Lab, workbench 4',
       '2026-12-11', 'Lost', 'Black 65W adapter with initials E.B. on the label.'
WHERE NOT EXISTS (
  SELECT 1 FROM lost_found_reports
  WHERE reporter_user_id = @ethan_id AND item_name = 'USB-C power adapter' AND report_date = '2026-12-11'
);
INSERT INTO lost_found_reports (
  reporter_user_id, category, item_name, location, report_date, status, description, resolved_at
)
SELECT @olivia_id, 'Clothing', 'Blue wool scarf', 'Student Centre, west seating area',
       '2026-12-09', 'Found', 'Scarf handed in to the Student Centre information desk.', CURRENT_TIMESTAMP
WHERE NOT EXISTS (
  SELECT 1 FROM lost_found_reports
  WHERE reporter_user_id = @olivia_id AND item_name = 'Blue wool scarf' AND report_date = '2026-12-09'
);
INSERT INTO lost_found_reports (
  reporter_user_id, category, item_name, location, report_date, status, description
)
SELECT @zoe_id, 'Documents', 'Student ID card', 'Library entrance',
       '2026-12-13', 'Lost', 'Name on the card is Zoe Kim; please return it to campus security.'
WHERE NOT EXISTS (
  SELECT 1 FROM lost_found_reports
  WHERE reporter_user_id = @zoe_id AND item_name = 'Student ID card' AND report_date = '2026-12-13'
);
INSERT INTO lost_found_reports (
  reporter_user_id, category, item_name, location, report_date, status, description
)
SELECT @mateo_id, 'Accessories', 'Navy folding umbrella', 'Business School lecture hall 2',
       '2026-12-14', 'Lost', 'Compact umbrella with a wooden handle.'
WHERE NOT EXISTS (
  SELECT 1 FROM lost_found_reports
  WHERE reporter_user_id = @mateo_id AND item_name = 'Navy folding umbrella' AND report_date = '2026-12-14'
);
INSERT INTO lost_found_reports (
  reporter_user_id, category, item_name, location, report_date, status, description, resolved_at
)
SELECT @isabella_id, 'Accessories', 'Camera lens cap', 'Arts Building photo studio',
       '2026-12-07', 'Resolved', 'Returned to the owner after the photography session.', CURRENT_TIMESTAMP
WHERE NOT EXISTS (
  SELECT 1 FROM lost_found_reports
  WHERE reporter_user_id = @isabella_id AND item_name = 'Camera lens cap' AND report_date = '2026-12-07'
);
INSERT INTO lost_found_reports (
  reporter_user_id, category, item_name, location, report_date, status, description
)
SELECT @daniel_id, 'Tools', 'Small precision screwdriver set', 'Engineering Building, Room 208',
       '2026-12-06', 'Lost', 'Gray zip case with several small screwdriver bits.'
WHERE NOT EXISTS (
  SELECT 1 FROM lost_found_reports
  WHERE reporter_user_id = @daniel_id AND item_name = 'Small precision screwdriver set' AND report_date = '2026-12-06'
);
INSERT INTO lost_found_reports (
  reporter_user_id, category, item_name, location, report_date, status, description
)
SELECT @sofia_id, 'Books', 'Statistics course notebook', 'Library study zone B',
       '2026-12-05', 'Lost', 'A5 notebook with a blue graph-paper cover.'
WHERE NOT EXISTS (
  SELECT 1 FROM lost_found_reports
  WHERE reporter_user_id = @sofia_id AND item_name = 'Statistics course notebook' AND report_date = '2026-12-05'
);
INSERT INTO lost_found_reports (
  reporter_user_id, category, item_name, location, report_date, status, description, resolved_at
)
SELECT @amir_id, 'Accessories', 'Green reusable lunch container', 'Science Building atrium',
       '2026-12-04', 'Found', 'Clean container left on a bench; collected by campus security.', CURRENT_TIMESTAMP
WHERE NOT EXISTS (
  SELECT 1 FROM lost_found_reports
  WHERE reporter_user_id = @amir_id AND item_name = 'Green reusable lunch container' AND report_date = '2026-12-04'
);
INSERT INTO lost_found_reports (
  reporter_user_id, category, item_name, location, report_date, status, description
)
SELECT @grace_id, 'Art Supplies', 'Black marker pouch', 'Arts Building, print room',
       '2026-12-03', 'Lost', 'Canvas pouch with several illustration markers.'
WHERE NOT EXISTS (
  SELECT 1 FROM lost_found_reports
  WHERE reporter_user_id = @grace_id AND item_name = 'Black marker pouch' AND report_date = '2026-12-03'
);
INSERT INTO lost_found_reports (
  reporter_user_id, category, item_name, location, report_date, status, description
)
SELECT @nina_id, 'Electronics', 'Wireless mouse receiver', 'Computer Lab 3',
       '2026-12-02', 'Lost', 'Tiny USB receiver for a black wireless mouse.'
WHERE NOT EXISTS (
  SELECT 1 FROM lost_found_reports
  WHERE reporter_user_id = @nina_id AND item_name = 'Wireless mouse receiver' AND report_date = '2026-12-02'
);

INSERT INTO skill_exchange_posts (
  user_id, person_name, email, linkedin_handle, skills, level, level_rating, description
)
SELECT @maya_id, 'Maya Patel', 'maya.patel@campushub.test', 'maya-patel',
       JSON_ARRAY('React', 'CSS', 'Accessibility'), 'Intermediate', 4.2,
       'Can help with React components and accessible interfaces.'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_posts
  WHERE user_id = @maya_id AND description = 'Can help with React components and accessible interfaces.'
);
INSERT INTO skill_exchange_posts (
  user_id, person_name, email, linkedin_handle, skills, level, level_rating, description
)
SELECT @aarav_id, 'Aarav Shah', 'aarav.shah@campushub.test', 'aarav-shah',
       JSON_ARRAY('Python', 'Pandas', 'Data visualization'), 'Intermediate', 4.5,
       'Happy to share Python basics and data analysis workflows.'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_posts
  WHERE user_id = @aarav_id AND description = 'Happy to share Python basics and data analysis workflows.'
);
INSERT INTO skill_exchange_posts (
  user_id, person_name, email, linkedin_handle, skills, level, level_rating, description
)
SELECT @samira_id, 'Samira Khan', 'samira.khan@campushub.test', 'samira-khan',
       JSON_ARRAY('Portrait photography', 'Lightroom'), 'Difficult', 4.8,
       'Offering feedback on portrait lighting and photo editing.'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_posts
  WHERE user_id = @samira_id AND description = 'Offering feedback on portrait lighting and photo editing.'
);
INSERT INTO skill_exchange_posts (
  user_id, person_name, email, linkedin_handle, skills, level, level_rating, description
)
SELECT @ethan_id, 'Ethan Brooks', 'ethan.brooks@campushub.test', 'ethan-brooks',
       JSON_ARRAY('Arduino', 'C++', 'Sensors'), 'Intermediate', 4.1,
       'Can help debug beginner microcontroller projects and sensor wiring.'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_posts
  WHERE user_id = @ethan_id AND description = 'Can help debug beginner microcontroller projects and sensor wiring.'
);
INSERT INTO skill_exchange_posts (
  user_id, person_name, email, linkedin_handle, skills, level, level_rating, description
)
SELECT @zoe_id, 'Zoe Kim', 'zoe.kim@campushub.test', 'zoe-kim',
       JSON_ARRAY('Figma', 'UI design', 'Prototyping'), 'Intermediate', 4.3,
       'Offering a walkthrough of Figma components and clickable prototypes.'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_posts
  WHERE user_id = @zoe_id AND description = 'Offering a walkthrough of Figma components and clickable prototypes.'
);
INSERT INTO skill_exchange_posts (
  user_id, person_name, email, linkedin_handle, skills, level, level_rating, description
)
SELECT @daniel_id, 'Daniel Okafor', 'daniel.okafor@campushub.test', 'daniel-okafor',
       JSON_ARRAY('Embedded systems', 'Circuit design', 'Soldering'), 'Difficult', 4.7,
       'Can review circuit layouts and explain safe soldering fundamentals.'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_posts
  WHERE user_id = @daniel_id AND description = 'Can review circuit layouts and explain safe soldering fundamentals.'
);
INSERT INTO skill_exchange_posts (
  user_id, person_name, email, linkedin_handle, skills, level, level_rating, description
)
SELECT @sofia_id, 'Sofia Martinez', 'sofia.martinez@campushub.test', 'sofia-martinez',
       JSON_ARRAY('Python', 'Statistics', 'Jupyter'), 'Easy', 3.9,
       'Study partner for introductory Python notebooks and statistics exercises.'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_posts
  WHERE user_id = @sofia_id AND description = 'Study partner for introductory Python notebooks and statistics exercises.'
);
INSERT INTO skill_exchange_posts (
  user_id, person_name, email, linkedin_handle, skills, level, level_rating, description
)
SELECT @priya_id, 'Priya Nair', 'priya.nair@campushub.test', 'priya-nair',
       JSON_ARRAY('Composting', 'Native plants', 'Garden planning'), 'Intermediate', 4.6,
       'Share practical advice on starting a small pollinator-friendly garden.'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_posts
  WHERE user_id = @priya_id AND description = 'Share practical advice on starting a small pollinator-friendly garden.'
);
INSERT INTO skill_exchange_posts (
  user_id, person_name, email, linkedin_handle, skills, level, level_rating, description
)
SELECT @olivia_id, 'Olivia Garcia', 'olivia.garcia@campushub.test', 'olivia-garcia',
       JSON_ARRAY('Event volunteering', 'Portrait basics', 'Communication'), 'Easy', 4.0,
       'Happy to help new volunteers prepare for student events and photo sessions.'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_posts
  WHERE user_id = @olivia_id AND description = 'Happy to help new volunteers prepare for student events and photo sessions.'
);
INSERT INTO skill_exchange_posts (
  user_id, person_name, email, linkedin_handle, skills, level, level_rating, description
)
SELECT @lucas_id, 'Lucas Martin', 'lucas.martin@campushub.test', 'lucas-martin',
       JSON_ARRAY('Excel', 'Economics', 'Presentation skills'), 'Intermediate', 4.4,
       'Can help organize spreadsheet models and explain introductory economics concepts.'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_posts
  WHERE user_id = @lucas_id AND description = 'Can help organize spreadsheet models and explain introductory economics concepts.'
);
INSERT INTO skill_exchange_posts (
  user_id, person_name, email, linkedin_handle, skills, level, level_rating, description
)
SELECT @nina_id, 'Nina Park', 'nina.park@campushub.test', 'nina-park',
       JSON_ARRAY('JavaScript', 'SQL', 'Git'), 'Intermediate', 4.2,
       'Peer session on SQL joins, Git basics, and small full-stack projects.'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_posts
  WHERE user_id = @nina_id AND description = 'Peer session on SQL joins, Git basics, and small full-stack projects.'
);
INSERT INTO skill_exchange_posts (
  user_id, person_name, email, linkedin_handle, skills, level, level_rating, description
)
SELECT @grace_id, 'Grace Thompson', 'grace.thompson@campushub.test', 'grace-thompson',
       JSON_ARRAY('Illustrator', 'Typography', 'Poster design'), 'Difficult', 4.8,
       'Can give feedback on typography and preparing posters for print.'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_posts
  WHERE user_id = @grace_id AND description = 'Can give feedback on typography and preparing posters for print.'
);
INSERT INTO skill_exchange_posts (
  user_id, person_name, email, linkedin_handle, skills, level, level_rating, description
)
SELECT @amir_id, 'Amir Hassan', 'amir.hassan@campushub.test', 'amir-hassan',
       JSON_ARRAY('Plant identification', 'Biodiversity', 'Field notes'), 'Intermediate', 4.5,
       'Learn to identify common native plants and record observations outdoors.'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_posts
  WHERE user_id = @amir_id AND description = 'Learn to identify common native plants and record observations outdoors.'
);

SET @maya_post_id = COALESCE((SELECT post_id FROM skill_exchange_posts WHERE user_id = @maya_id AND description = 'Can help with React components and accessible interfaces.' LIMIT 1), 0);
SET @aarav_post_id = COALESCE((SELECT post_id FROM skill_exchange_posts WHERE user_id = @aarav_id AND description = 'Happy to share Python basics and data analysis workflows.' LIMIT 1), 0);
SET @samira_post_id = COALESCE((SELECT post_id FROM skill_exchange_posts WHERE user_id = @samira_id AND description = 'Offering feedback on portrait lighting and photo editing.' LIMIT 1), 0);
SET @ethan_post_id = COALESCE((SELECT post_id FROM skill_exchange_posts WHERE user_id = @ethan_id AND description = 'Can help debug beginner microcontroller projects and sensor wiring.' LIMIT 1), 0);
SET @zoe_post_id = COALESCE((SELECT post_id FROM skill_exchange_posts WHERE user_id = @zoe_id AND description = 'Offering a walkthrough of Figma components and clickable prototypes.' LIMIT 1), 0);
SET @daniel_post_id = COALESCE((SELECT post_id FROM skill_exchange_posts WHERE user_id = @daniel_id AND description = 'Can review circuit layouts and explain safe soldering fundamentals.' LIMIT 1), 0);
SET @sofia_post_id = COALESCE((SELECT post_id FROM skill_exchange_posts WHERE user_id = @sofia_id AND description = 'Study partner for introductory Python notebooks and statistics exercises.' LIMIT 1), 0);
SET @priya_post_id = COALESCE((SELECT post_id FROM skill_exchange_posts WHERE user_id = @priya_id AND description = 'Share practical advice on starting a small pollinator-friendly garden.' LIMIT 1), 0);
SET @olivia_post_id = COALESCE((SELECT post_id FROM skill_exchange_posts WHERE user_id = @olivia_id AND description = 'Happy to help new volunteers prepare for student events and photo sessions.' LIMIT 1), 0);
SET @lucas_post_id = COALESCE((SELECT post_id FROM skill_exchange_posts WHERE user_id = @lucas_id AND description = 'Can help organize spreadsheet models and explain introductory economics concepts.' LIMIT 1), 0);
SET @nina_post_id = COALESCE((SELECT post_id FROM skill_exchange_posts WHERE user_id = @nina_id AND description = 'Peer session on SQL joins, Git basics, and small full-stack projects.' LIMIT 1), 0);
SET @grace_post_id = COALESCE((SELECT post_id FROM skill_exchange_posts WHERE user_id = @grace_id AND description = 'Can give feedback on typography and preparing posters for print.' LIMIT 1), 0);
SET @amir_post_id = COALESCE((SELECT post_id FROM skill_exchange_posts WHERE user_id = @amir_id AND description = 'Learn to identify common native plants and record observations outdoors.' LIMIT 1), 0);

INSERT INTO skill_exchange_requests (post_id, requester_user_id, requester_email, message, status)
SELECT @aarav_post_id, @maya_id, 'maya.patel@campushub.test',
       'Could we arrange a short session on Python data visualization?', 'Sent'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_requests
  WHERE post_id = @aarav_post_id AND requester_user_id = @maya_id
    AND message = 'Could we arrange a short session on Python data visualization?'
);
INSERT INTO skill_exchange_requests (post_id, requester_user_id, requester_email, message, status)
SELECT @maya_post_id, @liam_id, 'liam.chen@campushub.test',
       'I would like to learn about accessible React components.', 'Accepted'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_requests
  WHERE post_id = @maya_post_id AND requester_user_id = @liam_id
    AND message = 'I would like to learn about accessible React components.'
);
INSERT INTO skill_exchange_requests (post_id, requester_user_id, requester_email, message, status)
SELECT @samira_post_id, @noah_id, 'noah.wong@campushub.test',
       'Can you share a few tips for taking better campus event photos?', 'Sent'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_requests
  WHERE post_id = @samira_post_id AND requester_user_id = @noah_id
    AND message = 'Can you share a few tips for taking better campus event photos?'
);
INSERT INTO skill_exchange_requests (post_id, requester_user_id, requester_email, message, status)
SELECT @ethan_post_id, @aarav_id, 'aarav.shah@campushub.test',
       'Could you help me choose sensors for a small line-following robot?', 'Sent'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_requests
  WHERE post_id = @ethan_post_id AND requester_user_id = @aarav_id
    AND message = 'Could you help me choose sensors for a small line-following robot?'
);
INSERT INTO skill_exchange_requests (post_id, requester_user_id, requester_email, message, status)
SELECT @zoe_post_id, @maya_id, 'maya.patel@campushub.test',
       'Could we review a mobile app mockup together?', 'Accepted'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_requests
  WHERE post_id = @zoe_post_id AND requester_user_id = @maya_id
    AND message = 'Could we review a mobile app mockup together?'
);
INSERT INTO skill_exchange_requests (post_id, requester_user_id, requester_email, message, status)
SELECT @daniel_post_id, @ethan_id, 'ethan.brooks@campushub.test',
       'I would like feedback on a simple sensor circuit.', 'Sent'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_requests
  WHERE post_id = @daniel_post_id AND requester_user_id = @ethan_id
    AND message = 'I would like feedback on a simple sensor circuit.'
);
INSERT INTO skill_exchange_requests (post_id, requester_user_id, requester_email, message, status)
SELECT @sofia_post_id, @mateo_id, 'mateo.rivera@campushub.test',
       'Can you help me make sense of the statistics in a survey?', 'Accepted'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_requests
  WHERE post_id = @sofia_post_id AND requester_user_id = @mateo_id
    AND message = 'Can you help me make sense of the statistics in a survey?'
);
INSERT INTO skill_exchange_requests (post_id, requester_user_id, requester_email, message, status)
SELECT @priya_post_id, @noah_id, 'noah.wong@campushub.test',
       'Could you suggest native plants for a low-maintenance garden bed?', 'Completed'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_requests
  WHERE post_id = @priya_post_id AND requester_user_id = @noah_id
    AND message = 'Could you suggest native plants for a low-maintenance garden bed?'
);
INSERT INTO skill_exchange_requests (post_id, requester_user_id, requester_email, message, status)
SELECT @olivia_post_id, @nina_id, 'nina.park@campushub.test',
       'Could you share tips for organizing volunteers at a club event?', 'Sent'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_requests
  WHERE post_id = @olivia_post_id AND requester_user_id = @nina_id
    AND message = 'Could you share tips for organizing volunteers at a club event?'
);
INSERT INTO skill_exchange_requests (post_id, requester_user_id, requester_email, message, status)
SELECT @lucas_post_id, @olivia_id, 'olivia.garcia@campushub.test',
       'Can you show me a simple way to track event expenses in a spreadsheet?', 'Accepted'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_requests
  WHERE post_id = @lucas_post_id AND requester_user_id = @olivia_id
    AND message = 'Can you show me a simple way to track event expenses in a spreadsheet?'
);
INSERT INTO skill_exchange_requests (post_id, requester_user_id, requester_email, message, status)
SELECT @nina_post_id, @daniel_id, 'daniel.okafor@campushub.test',
       'Would you review a small project that uses a SQL database?', 'Sent'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_requests
  WHERE post_id = @nina_post_id AND requester_user_id = @daniel_id
    AND message = 'Would you review a small project that uses a SQL database?'
);
INSERT INTO skill_exchange_requests (post_id, requester_user_id, requester_email, message, status)
SELECT @grace_post_id, @isabella_id, 'isabella.flores@campushub.test',
       'Could you give feedback on a poster layout for our photo exhibit?', 'Completed'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_requests
  WHERE post_id = @grace_post_id AND requester_user_id = @isabella_id
    AND message = 'Could you give feedback on a poster layout for our photo exhibit?'
);
INSERT INTO skill_exchange_requests (post_id, requester_user_id, requester_email, message, status)
SELECT @amir_post_id, @priya_id, 'priya.nair@campushub.test',
       'Can you help identify plants for the new campus garden plan?', 'Sent'
WHERE NOT EXISTS (
  SELECT 1 FROM skill_exchange_requests
  WHERE post_id = @amir_post_id AND requester_user_id = @priya_id
    AND message = 'Can you help identify plants for the new campus garden plan?'
);

UPDATE clubs c
SET member_count = (
  SELECT COUNT(*) FROM club_memberships m
  WHERE m.club_id = c.club_id AND m.status = 'Active'
);

UPDATE events e
SET registered_participants = (
  SELECT COUNT(*) FROM event_registrations r
  WHERE r.event_id = e.event_id AND r.status = 'Registered'
);

UPDATE users u
SET events_joined_count = (
      SELECT COUNT(*) FROM event_registrations r
      WHERE r.user_id = u.user_id AND r.status = 'Registered'
    ),
    skills_shared_count = (
      SELECT COUNT(*) FROM skill_exchange_posts p
      WHERE p.user_id = u.user_id
    );
