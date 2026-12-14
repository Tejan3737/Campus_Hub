import express from "express";
import { getPool, isDbConfigured, testConnection } from "../config/db.js";

const router = express.Router();

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

async function resolveCategoryId(connection, domain, categoryName) {
  const cleanName = (categoryName || "General").trim();
  const [rows] = await connection.query(
    "SELECT category_id FROM categories WHERE domain = ? AND name = ? LIMIT 1",
    [domain, cleanName],
  );
  if (rows.length > 0) return rows[0].category_id;

  const [insertRes] = await connection.query(
    "INSERT INTO categories (domain, name) VALUES (?, ?)",
    [domain, cleanName],
  );
  return insertRes.insertId;
}

async function resolveUserIdByEmail(connection, email) {
  if (!email) return null;
  const [rows] = await connection.query(
    "SELECT user_id FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1",
    [email.trim()],
  );
  return rows.length > 0 ? rows[0].user_id : null;
}

router.get(
  "/health",
  asyncHandler(async (_req, res) => {
    if (!isDbConfigured()) {
      return res.status(503).json({
        ok: false,
        configured: false,
        message: "Aiven MySQL environment variables are not configured.",
      });
    }
    const info = await testConnection();
    res.json({ ok: true, configured: true, mysqlVersion: info.version });
  }),
);

// ----------------------------------------------------------------------------
// Auth (Login & Signup)
// ----------------------------------------------------------------------------
router.post(
  "/auth/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const db = getPool();
    const [rows] = await db.query(
      `SELECT u.user_id, u.first_name, u.last_name, u.username, u.email,
              u.password_hash, u.phone, u.avatar_initials, u.avatar_bg, u.status,
              r.role_code, r.role_label
         FROM users u
         JOIN roles r ON u.role_id = r.role_id
        WHERE LOWER(u.email) = LOWER(?)
        LIMIT 1`,
      [email.trim()],
    );

    const user = rows[0];
    if (!user || user.password_hash !== password) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const redirectMap = {
      admin: "/admin",
      club_lead: "/club",
      student: "/",
    };

    res.json({
      user: {
        id: user.user_id,
        firstName: user.first_name,
        lastName: user.last_name,
        name: `${user.first_name} ${user.last_name}`.trim(),
        username: user.username,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar_initials,
        avatarBg: user.avatar_bg,
        role: user.role_code === "club_lead" ? "club" : user.role_code,
        roleLabel: user.role_label,
        status: user.status,
      },
      redirectTo: redirectMap[user.role_code] || "/",
    });
  }),
);

