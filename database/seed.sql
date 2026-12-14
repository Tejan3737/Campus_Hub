-- ============================================================================
-- Campus Hub — Seed Data (Matches Frontend Campus Hub Data)
-- Run AFTER schema.sql and triggers.sql
-- ============================================================================

-- 1. Roles
INSERT INTO roles (role_id, role_code, role_label) VALUES
  (1, 'student', 'Student'),
  (2, 'admin', 'Administrator'),
  (3, 'club_lead', 'Club Lead'),
  (4, 'guest', 'Guest');

-- 2. Departments
INSERT INTO departments (department_id, code, name) VALUES
  (1, 'CSE', 'Computer Science & Engineering'),
  (2, 'ECE', 'Electronics & Communication Engineering'),
  (3, 'DES', 'Interaction Design'),
  (4, 'ECO', 'Economics & Humanities');

-- 3. Categories (Normalized by Domain)
INSERT INTO categories (category_id, domain, name) VALUES
  -- Event categories
  (1, 'event', 'Technology'),
  (2, 'event', 'Sports'),
  (3, 'event', 'Cultural'),
  (4, 'event', 'Career'),
  (5, 'event', 'Creative'),
  -- Marketplace categories
  (6, 'marketplace', 'Books'),
  (7, 'marketplace', 'Electronics'),
  (8, 'marketplace', 'Furniture'),
  (9, 'marketplace', 'Clothing'),
  (10, 'marketplace', 'Accessories'),
  (11, 'marketplace', 'Bags'),
  (12, 'marketplace', 'Stationery'),
  (13, 'marketplace', 'Sports'),
  -- Lost & Found categories
  (14, 'lost_found', 'Accessories'),
  (15, 'lost_found', 'Personal Items'),
  (16, 'lost_found', 'Study Material'),
  (17, 'lost_found', 'Documents'),
  (18, 'lost_found', 'Electronics'),
  (19, 'lost_found', 'Clothing'),
  -- Club categories
  (20, 'club', 'Technology'),
  (21, 'club', 'Arts & Culture'),
  (22, 'club', 'Sports'),
  (23, 'club', 'Creative');

-- 4. Users (Demo Login Accounts + Campus Directory)
INSERT INTO users (user_id, role_id, first_name, last_name, username, email, password_hash, phone, avatar_initials, avatar_bg, status) VALUES
  (1, 1, 'Tejan', 'Sharma', 'tejan.sharma', 'tejan.sharma@campus.edu', 'Campus@123', '+91 98765 43210', 'TS', '#2f4f73', 'Active'),
  (2, 2, 'Alex', 'Carter', 'alex.admin', 'alex.admin@campus.edu', 'Admin@123', '+91 98111 00001', 'AC', '#8a3b2f', 'Active'),
  (3, 3, 'Rohan', 'Gupta', 'rohan.techclub', 'rohan.techclub@campus.edu', 'Club@123', '+91 98222 11111', 'RG', '#b3541e', 'Active'),
  (4, 1, 'Priya', 'Verma', 'priya.verma', 'priya.verma@campus.edu', 'Campus@123', '+91 98333 22222', 'PV', '#2f4f73', 'Active'),
  (5, 1, 'Arjun', 'Mehta', 'arjun.mehta', 'arjun.mehta@campus.edu', 'Campus@123', '+91 98444 33333', 'AM', '#2f4f73', 'Pending'),
  (6, 1, 'Maya', 'Singh', 'maya.singh', 'maya.singh@campus.edu', 'Campus@123', '+91 98555 44444', 'MS', '#2f4f73', 'Active'),
  (7, 1, 'Kabir', 'Rao', 'kabir.rao', 'kabir.rao@campus.edu', 'Campus@123', '+91 98666 55555', 'KR', '#2f4f73', 'Suspended'),
  (8, 3, 'Ananya', 'Kapoor', 'ananya.kapoor', 'ananya.kapoor@campus.edu', 'Club@123', '+91 98777 66666', 'AK', '#b3541e', 'Active'),
  (9, 3, 'Vikram', 'Singh', 'vikram.singh', 'vikram.singh@campus.edu', 'Club@123', '+91 98888 77777', 'VS', '#b3541e', 'Active'),
  (10, 3, 'Ishita', 'Rao', 'ishita.rao', 'ishita.rao@campus.edu', 'Club@123', '+91 98999 88888', 'IR', '#b3541e', 'Active');