router.post(
  "/auth/signup",
  asyncHandler(async (req, res) => {
    const { firstName, lastName, username, email, phone, password } = req.body;
    if (!firstName || !lastName || !username || !email || !password) {
      return res.status(400).json({ error: "All required fields must be filled." });
    }

    const db = getPool();
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      const [existing] = await connection.query(
        "SELECT user_id FROM users WHERE LOWER(email) = LOWER(?) OR LOWER(username) = LOWER(?) LIMIT 1",
        [email.trim(), username.trim()],
      );
      if (existing.length > 0) {
        await connection.rollback();
        return res.status(409).json({ error: "Email or username already exists." });
      }

      const [roleRows] = await connection.query(
        "SELECT role_id FROM roles WHERE role_code = 'student' LIMIT 1",
      );
      const roleId = roleRows[0]?.role_id || 1;
      const initials = `${firstName.trim()[0] || ""}${lastName.trim()[0] || ""}`.toUpperCase();

      const [insertUser] = await connection.query(
        `INSERT INTO users (role_id, first_name, last_name, username, email, password_hash, phone, avatar_initials, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Active')`,
        [
          roleId,
          firstName.trim(),
          lastName.trim(),
          username.trim(),
          email.trim(),
          password,
          phone?.trim() || null,
          initials || "CH",
        ],
      );

      await connection.query(
        `INSERT INTO student_profiles (user_id, headline, about)
         VALUES (?, 'Student • Campus Hub', 'Joined Campus Hub community.')`,
        [insertUser.insertId],
      );

      await connection.commit();
      res.status(201).json({
        message: "Account created successfully.",
        userId: insertUser.insertId,
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

// ----------------------------------------------------------------------------
// Events & Event Registrations
// ----------------------------------------------------------------------------
router.get(
  "/events",
  asyncHandler(async (_req, res) => {
    const db = getPool();
    const [rows] = await db.query(
      `SELECT e.event_id AS id, e.title, e.description, c.name AS category,
              DATE_FORMAT(e.event_date, '%Y-%m-%d') AS date,
              e.event_time AS time, e.location, e.organizer_name AS organizer,
              e.image_url AS image, e.max_participants AS maxParticipants,
              e.registered_participants AS registeredParticipants,
              e.lifecycle_status AS status, e.approval_status AS approvalStatus,
              e.club_id AS clubId
         FROM events e
         JOIN categories c ON e.category_id = c.category_id
        ORDER BY e.event_date ASC, e.event_id ASC`,
    );
    res.json(rows);
  }),
);

router.post(
  "/events",
  asyncHandler(async (req, res) => {
    const {
      title,
      description,
      category = "Technology",
      date,
      time,
      location,
      organizer = "Coding Club",
      image = "",
      maxParticipants = 100,
      clubId = 1,
      status = "Published",
    } = req.body;

    if (!title || !date || !time || !location) {
      return res
        .status(400)
        .json({ error: "Title, date, time, and location are required." });
    }

    const db = getPool();
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const categoryId = await resolveCategoryId(connection, "event", category);
      const [result] = await connection.query(
        `INSERT INTO events (club_id, organizer_name, category_id, title, description, event_date, event_time, location, image_url, max_participants, lifecycle_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          clubId || null,
          organizer.trim(),
          categoryId,
          title.trim(),
          description?.trim() || "",
          date,
          time.trim(),
          location.trim(),
          image?.trim() || null,
          Number(maxParticipants) || 100,
          status,
        ],
      );
      await connection.commit();
      res.status(201).json({
        id: result.insertId,
        title: title.trim(),
        description: description?.trim() || "",
        category,
        date,
        time: time.trim(),
        location: location.trim(),
        organizer: organizer.trim(),
        image: image?.trim() || "",
        maxParticipants: Number(maxParticipants) || 100,
        registeredParticipants: 0,
        status,
        approvalStatus: "Pending",
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

router.patch(
  "/events/:id/approve",
  asyncHandler(async (req, res) => {
    const { approvalStatus = "Approved" } = req.body;
    const db = getPool();
    await db.query("UPDATE events SET approval_status = ? WHERE event_id = ?", [
      approvalStatus,
      req.params.id,
    ]);
    res.json({ id: Number(req.params.id), approvalStatus });
  }),
);

router.delete(
  "/events/:id",
  asyncHandler(async (req, res) => {
    const db = getPool();
    await db.query("DELETE FROM events WHERE event_id = ?", [req.params.id]);
    res.json({ deleted: Number(req.params.id) });
  }),
);

router.get(
  "/registrations",
  asyncHandler(async (req, res) => {
    const { email } = req.query;
    const db = getPool();
    const params = [];
    let where = "WHERE r.status = 'Registered'";
    if (email) {
      where += " AND LOWER(r.attendee_email) = LOWER(?)";
      params.push(email.trim());
    }
    const [rows] = await db.query(
      `SELECT r.registration_id AS registrationId, r.event_id AS eventId,
              r.attendee_name AS name, r.attendee_email AS email,
              r.roll_no AS rollNo, r.note, r.registered_at AS registeredAt
         FROM event_registrations r
         ${where}
        ORDER BY r.registered_at DESC`,
      params,
    );
    res.json(rows);
  }),
);

router.post(
  "/events/:id/register",
  asyncHandler(async (req, res) => {
    const eventId = Number(req.params.id);
    const { name, email, rollNo = "", note = "" } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: "Name and email are required." });
    }

    const db = getPool();
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const userId = await resolveUserIdByEmail(connection, email);
      const [result] = await connection.query(
        `INSERT INTO event_registrations (event_id, user_id, attendee_name, attendee_email, roll_no, note, status)
         VALUES (?, ?, ?, ?, ?, ?, 'Registered')`,
        [
          eventId,
          userId,
          name.trim(),
          email.trim(),
          rollNo.trim() || null,
          note.trim() || null,
        ],
      );
      await connection.commit();
      res.status(201).json({
        registrationId: result.insertId,
        eventId,
        name: name.trim(),
        email: email.trim(),
        rollNo: rollNo.trim(),
        note: note.trim(),
        registeredAt: new Date().toISOString(),
      });
    } catch (error) {
      await connection.rollback();
      if (error.code === "ER_DUP_ENTRY") {
        return res
          .status(409)
          .json({ error: "You are already registered for this event." });
      }
      if (error.sqlState === "45000") {
        return res.status(400).json({ error: error.message });
      }
      throw error;
    } finally {
      connection.release();
    }
  }),
);

// ----------------------------------------------------------------------------
// Marketplace (Buy & Sell)
// ----------------------------------------------------------------------------
router.get(
  "/marketplace",
  asyncHandler(async (_req, res) => {
    const db = getPool();
    const [rows] = await db.query(
      `SELECT m.item_id AS id, m.title, c.name AS category,
              CAST(m.price AS UNSIGNED) AS price,
              m.item_condition AS \`condition\`,
              m.seller_name AS seller, m.image_url AS image,
              m.description, m.status
         FROM marketplace_items m
         JOIN categories c ON m.category_id = c.category_id
        WHERE m.status <> 'Removed'
        ORDER BY m.item_id DESC`,
    );
    res.json(rows);
  }),
);

router.post(
  "/marketplace",
  asyncHandler(async (req, res) => {
    const {
      title,
      price,
      category = "Books",
      condition = "Good",
      seller,
      sellerEmail = "",
      image = "",
      description = "",
    } = req.body;

    if (!title || !seller) {
      return res.status(400).json({ error: "Title and seller are required." });
    }

    const db = getPool();
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const categoryId = await resolveCategoryId(
        connection,
        "marketplace",
        category,
      );
      const sellerUserId = await resolveUserIdByEmail(connection, sellerEmail);
      const [result] = await connection.query(
        `INSERT INTO marketplace_items (seller_user_id, seller_name, category_id, title, price, item_condition, image_url, description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          sellerUserId,
          seller.trim(),
          categoryId,
          title.trim(),
          Number(price) || 0,
          condition.trim(),
          image?.trim() || null,
          description?.trim() || null,
        ],
      );
      await connection.commit();
      res.status(201).json({
        id: result.insertId,
        title: title.trim(),
        category,
        price: Number(price) || 0,
        condition: condition.trim(),
        seller: seller.trim(),
        image: image?.trim() || "",
        description: description?.trim() || "",
        status: "Available",
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

router.post(
  "/marketplace/:id/inquire",
  asyncHandler(async (req, res) => {
    const itemId = Number(req.params.id);
    const { buyerName = "Campus Student", buyerEmail = "", message = "" } =
      req.body;
    const db = getPool();
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const buyerUserId = await resolveUserIdByEmail(connection, buyerEmail);
      const [result] = await connection.query(
        `INSERT INTO marketplace_inquiries (item_id, buyer_user_id, buyer_name, buyer_email, message)
         VALUES (?, ?, ?, ?, ?)`,
        [
          itemId,
          buyerUserId,
          buyerName.trim(),
          buyerEmail?.trim() || null,
          message?.trim() || "Interested in purchasing this item.",
        ],
      );
      await connection.commit();
      res.status(201).json({ inquiryId: result.insertId, itemId });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

// ----------------------------------------------------------------------------
// Lost & Found
// ----------------------------------------------------------------------------
router.get(
  "/lost-and-found",
  asyncHandler(async (_req, res) => {
    const db = getPool();
    const [rows] = await db.query(
      `SELECT l.report_id AS id, l.item_name AS item, c.name AS category,
              l.location, DATE_FORMAT(l.report_date, '%Y-%m-%d') AS date,
              l.status, l.image_url AS image, l.description, l.resolved_at AS resolvedAt
         FROM lost_found_reports l
         JOIN categories c ON l.category_id = c.category_id
        ORDER BY l.report_id DESC`,
    );
    res.json(rows);
  }),
);

router.post(
  "/lost-and-found",
  asyncHandler(async (req, res) => {
    const {
      item,
      category = "Accessories",
      location,
      date,
      status = "Lost",
      description = "",
      image = "",
      reporterEmail = "",
    } = req.body;

    if (!item || !location) {
      return res.status(400).json({ error: "Item and location are required." });
    }

    const reportDate = date || new Date().toISOString().slice(0, 10);
    const db = getPool();
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const categoryId = await resolveCategoryId(
        connection,
        "lost_found",
        category,
      );
      const reporterId = await resolveUserIdByEmail(connection, reporterEmail);
      const [result] = await connection.query(
        `INSERT INTO lost_found_reports (reporter_user_id, category_id, item_name, location, report_date, status, image_url, description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          reporterId,
          categoryId,
          item.trim(),
          location.trim(),
          reportDate,
          status.trim(),
          image?.trim() || null,
          description?.trim() || null,
        ],
      );
      await connection.commit();
      res.status(201).json({
        id: result.insertId,
        item: item.trim(),
        category,
        location: location.trim(),
        date: reportDate,
        status: status.trim(),
        description: description?.trim() || "",
        image: image?.trim() || "",
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

router.patch(
  "/lost-and-found/:id/status",
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: "Status is required." });
    }
    const db = getPool();
    await db.query(
      "UPDATE lost_found_reports SET status = ? WHERE report_id = ?",
      [status, req.params.id],
    );
    res.json({ id: Number(req.params.id), status });
  }),
);

// ----------------------------------------------------------------------------
// Skill Exchange (Normalized 1NF/3NF via skill_exchange_post_skills + skills)
// ----------------------------------------------------------------------------
router.get(
  "/skill-exchange",
  asyncHandler(async (_req, res) => {
    const db = getPool();
    const [posts] = await db.query(
      `SELECT p.post_id AS id, p.person_name,
              COALESCE(CAST(p.level_rating AS CHAR), 'N/A') AS level_rating,
              p.level, p.image_url AS imageUrl, p.description,
              p.email, p.linkedin_handle AS linkedin
         FROM skill_exchange_posts p
        ORDER BY p.post_id DESC`,
    );

    const [skillRows] = await db.query(
      `SELECT ps.post_id, s.name
         FROM skill_exchange_post_skills ps
         JOIN skills s ON ps.skill_id = s.skill_id
        ORDER BY ps.post_id, s.skill_id`,
    );

    const skillsByPost = new Map();
    for (const row of skillRows) {
      if (!skillsByPost.has(row.post_id)) {
        skillsByPost.set(row.post_id, []);
      }
      skillsByPost.get(row.post_id).push(row.name);
    }

    res.json(
      posts.map((post) => ({
        ...post,
        skills: skillsByPost.get(post.id) || [],
      })),
    );
  }),
);

router.post(
  "/skill-exchange",
  asyncHandler(async (req, res) => {
    const {
      person_name,
      skills = [],
      level = "Easy",
      level_rating,
      description = "",
      email = "",
      linkedin = "",
      imageUrl = "",
    } = req.body;

    if (!person_name || !Array.isArray(skills) || skills.length === 0) {
      return res
        .status(400)
        .json({ error: "Person name and at least one skill are required." });
    }

    const numericRating =
      level_rating && level_rating !== "N/A" ? Number(level_rating) : null;

    const db = getPool();
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const userId = await resolveUserIdByEmail(connection, email);
      const [postResult] = await connection.query(
        `INSERT INTO skill_exchange_posts (user_id, person_name, email, linkedin_handle, level, level_rating, description, image_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          person_name.trim(),
          email?.trim() || null,
          linkedin?.trim() || null,
          level.trim(),
          numericRating,
          description?.trim() || null,
          imageUrl?.trim() || null,
        ],
      );
      const postId = postResult.insertId;

      for (const rawSkill of skills) {
        const skillName = rawSkill.trim();
        if (!skillName) continue;
        await connection.query("INSERT IGNORE INTO skills (name) VALUES (?)", [
          skillName,
        ]);
        const [skillRow] = await connection.query(
          "SELECT skill_id FROM skills WHERE name = ? LIMIT 1",
          [skillName],
        );
        if (skillRow[0]) {
          await connection.query(
            "INSERT IGNORE INTO skill_exchange_post_skills (post_id, skill_id) VALUES (?, ?)",
            [postId, skillRow[0].skill_id],
          );
        }
      }

      await connection.commit();
      res.status(201).json({
        id: postId,
        person_name: person_name.trim(),
        skills,
        level: level.trim(),
        level_rating: numericRating !== null ? String(numericRating) : "N/A",
        description: description?.trim() || "",
        email: email?.trim() || "",
        linkedin: linkedin?.trim() || "",
        imageUrl: imageUrl?.trim() || "",
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

router.post(
  "/skill-exchange/:id/connect",
  asyncHandler(async (req, res) => {
    const postId = Number(req.params.id);
    const { requesterEmail = "", message = "Interested in a skill exchange session." } =
      req.body;
    const db = getPool();
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const requesterId = await resolveUserIdByEmail(
        connection,
        requesterEmail,
      );
      const [result] = await connection.query(
        `INSERT INTO skill_exchange_requests (post_id, requester_user_id, requester_email, message)
         VALUES (?, ?, ?, ?)`,
        [postId, requesterId, requesterEmail?.trim() || null, message.trim()],
      );
      await connection.commit();
      res.status(201).json({ requestId: result.insertId, postId });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

// ----------------------------------------------------------------------------
// Clubs, Memberships & Admin Directory
// ----------------------------------------------------------------------------
router.get(
  "/clubs",
  asyncHandler(async (_req, res) => {
    const db = getPool();
    const [rows] = await db.query(
      `SELECT cl.club_id AS id, cl.name, c.name AS category,
              cl.member_count AS members, cl.lead_name AS lead,
              cl.tagline, cl.description, cl.contact_email AS email,
              cl.location, cl.status
         FROM clubs cl
         JOIN categories c ON cl.category_id = c.category_id
        ORDER BY cl.club_id ASC`,
    );
    res.json(rows);
  }),
);

router.patch(
  "/clubs/:id/approve",
  asyncHandler(async (req, res) => {
    const db = getPool();
    await db.query("UPDATE clubs SET status = 'Active' WHERE club_id = ?", [
      req.params.id,
    ]);
    res.json({ id: Number(req.params.id), status: "Active" });
  }),
);

router.get(
  "/clubs/:id/members",
  asyncHandler(async (req, res) => {
    const db = getPool();
    const [rows] = await db.query(
      `SELECT cm.membership_id AS id, cm.club_id AS clubId, cm.user_id AS userId,
              CONCAT(u.first_name, ' ', u.last_name) AS name,
              u.email, cm.club_role AS role, cm.status
         FROM club_memberships cm
         JOIN users u ON cm.user_id = u.user_id
        WHERE cm.club_id = ?
        ORDER BY cm.membership_id ASC`,
      [req.params.id],
    );
    res.json(rows);
  }),
);

router.patch(
  "/clubs/:clubId/members/:membershipId",
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    const db = getPool();
    await db.query(
      "UPDATE club_memberships SET status = ? WHERE membership_id = ? AND club_id = ?",
      [status, req.params.membershipId, req.params.clubId],
    );
    res.json({ id: Number(req.params.membershipId), status });
  }),
);

router.get(
  "/clubs/:id/profile",
  asyncHandler(async (req, res) => {
    const db = getPool();
    const [rows] = await db.query(
      `SELECT club_id AS id, name, tagline, description,
              contact_email AS email, location, member_count AS members
         FROM clubs WHERE club_id = ? LIMIT 1`,
      [req.params.id],
    );
    if (!rows[0]) return res.status(404).json({ error: "Club not found." });
    res.json(rows[0]);
  }),
);

router.put(
  "/clubs/:id/profile",
  asyncHandler(async (req, res) => {
    const { name, tagline, description, email, location } = req.body;
    const db = getPool();
    await db.query(
      `UPDATE clubs
          SET name = ?, tagline = ?, description = ?, contact_email = ?, location = ?
        WHERE club_id = ?`,
      [name, tagline, description, email, location, req.params.id],
    );
    res.json({ id: Number(req.params.id), name, tagline, description, email, location });
  }),
);

router.get(
  "/students",
  asyncHandler(async (_req, res) => {
    const db = getPool();
    const [rows] = await db.query(
      `SELECT u.user_id AS id, CONCAT(u.first_name, ' ', u.last_name) AS name,
              u.email, COALESCE(sp.program_name, 'B.Tech CSE') AS course,
              CONCAT('Year ', COALESCE(sp.study_year, 1)) AS year,
              u.status
         FROM users u
         JOIN roles r ON u.role_id = r.role_id
         LEFT JOIN student_profiles sp ON u.user_id = sp.user_id
        WHERE r.role_code = 'student'
        ORDER BY u.user_id ASC`,
    );
    res.json(rows);
  }),
);

router.patch(
  "/students/:id/status",
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    const db = getPool();
    await db.query("UPDATE users SET status = ? WHERE user_id = ?", [
      status,
      req.params.id,
    ]);
    res.json({ id: Number(req.params.id), status });
  }),
);

// ----------------------------------------------------------------------------
// User Profile & Admin Overview (Includes Trigger-Populated Audit Logs)
// ----------------------------------------------------------------------------
router.get(
  "/profile",
  asyncHandler(async (req, res) => {
    const email = req.query.email || "tejan.sharma@campus.edu";
    const db = getPool();
    const [rows] = await db.query(
      `SELECT u.user_id AS id, CONCAT(u.first_name, ' ', u.last_name) AS name,
              u.email, u.phone, u.avatar_initials AS avatar,
              sp.headline AS subtitle, sp.about, sp.location,
              sp.events_joined_count AS eventsJoined,
              sp.skills_shared_count AS skillsShared
         FROM users u
         LEFT JOIN student_profiles sp ON u.user_id = sp.user_id
        WHERE LOWER(u.email) = LOWER(?)
        LIMIT 1`,
      [email.trim()],
    );
    if (!rows[0]) return res.status(404).json({ error: "Profile not found." });
    res.json(rows[0]);
  }),
);

router.put(
  "/profile",
  asyncHandler(async (req, res) => {
    const { email, name, subtitle, about } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required." });

    const parts = (name || "").trim().split(/\s+/);
    const firstName = parts[0] || "Campus";
    const lastName = parts.slice(1).join(" ") || "Student";

    const db = getPool();
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const [rows] = await connection.query(
        "SELECT user_id FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1",
        [email.trim()],
      );
      if (!rows[0]) {
        await connection.rollback();
        return res.status(404).json({ error: "User not found." });
      }
      const userId = rows[0].user_id;
      await connection.query(
        "UPDATE users SET first_name = ?, last_name = ? WHERE user_id = ?",
        [firstName, lastName, userId],
      );
      await connection.query(
        `INSERT INTO student_profiles (user_id, headline, about)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE headline = VALUES(headline), about = VALUES(about)`,
        [userId, subtitle || "", about || ""],
      );
      await connection.commit();
      res.json({ id: userId, name, email, subtitle, about });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

router.get(
  "/admin/overview",
  asyncHandler(async (_req, res) => {
    const db = getPool();
    const [[counts]] = await db.query(
      `SELECT
        (SELECT COUNT(*) FROM users u JOIN roles r ON u.role_id = r.role_id WHERE r.role_code = 'student' AND u.status = 'Active') AS activeStudents,
        (SELECT COUNT(*) FROM events) AS totalEvents,
        (SELECT COUNT(*) FROM events WHERE approval_status = 'Pending') AS pendingEvents,
        (SELECT COUNT(*) FROM lost_found_reports WHERE status = 'Lost') AS openLostReports,
        (SELECT COUNT(*) FROM clubs WHERE status = 'Pending') AS pendingClubs`,
    );
    const [auditLogs] = await db.query(
      `SELECT audit_id AS id, table_name AS tableName, action, actor_info AS actor,
              details, created_at AS createdAt
         FROM audit_logs
        ORDER BY audit_id DESC
        LIMIT 8`,
    );
    res.json({ counts, auditLogs });
  }),
);

export default router;