-- 5. Student Profiles
INSERT INTO student_profiles (user_id, roll_no, department_id, program_name, study_year, headline, about, location, linkedin_handle, events_joined_count, skills_shared_count) VALUES
  (1, '2024CSE001', 1, 'B.Tech CSE', 2, 'B.Tech CSE • Year 2', 'Computer Science student who enjoys building useful products, learning from peers, and contributing to campus communities.', 'New Delhi, India', 'tejan', 11, 7),
  (4, '2023DES014', 3, 'B.Des Interaction', 3, 'B.Des Interaction • Year 3', 'Design lead crafting accessible campus experiences.', 'New Delhi, India', 'priya-verma', 5, 2),
  (5, '2025ECE042', 2, 'B.Tech ECE', 1, 'B.Tech ECE • Year 1', 'First year electronics enthusiast exploring robotics.', 'New Delhi, India', 'arjun-mehta', 2, 0),
  (6, '2024ECO019', 4, 'B.A. Economics', 2, 'B.A. Economics • Year 2', 'Data analytics and policy research.', 'New Delhi, India', 'maya-singh', 4, 1),
  (7, '2022CSE088', 1, 'B.Tech CSE', 4, 'B.Tech CSE • Year 4', 'Systems programming and open source.', 'New Delhi, India', 'kabir-rao', 3, 2);

-- 6. Clubs (Coding Club starts at 182 so 4 Active club_memberships below trigger +4 = 186)
INSERT INTO clubs (club_id, name, category_id, lead_user_id, lead_name, tagline, description, contact_email, location, member_count, status) VALUES
  (1, 'Coding Club', 20, 3, 'Rohan Gupta', 'Build, learn, and ship together.', 'A welcoming community for students interested in software, open source, design, and the ideas that make technology useful.', 'rohan.techclub@campus.edu', 'Innovation Lab · Block B', 182, 'Active'),
  (2, 'Cultural Society', 21, 8, 'Ananya Kapoor', 'Celebrate art, music, and stage.', 'Bringing together musicians, dancers, theatre artists, and performers across campus.', 'cultural@campus.edu', 'Auditorium Wing', 142, 'Active'),
  (3, 'Sports Club', 22, 9, 'Vikram Singh', 'Train hard, compete fair.', 'Organizing inter-college tournaments and daily athletic training.', 'sports@campus.edu', 'College Sports Complex', 218, 'Active'),
  (4, 'Photography Circle', 23, 10, 'Ishita Rao', 'Capture campus stories.', 'Exploring street, portrait, and event photography together.', 'photo@campus.edu', 'Media Studio · Block C', 76, 'Pending');

-- 7. Club Memberships (4 Active + 1 Pending for Coding Club; triggers increment member_count 182 -> 186)
INSERT INTO club_memberships (club_id, user_id, club_role, status) VALUES
  (1, 3, 'Club lead', 'Active'),
  (1, 4, 'Design lead', 'Active'),
  (1, 5, 'Member', 'Pending'),
  (1, 6, 'Member', 'Active'),
  (1, 7, 'Member', 'Active');

-- 8. Club Announcements
INSERT INTO club_announcements (club_id, author_user_id, title, body) VALUES
  (1, 3, 'Campus Hackathon Team Registration Open', 'Form teams of 2-4 students and submit your project pitch before September 10.'),
  (1, 3, 'React Study Circle Moved to Innovation Lab', 'Bring your laptops this Friday at 4:00 PM for a hands-on hooks workshop.');

-- 9. Events (Hackathon seeded at 67 so 1 sample registration below triggers +1 = 68)
INSERT INTO events (event_id, club_id, organizer_name, category_id, title, description, event_date, event_time, location, image_url, max_participants, registered_participants, approval_status, lifecycle_status, created_by) VALUES
  (1, 1, 'Coding Club', 1, 'Campus Hackathon 2026', 'A 24-hour hackathon where students collaborate to build innovative technology solutions.', '2026-09-15', '09:00 AM', 'Computer Science Block', 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d', 100, 67, 'Approved', 'Upcoming', 3),
  (2, 3, 'Sports Club', 2, 'Inter-College Badminton Tournament', 'Students from different colleges compete in an exciting badminton tournament.', '2026-09-20', '08:00 AM', 'College Sports Ground', 'https://imgs.search.brave.com/wsM9pmF2PI8D5Osa7Ff9fLxISoVD96i2c-HTtja0Wa4/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9tZWRp/YS5pc3RvY2twaG90/by5jb20vaWQvMTQ3/MjMxOTA2Ny9waG90/by9iYWRtaW50b24t/YmFsbC1vbi0zZC1p/bGx1c3RyYXRpb24u/anBnP3M9NjEyeDYx/MiZ3PTAmaz0yMCZj/PV9HakRPOXNUTWVO/bUZiczA2YUNMckRB/R3VBakR2VVFiMzNu/THU1NnF4ekk9', 80, 54, 'Approved', 'Upcoming', 9),
  (3, 2, 'Cultural Club', 3, 'Cultural Night', 'An evening filled with music, dance, performances, and cultural activities.', '2026-09-25', '05:00 PM', 'College Auditorium', 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a', 300, 215, 'Approved', 'Upcoming', 8),
  (4, NULL, 'Career Development Cell', 4, 'Career Guidance Workshop', 'A workshop to help students understand career opportunities, placements, and industry expectations.', '2026-10-02', '11:00 AM', 'Seminar Hall', 'https://images.unsplash.com/photo-1556761175-b413da4baf72', 150, 92, 'Pending', 'Upcoming', 2),
  (5, 4, 'Photography Club', 5, 'Photography Walk', 'A campus photography event where students can explore photography and showcase their creativity.', '2026-10-10', '07:00 AM', 'Main Campus Gate', 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d', 50, 31, 'Pending', 'Upcoming', 10),
  (6, 1, 'Coding Club', 1, 'React Study Circle', 'A hands-on peer learning session.', '2026-09-28', '04:00 PM', 'Innovation Lab', 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97', 40, 12, 'Pending', 'Draft', 3);

-- Sample Registration (Triggers trg_event_reg_after_insert -> Hackathon count becomes 68, Tejan events_joined_count -> 12)
INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status) VALUES
  (1, 1, 'Tejan Sharma', 'tejan.sharma@campus.edu', '2024CSE001', 'Interested in building a campus utility web app.', 'Registered');

-- 10. Marketplace Items (20 items)
INSERT INTO marketplace_items (item_id, seller_user_id, seller_name, category_id, title, price, item_condition, image_url, description, status) VALUES
  (1, NULL, 'Rahul Sharma', 6, 'Engineering Mathematics Book', 350.00, 'Good', 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e', 'First year engineering mathematics book in good condition.', 'Available'),
  (2, NULL, 'Priya Singh', 7, 'Scientific Calculator', 600.00, 'Like New', 'https://imgs.search.brave.com/R_LaP3GoaGhU3LOcLLwmEQlmdgaaEIIsl3ukhKP6AKM/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9wbmcu/cG5ndHJlZS5jb20v/cG5nLXZlY3Rvci8y/MDI1MTIwNi9vdXJt/aWQvcG5ndHJlZS1h/LW1vZGVybi1ncmFw/aGluZy1zY2llbnRp/ZmljLWNhbGN1bGF0/b3ItZGlzcGxheWlu/Zy1tYXRoZW1hdGlj/YWwtZnVuY3Rpb25z/LWFuZC1wbG90dGVk/LXBhcmFib2xhLXBu/Zy1pbWFnZV8xODEw/MzQ4My53ZWJw', 'Scientific calculator suitable for engineering students.', 'Available'),
  (3, NULL, 'Aman Verma', 8, 'Study Table', 1200.00, 'Good', 'https://imgs.search.brave.com/lGHuVLwORfO9n093Q35_pN9o6VHDZgUlbH1bdaXhrrU/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93d3cu/ZnVybmlzZWxhbi5j/b20vY2RuL3Nob3Av/ZmlsZXMva2lkZGkt/d29vZGVuLXN0dWR5/LWxhcHRvcC10YWJs/ZS13aXRoLWNoYWly/LWZvci1raWRzLTg5/NTk4MzRfNjAweC5q/cGc_dj0xNzYxODcz/Njc4', 'Compact study table suitable for a hostel room.', 'Available'),
  (4, NULL, 'Simran Kaur', 9, 'College Lab Coat', 250.00, 'Good', 'https://tse2.mm.bing.net/th/id/OIP.0thw1s2Dz9qMXI_FrirMXQHaEp?r=0&rs=1&pid=ImgDetMain&o=7&rm=3', 'White lab coat suitable for college practicals.', 'Available'),
  (5, 5, 'Arjun Mehta', 7, 'Wireless Headphones', 1500.00, 'Like New', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e', 'Wireless headphones with good sound quality.', 'Available'),
  (6, NULL, 'Neha Gupta', 8, 'Hostel Mattress', 800.00, 'Good', 'https://imgs.search.brave.com/kzJlYH2HPn47Pdx2dQY_EhbDjGSYVy9WciCZ5yw1DKE/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWFn/ZXMubG9veC5pby91/cGxvYWRzLzIwMjYv/NS8zMC9VT1duSDhE/OWdfbWlkLmpwZw', 'Single bed mattress in good condition.', 'Available'),
  (7, NULL, 'Karan Malhotra', 6, 'Data Structures Book', 400.00, 'Good', 'https://images.unsplash.com/photo-1512820790803-83ca734da794', 'Useful book for computer science students.', 'Available'),
  (8, NULL, 'Riya Kapoor', 10, 'Laptop Stand', 500.00, 'Like New', 'https://imgs.search.brave.com/BTq2BavZ-QhWeNJ5ThUNiFC_YeLMjNfLkOXerz5FQ7w/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9kZW9k/YXAuaW4vY2RuL3No/b3AvZmlsZXMvMDFf/ZWM0MzUwNTMtMjYx/NS00Y2MzLTk5NTIt/NzBhNjk1ODY4ZWY3/LmpwZz92PTE3Mzc2/MjA2OTAmd2lkdGg9/MTQ0NQ', 'Adjustable laptop stand for studying.', 'Available'),
  (9, NULL, 'Harsh Jain', 11, 'College Backpack', 700.00, 'Good', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62', 'Spacious backpack with laptop compartment.', 'Available'),
  (10, NULL, 'Ishita Sharma', 7, 'Mechanical Keyboard', 1800.00, 'Like New', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3', 'Mechanical keyboard suitable for coding and gaming.', 'Available'),
  (11, NULL, 'Mohit Kumar', 12, 'Drawing Board', 300.00, 'Good', 'https://imgs.search.brave.com/x6Q42ODmKH8LbK32gHQP7F4PWGl2SdMBpj_2cmWwZvA/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tLm1l/ZGlhLWFtYXpvbi5j/b20vaW1hZ2VzL0kv/NzFyZTF4VHErK0wu/anBn', 'Drawing board for architecture and design students.', 'Available'),
  (12, NULL, 'Ananya Gupta', 6, 'Python Programming Book', 450.00, 'Like New', '/src/assets/Python.jpeg', 'Beginner friendly Python programming book.', 'Available'),
  (13, NULL, 'Dev Singh', 8, 'Desk Lamp', 550.00, 'Good', 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c', 'LED desk lamp suitable for late night study.', 'Available'),
  (14, NULL, 'Mehak Arora', 7, 'Bluetooth Speaker', 1000.00, 'Good', 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1', 'Portable Bluetooth speaker with clear sound.', 'Available'),
  (15, NULL, 'Yash Thakur', 9, 'Hoodie', 650.00, 'Good', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7', 'Comfortable hoodie suitable for winter.', 'Available'),
  (16, NULL, 'Tanya Verma', 7, 'USB Flash Drive 64GB', 450.00, 'Like New', 'https://imgs.search.brave.com/-3-wqbT1b1KEWxMTKldyy43NlZgwcrFax5PJxiziv_k/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pLmVi/YXlpbWcuY29tL2lt/YWdlcy9nL2hnUUFB/ZVN3Vk5WcC1qRWYv/cy1sNDAwLndlYnA', '64GB USB flash drive with high storage capacity.', 'Available'),
  (17, NULL, 'Rohit Kumar', 13, 'Badminton Racket', 900.00, 'Good', 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea', 'Lightweight badminton racket in good condition.', 'Available'),
  (18, NULL, 'Muskan Sharma', 10, 'Water Bottle', 200.00, 'Like New', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8', 'Reusable stainless steel water bottle.', 'Available'),
  (19, NULL, 'Aditya Singh', 7, 'Webcam', 1200.00, 'Good', 'https://imgs.search.brave.com/H8EBSva4c9uPdGR9tOurmogb8Qn5vVIKeHGQtRKA92E/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9jYW1v/LmNvbS9yZXMvcmVp/bmN1YmF0ZS9pL3By/b2R1Y3RzL2NhbW8v/Y29tcGF0aWJpbGl0/eS93ZWJjYW0ucG5n', 'HD webcam suitable for online classes and meetings.', 'Available'),
  (20, NULL, 'Sahil Verma', 13, 'Cycle', 3500.00, 'Good', 'https://images.unsplash.com/photo-1485965120184-e220f721d03e', 'Well maintained cycle suitable for daily college travel.', 'Available');

-- 11. Lost & Found Reports
INSERT INTO lost_found_reports (report_id, reporter_user_id, category_id, item_name, location, report_date, status, image_url, description) VALUES
  (1, 1, 14, 'Black Wallet', 'Library', '2026-09-05', 'Lost', 'https://images.unsplash.com/photo-1627123424574-724758594e93', 'Black leather wallet found near the reading area.'),
  (2, 4, 15, 'Blue Water Bottle', 'Cafeteria', '2026-09-06', 'Found', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8', 'Blue stainless-steel water bottle left on a cafeteria table.'),
  (3, 5, 16, 'Scientific Calculator', 'Block A - Room 204', '2026-09-06', 'Lost', 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620', 'Casio scientific calculator with a small scratch on the back.'),
  (4, 6, 17, 'College ID Card', 'Main Gate', '2026-09-07', 'Found', 'https://images.unsplash.com/photo-1586281380349-632531db7ed4', 'Student ID card found near the main entrance.'),
  (5, 1, 18, 'Wireless Earbuds', 'Computer Lab', '2026-09-07', 'Lost', 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1', 'White wireless earbuds in a small charging case.'),
  (6, 7, 19, 'Grey Hoodie', 'Sports Ground', '2026-09-08', 'Found', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7', 'Grey hoodie found near the basketball court.'),
  (7, 4, 16, 'Notebook', 'Block B - Classroom 105', '2026-09-08', 'Lost', 'https://images.unsplash.com/photo-1531346878377-a5be20888e57', 'Blue notebook containing handwritten DBMS notes.'),
  (8, 5, 18, 'Smart Watch', 'Alpha Zone - Playground', '2026-09-19', 'Lost', 'https://cdn.mos.cms.futurecdn.net/RX3ry3DhH76zaHmg2GGGR9.jpg', 'A green strapped Samsung smart watch.');

-- 12. Skills & Normalized Skill Exchange Posts
INSERT INTO skills (skill_id, name) VALUES
  (1, 'JavaScript'),
  (2, 'React'),
  (3, 'Node.js'),
  (4, 'Python'),
  (5, 'Java'),
  (6, 'AI'),
  (7, 'C++'),
  (8, 'C'),
  (9, 'Full Stack Development');

INSERT INTO skill_exchange_posts (post_id, user_id, person_name, email, linkedin_handle, level, level_rating, description, image_url) VALUES
  (1, NULL, 'Harnoor Singh', 'harnoor.singh@campus.edu', 'harnoor-singh', 'Intermediate', 4.5, 'Computer Science, 2nd year', 'https://wallpapers.com/images/hd/professional-profile-pictures-1080-x-1080-460wjhrkbwdcp1ig.jpg'),
  (2, NULL, 'Manan Bansal', 'manan.bansal@campus.edu', 'manan-bansal', 'Easy', 4.0, 'Computer Science, 1st year', 'https://tse4.mm.bing.net/th/id/OIP.JIgyNY33dTFe2PR110cP8QHaKd?r=0&w=1417&h=2000&rs=1&pid=ImgDetMain&o=7&rm=3'),
  (3, NULL, 'Vatsal Goyal', 'vatsal.goyal@campus.edu', 'vatsal-goyal', 'Difficult', 4.2, 'Computer Science, 4th year', 'https://tse3.mm.bing.net/th/id/OIP.hs03TRDnHF7U2YAj7iEsbAHaLH?r=0&rs=1&pid=ImgDetMain&o=7&rm=3'),
  (4, NULL, 'Sajanpreet Singh Birla', 'sajanpreet.birla@campus.edu', 'sajanpreet-birla', 'Easy', 4.1, 'Computer Science, 1st year', 'https://static.vecteezy.com/system/resources/thumbnails/036/092/706/small_2x/ai-generated-portrait-of-successful-and-happy-businesswoman-in-office-smiling-and-looking-at-camera-with-crossed-arms-photo.jpg'),
  (5, NULL, 'Aftab', 'aftab@campus.edu', 'aftab', 'Easy', 3.5, 'Computer Science, 1st year', 'https://static.vecteezy.com/system/resources/thumbnails/049/069/628/small_2x/smiling-muslim-man-with-beard-and-crossed-arms-pose-photo.jpg'),
  (6, NULL, 'Shaurya Sethi', 'shaurya@campus.edu', 'shaurya', 'Easy', 4.8, 'Computer Science, 4th year', 'https://img.freepik.com/premium-photo/young-professional-corporate-person_1146775-803.jpg'),
  (7, NULL, 'Shivansh', 'shivansh@campus.edu', 'shivansh', 'Easy', 5.0, 'Computer Science, 1st year', 'https://cdn.pixabay.com/photo/2015/08/05/10/42/andrew-ronalds-876138_1280.jpg'),
  (8, 1, 'Tejan', 'tejan.sharma@campus.edu', 'tejan', 'Easy', 5.0, 'Computer Science, 4th year', 'https://tse2.mm.bing.net/th/id/OIP.gzp3Wbpv3n9_8Ilr4i0TRwHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3');

INSERT INTO skill_exchange_post_skills (post_id, skill_id) VALUES
  (1, 1), (1, 2), (1, 3),
  (2, 4), (2, 2), (2, 5),
  (3, 6), (3, 2), (3, 5), (3, 7),
  (4, 4), (4, 2), (4, 5),
  (5, 2), (5, 5), (5, 4),
  (6, 9), (6, 2), (6, 3),
  (7, 2), (7, 5), (7, 4), (7, 8), (7, 7),
  (8, 2), (8, 5), (8, 4), (8, 9), (8, 3);
