import express from "express";
import { Buffer } from "node:buffer";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { getPool, isDbConfigured, testConnection } from "../config/db.js";

const router = express.Router();
const configuredApiTokenSecret = process.env.API_TOKEN_SECRET;
const apiTokenSecret = configuredApiTokenSecret || randomBytes(32);

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

function getApiTokenSecret() {
  if (process.env.VERCEL && !configuredApiTokenSecret) {
    const error = new Error(
      "API_TOKEN_SECRET must be configured in the Vercel project environment.",
    );
    error.status = 503;
    throw error;
  }
  return apiTokenSecret;
}

async function resolveUserIdByEmail(connection, email) {
  if (!email) return null;
  const [rows] = await connection.query(
    "SELECT user_id FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1",
    [email.trim()],
  );
  return rows.length > 0 ? rows[0].user_id : null;
}

function createApiToken(userId) {
  const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7;
  const payload = `${userId}.${expiresAt}`;
  const signature = createHmac("sha256", getApiTokenSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${signature}`;
}

function getAuthenticatedUserId(req) {
  const authorization = req.get("authorization") || "";
  if (!authorization.startsWith("Bearer ")) return null;

  const tokenParts = authorization.slice(7).split(".");
  if (tokenParts.length !== 3) return null;
  const [userIdText, expiresAtText, signature] = tokenParts;
  if (!/^\d+$/.test(userIdText) || !/^\d+$/.test(expiresAtText)) return null;
  if (!/^[a-f\d]{64}$/i.test(signature)) return null;

  const payload = `${userIdText}.${expiresAtText}`;
  const expectedSignature = createHmac("sha256", getApiTokenSecret())
    .update(payload)
    .digest();
  const providedSignature = Buffer.from(signature, "hex");
  if (!timingSafeEqual(providedSignature, expectedSignature)) return null;
  if (Number(expiresAtText) <= Math.floor(Date.now() / 1000)) return null;

  const userId = Number(userIdText);
  return Number.isSafeInteger(userId) && userId > 0 ? userId : null;
}

async function getActiveAuthenticatedUser(req, db) {
  const userId = getAuthenticatedUserId(req);
  if (!userId) return null;

  const [rows] = await db.query(
    "SELECT user_id AS id, role FROM users WHERE user_id = ? AND status = 'Active' LIMIT 1",
    [userId],
  );
  return rows[0] || null;
}

function formatLoginResponse(user) {
  const redirectMap = {
    admin: "/admin",
    club_lead: "/club",
    student: "/dashboard",
    guest: "/dashboard",
  };

  return {
    token: createApiToken(user.user_id),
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
      roleLabel: {
        admin: "Administrator",
        club_lead: "Club Lead",
        student: "Student",
        guest: "Guest",
      }[user.role_code],
      status: user.status,
    },
    redirectTo: redirectMap[user.role_code] || "/dashboard",
  };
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
  "/auth/admin-login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const db = getPool();
    const [rows] = await db.query(
      `SELECT u.user_id, u.first_name, u.last_name, u.username, u.email,
              u.password_hash, u.phone, u.avatar_initials, u.avatar_bg, u.status,
              u.role AS role_code
         FROM users u
        WHERE LOWER(u.email) = LOWER(?) AND u.role = 'admin'
        LIMIT 1`,
      [email.trim()],
    );

    const user = rows[0];
    if (!user || user.password_hash !== password) {
      return res.status(401).json({ error: "Invalid administrator email or password." });
    }
    if (user.status !== "Active") {
      return res.status(403).json({ error: "This administrator account is not active." });
    }

    res.json(formatLoginResponse(user));
  }),
);

router.post(
  "/auth/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const db = getPool();
    const [rows] = await db.query(
      `SELECT u.user_id, u.first_name, u.last_name, u.username, u.email,
              u.password_hash, u.phone, u.avatar_initials, u.avatar_bg, u.status,
              u.role AS role_code
         FROM users u
        WHERE LOWER(u.email) = LOWER(?)
        LIMIT 1`,
      [email.trim()],
    );

    const user = rows[0];
    if (!user || user.password_hash !== password) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    if (user.status !== "Active") {
      return res.status(403).json({ error: "This account is not active. Contact a campus administrator." });
    }
    if (user.role_code === "admin") {
      return res.status(403).json({ error: "Administrators must sign in through the admin portal." });
    }

    res.json(formatLoginResponse(user));
  }),
);

router.post(
  "/auth/signup",
  asyncHandler(async (req, res) => {
    const {
      firstName,
      lastName,
      username,
      email,
      phone,
      department,
      password,
    } = req.body;
    const requiredFields = [
      firstName,
      lastName,
      username,
      email,
      phone,
      department,
      password,
    ];
    if (
      requiredFields.some(
        (value) => typeof value !== "string" || !value.trim(),
      )
    ) {
      return res.status(400).json({ error: "All required fields must be filled." });
    }
    if (department.trim().length > 120 || phone.trim().length > 32) {
      return res.status(400).json({ error: "Department or phone number is too long." });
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

      const initials = `${firstName.trim()[0] || ""}${lastName.trim()[0] || ""}`.toUpperCase();

      const [insertUser] = await connection.query(
        `INSERT INTO users (role, first_name, last_name, username, email, password_hash, phone, department, avatar_initials, status)
         VALUES ('student', ?, ?, ?, ?, ?, ?, ?, ?, 'Active')`,
        [
          firstName.trim(),
          lastName.trim(),
          username.trim(),
          email.trim(),
          password,
          phone.trim(),
          department.trim(),
          initials || "CH",
        ],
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
  asyncHandler(async (req, res) => {
    const db = getPool();
    const user = await getActiveAuthenticatedUser(req, db);
    let visibility = "WHERE e.approval_status = 'Approved'";
    let params = [];
    if (user?.role === "admin") {
      visibility = "";
    } else if (user?.role === "club_lead") {
      visibility =
        "WHERE e.club_id IN (SELECT club_id FROM clubs WHERE lead_user_id = ?)";
      params = [user.id];
    }

    const [rows] = await db.query(
      `SELECT e.event_id AS id, e.title, e.description, e.category,
              DATE_FORMAT(e.event_date, '%Y-%m-%d') AS date,
              e.event_time AS time, e.location, e.organizer_name AS organizer,
              e.image_url AS image, e.max_participants AS maxParticipants,
              e.registered_participants AS registeredParticipants,
              e.lifecycle_status AS status, e.approval_status AS approvalStatus,
              e.club_id AS clubId, c.name AS clubName
         FROM events e
         LEFT JOIN clubs c ON c.club_id = e.club_id
         ${visibility}
        ORDER BY e.event_date ASC, e.event_id ASC`,
      params,
    );
    res.json(rows);
  }),
);

router.post(
  "/events",
  asyncHandler(async (req, res) => {
    const db = getPool();
    const user = await getActiveAuthenticatedUser(req, db);
    if (!user) {
      return res.status(401).json({ error: "Sign in again to post an event." });
    }
    if (user.role !== "club_lead") {
      return res.status(403).json({ error: "Only club leads can post events." });
    }

    const {
      title,
      description,
      category = "General",
      date,
      time,
      location,
      organizer,
      image = "",
      maxParticipants = 100,
      clubId: requestedClubId,
    } = req.body;

    if (!title || !organizer || !date || !time || !location) {
      return res
        .status(400)
        .json({ error: "Title, organizer, date, time, and location are required." });
    }

    const [clubs] = await db.query(
      "SELECT club_id AS id, name FROM clubs WHERE lead_user_id = ? ORDER BY club_id",
      [user.id],
    );
    if (clubs.length === 0) {
      return res.status(403).json({ error: "Your account is not linked to a club." });
    }

    let club;
    if (requestedClubId === undefined || requestedClubId === null || requestedClubId === "") {
      if (clubs.length !== 1) {
        return res.status(400).json({ error: "Select which club is posting this event." });
      }
      club = clubs[0];
    } else {
      const selectedClubId = Number(requestedClubId);
      if (!Number.isInteger(selectedClubId) || selectedClubId <= 0) {
        return res.status(400).json({ error: "Invalid club ID." });
      }
      club = clubs.find((item) => Number(item.id) === selectedClubId);
      if (!club) {
        return res.status(403).json({ error: "You can only post for your own clubs." });
      }
    }

    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const [result] = await connection.query(
        `INSERT INTO events (club_id, created_by, organizer_name, category, title, description, event_date, event_time, location, image_url, max_participants, approval_status, lifecycle_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 'Upcoming')`,
        [
          club.id,
          user.id,
          organizer.trim(),
          category.trim(),
          title.trim(),
          description?.trim() || "",
          date,
          time.trim(),
          location.trim(),
          image?.trim() || null,
          Number(maxParticipants) || 100,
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
        status: "Upcoming",
        approvalStatus: "Pending",
        clubId: club.id,
        clubName: club.name,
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
    const db = getPool();
    const user = await getActiveAuthenticatedUser(req, db);
    if (!user) {
      return res.status(401).json({ error: "Sign in again to review events." });
    }
    if (user.role !== "admin") {
      return res.status(403).json({ error: "Only administrators can review events." });
    }

    const eventId = Number(req.params.id);
    const { approvalStatus } = req.body;
    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({ error: "Invalid event ID." });
    }
    if (approvalStatus !== "Approved" && approvalStatus !== "Rejected") {
      return res.status(400).json({ error: "Status must be Approved or Rejected." });
    }

    const [result] = await db.query(
      "UPDATE events SET approval_status = ? WHERE event_id = ?",
      [approvalStatus, eventId],
    );
    if (result.affectedRows === 0) {
      const [events] = await db.query(
        "SELECT event_id FROM events WHERE event_id = ?",
        [eventId],
      );
      if (events.length === 0) {
        return res.status(404).json({ error: "Event not found." });
      }
    }
    return res.json({ id: eventId, approvalStatus });
  }),
);

router.get(
  "/club/my-clubs",
  asyncHandler(async (req, res) => {
    const db = getPool();
    const user = await getActiveAuthenticatedUser(req, db);
    if (!user) {
      return res.status(401).json({ error: "Sign in again to view your clubs." });
    }
    if (user.role !== "club_lead") {
      return res.status(403).json({ error: "Only club leads can view this list." });
    }

    const [rows] = await db.query(
      "SELECT club_id AS id, name FROM clubs WHERE lead_user_id = ? ORDER BY name",
      [user.id],
    );
    res.json(rows);
  }),
);

router.delete(
  "/events/:id",
  asyncHandler(async (req, res) => {
    const db = getPool();
    const user = await getActiveAuthenticatedUser(req, db);
    if (!user) {
      return res.status(401).json({ error: "Sign in again to remove an event." });
    }
    if (user.role !== "admin" && user.role !== "club_lead") {
      return res.status(403).json({ error: "You cannot remove this event." });
    }

    const eventId = Number(req.params.id);
    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({ error: "Invalid event ID." });
    }

    const [events] = await db.query(
      "SELECT club_id FROM events WHERE event_id = ?",
      [eventId],
    );
    if (events.length === 0) {
      return res.status(404).json({ error: "Event not found." });
    }
    if (user.role === "club_lead") {
      const [clubs] = await db.query(
        "SELECT club_id FROM clubs WHERE club_id = ? AND lead_user_id = ?",
        [events[0].club_id, user.id],
      );
      if (clubs.length === 0) {
        return res.status(403).json({ error: "You can only remove your own club events." });
      }
    }

    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      await connection.query(
        "DELETE FROM event_registrations WHERE event_id = ?",
        [eventId],
      );
      await connection.query("DELETE FROM events WHERE event_id = ?", [
        eventId,
      ]);
      await connection.commit();
      res.json({ deleted: eventId });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

router.get(
  "/registrations",
  asyncHandler(async (req, res) => {
    const { email } = req.query;
    const db = getPool();
    const params = [];
    let where = "WHERE r.status = 'Registered' AND e.approval_status = 'Approved'";
    if (email) {
      where += " AND LOWER(r.attendee_email) = LOWER(?)";
      params.push(email.trim());
    }
    const [rows] = await db.query(
      `SELECT r.registration_id AS registrationId, r.event_id AS eventId,
              r.attendee_name AS name, r.attendee_email AS email,
              r.roll_no AS rollNo, r.note, r.registered_at AS registeredAt
         FROM event_registrations r
         JOIN events e ON e.event_id = r.event_id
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
    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({ error: "A valid event ID is required." });
    }
    if (typeof name !== "string" || !name.trim() || typeof email !== "string" || !email.trim()) {
      return res.status(400).json({ error: "Name and email are required." });
    }

    const db = getPool();
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const [events] = await connection.query(
        "SELECT approval_status FROM events WHERE event_id = ? FOR UPDATE",
        [eventId],
      );
      if (events.length === 0) {
        await connection.rollback();
        return res.status(404).json({ error: "Event not found." });
      }
      if (events[0].approval_status !== "Approved") {
        await connection.rollback();
        return res.status(400).json({ error: "This event is not approved for registration." });
      }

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
  asyncHandler(async (req, res) => {
    const db = getPool();
    const user = await getActiveAuthenticatedUser(req, db);
    const [rows] = await db.query(
      `SELECT m.item_id AS id, m.title, m.category,
              CAST(m.price AS UNSIGNED) AS price,
              m.item_condition AS \`condition\`,
              m.seller_name AS seller, m.image_url AS image,
              m.description, m.status,
              CASE WHEN m.seller_user_id = ? THEN 1 ELSE 0 END AS isOwner
         FROM marketplace_items m
        WHERE m.status <> 'Removed'
        ORDER BY m.item_id DESC`,
      [user?.id || 0],
    );
    res.json(rows.map((row) => ({ ...row, isOwner: Boolean(row.isOwner) })));
  }),
);

router.post(
  "/marketplace",
  asyncHandler(async (req, res) => {
    const db = getPool();
    const user = await getActiveAuthenticatedUser(req, db);
    if (!user) {
      return res.status(401).json({ error: "Sign in again to publish a listing." });
    }

    const {
      title,
      price,
      category = "Books",
      condition = "Good",
      image = "",
      description = "",
    } = req.body;

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ error: "A listing title is required." });
    }
    if (price === "" || price === null || price === undefined || !Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({ error: "Enter a valid non-negative price." });
    }
    if (typeof category !== "string" || typeof condition !== "string") {
      return res.status(400).json({ error: "Choose a valid category and condition." });
    }
    if (!["New", "Like New", "Good", "Fair"].includes(condition.trim())) {
      return res.status(400).json({ error: "Choose a valid item condition." });
    }

    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const [users] = await connection.query(
        `SELECT user_id, first_name, last_name
           FROM users
          WHERE user_id = ? AND status = 'Active'
          LIMIT 1`,
        [user.id],
      );
      const seller = users[0];
      if (!seller) {
        await connection.rollback();
        return res.status(401).json({ error: "Your active account was not found." });
      }

      const sellerName = `${seller.first_name} ${seller.last_name}`.trim() || "Campus member";
      const normalizedCategory = category.trim() || "Books";
      const numericPrice = Number(price);
      const imageUrl = typeof image === "string" ? image.trim() : "";
      const descriptionText = typeof description === "string" ? description.trim() : "";
      const [result] = await connection.query(
        `INSERT INTO marketplace_items (seller_user_id, seller_name, category, title, price, item_condition, image_url, description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          seller.user_id,
          sellerName,
          normalizedCategory,
          title.trim(),
          numericPrice,
          condition.trim(),
          imageUrl || null,
          descriptionText || null,
        ],
      );
      await connection.commit();
      res.status(201).json({
        id: result.insertId,
        title: title.trim(),
        category: normalizedCategory,
        price: numericPrice,
        condition: condition.trim(),
        seller: sellerName,
        image: imageUrl,
        description: descriptionText,
        status: "Available",
        isOwner: true,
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
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return res.status(400).json({ error: "A valid marketplace listing is required." });
    }

    const db = getPool();
    const user = await getActiveAuthenticatedUser(req, db);
    if (!user) {
      return res.status(401).json({ error: "Sign in again to contact the seller." });
    }

    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const [buyers] = await connection.query(
        `SELECT user_id, first_name, last_name, email
           FROM users
          WHERE user_id = ? AND status = 'Active'
          LIMIT 1`,
        [user.id],
      );
      const buyer = buyers[0];
      if (!buyer) {
        await connection.rollback();
        return res.status(401).json({ error: "Your active account was not found." });
      }

      const [items] = await connection.query(
        `SELECT seller_user_id, status
           FROM marketplace_items
          WHERE item_id = ?
          LIMIT 1
          FOR UPDATE`,
        [itemId],
      );
      const item = items[0];
      if (!item || item.status === "Removed") {
        await connection.rollback();
        return res.status(404).json({ error: "This marketplace listing is unavailable." });
      }
      if (Number(item.seller_user_id) === Number(buyer.user_id)) {
        await connection.rollback();
        return res.status(400).json({ error: "You cannot contact yourself about your own listing." });
      }

      const message = typeof req.body.message === "string" ? req.body.message.trim() : "";
      const buyerName = `${buyer.first_name} ${buyer.last_name}`.trim() || "Campus member";
      const [result] = await connection.query(
        `INSERT INTO marketplace_inquiries (item_id, buyer_user_id, buyer_name, buyer_email, message)
         VALUES (?, ?, ?, ?, ?)`,
        [
          itemId,
          buyer.user_id,
          buyerName.trim(),
          buyer.email,
          message || "Interested in purchasing this item.",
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

router.delete(
  "/marketplace/:id",
  asyncHandler(async (req, res) => {
    const itemId = Number(req.params.id);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return res.status(400).json({ error: "A valid marketplace listing is required." });
    }

    const db = getPool();
    const user = await getActiveAuthenticatedUser(req, db);
    if (!user) {
      return res.status(401).json({ error: "Sign in again to remove a listing." });
    }

    const [result] = await db.query(
      `UPDATE marketplace_items
          SET status = 'Removed'
        WHERE item_id = ? AND seller_user_id = ? AND status <> 'Removed'`,
      [itemId, user.id],
    );
    if (result.affectedRows > 0) {
      return res.json({ id: itemId, status: "Removed" });
    }

    const [items] = await db.query(
      "SELECT seller_user_id, status FROM marketplace_items WHERE item_id = ? LIMIT 1",
      [itemId],
    );
    const item = items[0];
    if (!item) {
      return res.status(404).json({ error: "Marketplace listing not found." });
    }
    if (Number(item.seller_user_id) !== Number(user.id)) {
      return res.status(403).json({ error: "You can only remove your own listing." });
    }
    return res.json({ id: itemId, status: "Removed" });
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
      `SELECT l.report_id AS id, l.item_name AS item, l.category,
              l.location, DATE_FORMAT(l.report_date, '%Y-%m-%d') AS date,
              l.status, l.image_url AS image, l.description, l.resolved_at AS resolvedAt
         FROM lost_found_reports l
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
      const reporterId = await resolveUserIdByEmail(connection, reporterEmail);
      const [result] = await connection.query(
        `INSERT INTO lost_found_reports (reporter_user_id, category, item_name, location, report_date, status, image_url, description)
         VALUES (?, ?, ?, ?, ?, 'Lost', ?, ?)`,
        [
          reporterId,
          category.trim(),
          item.trim(),
          location.trim(),
          reportDate,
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
        status: "Lost",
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
    const reportId = Number(req.params.id);
    const { status } = req.body;
    if (!Number.isInteger(reportId) || reportId <= 0) {
      return res.status(400).json({ error: "Invalid report ID." });
    }
    if (status !== "Lost" && status !== "Found") {
      return res.status(400).json({ error: "Status must be Lost or Found." });
    }
    const db = getPool();
    const [result] = await db.query(
      "UPDATE lost_found_reports SET status = ? WHERE report_id = ?",
      [status, reportId],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Lost-and-found report not found." });
    }
    return res.json({ id: reportId, status });
  }),
);

router.delete(
  "/lost-and-found/:id",
  asyncHandler(async (req, res) => {
    const reportId = Number(req.params.id);
    if (!Number.isInteger(reportId) || reportId <= 0) {
      return res.status(400).json({ error: "Invalid report ID." });
    }

    const db = getPool();
    const [result] = await db.query(
      "DELETE FROM lost_found_reports WHERE report_id = ?",
      [reportId],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Lost-and-found report not found." });
    }
    return res.json({ id: reportId });
  }),
);

// ----------------------------------------------------------------------------
// Skill Exchange
// ----------------------------------------------------------------------------
router.get(
  "/skill-exchange",
  asyncHandler(async (req, res) => {
    const db = getPool();
    const user = await getActiveAuthenticatedUser(req, db);
    const [posts] = await db.query(
      `SELECT p.post_id AS id,
              COALESCE(CONCAT(u.first_name, ' ', u.last_name), p.person_name) AS person_name,
              p.skills, p.image_url AS imageUrl, p.description,
              CASE WHEN p.user_id = ? THEN 1 ELSE 0 END AS isOwner
         FROM skill_exchange_posts p
         LEFT JOIN users u ON p.user_id = u.user_id
        ORDER BY p.post_id DESC`,
      [user?.id || 0],
    );

    res.json(
      posts.map((post) => ({
        ...post,
        skills: typeof post.skills === "string" ? JSON.parse(post.skills) : post.skills,
        isOwner: Boolean(post.isOwner),
      })),
    );
  }),
);

router.delete(
  "/skill-exchange/:id",
  asyncHandler(async (req, res) => {
    const postId = Number(req.params.id);
    if (!Number.isInteger(postId) || postId <= 0) {
      return res.status(400).json({ error: "A valid skill post is required." });
    }

    const db = getPool();
    const user = await getActiveAuthenticatedUser(req, db);
    if (!user) {
      return res.status(401).json({ error: "Sign in again to remove a skill post." });
    }

    const [result] = await db.query(
      "DELETE FROM skill_exchange_posts WHERE post_id = ? AND user_id = ?",
      [postId, user.id],
    );
    if (result.affectedRows > 0) {
      return res.json({ id: postId });
    }

    const [posts] = await db.query(
      "SELECT user_id FROM skill_exchange_posts WHERE post_id = ? LIMIT 1",
      [postId],
    );
    if (posts.length === 0) {
      return res.status(404).json({ error: "Skill post not found." });
    }
    return res.status(403).json({ error: "You can only remove your own skill post." });
  }),
);

router.post(
  "/skill-exchange",
  asyncHandler(async (req, res) => {
    const userId = getAuthenticatedUserId(req);
    if (!userId) {
      return res.status(401).json({ error: "Sign in again to publish a skill post." });
    }

    const {
      skills = [],
      description = "",
      imageUrl = "",
    } = req.body;

    if (!Array.isArray(skills)) {
      return res
        .status(400)
        .json({ error: "Add at least one skill to your post." });
    }
    const skillNames = skills
      .filter((skill) => typeof skill === "string")
      .map((skill) => skill.trim())
      .filter(Boolean);
    if (skillNames.length === 0) {
      return res
        .status(400)
        .json({ error: "Add at least one skill to your post." });
    }

    const descriptionText =
      typeof description === "string" ? description.trim() : "";
    const image = typeof imageUrl === "string" ? imageUrl.trim() : "";
    if (descriptionText.length > 255 || image.length > 600) {
      return res.status(400).json({ error: "Skill post details are too long." });
    }

    const db = getPool();
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const [users] = await connection.query(
        `SELECT user_id, first_name, last_name, linkedin_handle
           FROM users
          WHERE user_id = ? AND status = 'Active'
          LIMIT 1`,
        [userId],
      );
      const user = users[0];
      if (!user) {
        await connection.rollback();
        return res.status(404).json({ error: "Your active account was not found." });
      }

      const personName = `${user.first_name} ${user.last_name}`.trim();
      const [postResult] = await connection.query(
        `INSERT INTO skill_exchange_posts
           (user_id, person_name, skills, description, image_url)
         VALUES (?, ?, ?, ?, ?)`,
        [
          user.user_id,
          personName,
          JSON.stringify(skillNames),
          descriptionText || null,
          image || null,
        ],
      );
      const postId = postResult.insertId;

      await connection.commit();
      return res.status(201).json({
        id: postId,
        person_name: personName,
        skills: skillNames,
        description: descriptionText,
        linkedin: user.linkedin_handle || "",
        imageUrl: image,
        isOwner: true,
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
);

router.get(
  "/skill-exchange/notifications",
  asyncHandler(async (req, res) => {
    const userId = getAuthenticatedUserId(req);
    if (!userId) {
      return res.status(401).json({ error: "Sign in again to view notifications." });
    }

    const db = getPool();
    const [rows] = await db.query(
      `SELECT r.request_id AS id, r.post_id AS postId, r.status, r.message,
              DATE_FORMAT(r.created_at, '%Y-%m-%d %H:%i:%s') AS createdAt,
              COALESCE(CONCAT(requester.first_name, ' ', requester.last_name), 'Campus member') AS requesterName,
              COALESCE(requester.email, r.requester_email) AS requesterEmail,
              requester.phone AS requesterPhone, p.skills AS postSkills
         FROM skill_exchange_requests r
         JOIN skill_exchange_posts p ON r.post_id = p.post_id
         JOIN users recipient ON p.user_id = recipient.user_id
         LEFT JOIN users requester ON r.requester_user_id = requester.user_id
        WHERE recipient.user_id = ? AND recipient.status = 'Active'
          AND r.status = 'Sent'
        ORDER BY r.created_at DESC
        LIMIT 50`,
      [userId],
    );
    res.json(
      rows.map((row) => ({
        ...row,
        postSkills:
          typeof row.postSkills === "string"
            ? JSON.parse(row.postSkills)
            : row.postSkills,
      })),
    );
  }),
);

router.post(
  "/skill-exchange/:id/connect",
  asyncHandler(async (req, res) => {
    const postId = Number(req.params.id);
    const requesterId = getAuthenticatedUserId(req);
    if (!Number.isInteger(postId) || postId <= 0) {
      return res.status(400).json({ error: "A valid skill post is required." });
    }
    if (!requesterId) {
      return res.status(401).json({ error: "Sign in again to connect." });
    }

    const db = getPool();
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const [requesters] = await connection.query(
        `SELECT user_id, email
           FROM users
          WHERE user_id = ? AND status = 'Active'
          LIMIT 1`,
        [requesterId],
      );
      const requester = requesters[0];
      if (!requester) {
        await connection.rollback();
        return res.status(404).json({ error: "Your active account was not found." });
      }

      const [posts] = await connection.query(
        `SELECT p.post_id, p.user_id, u.first_name, u.last_name, u.email,
                u.phone, u.status, u.linkedin_handle
           FROM skill_exchange_posts p
           JOIN users u ON p.user_id = u.user_id
          WHERE p.post_id = ?
          LIMIT 1
          FOR UPDATE`,
        [postId],
      );
      const postOwner = posts[0];
      if (!postOwner || postOwner.status !== "Active") {
        await connection.rollback();
        return res.status(404).json({ error: "This skill exchange post is unavailable." });
      }
      if (postOwner.user_id === requester.user_id) {
        await connection.rollback();
        return res.status(400).json({ error: "You cannot connect to your own post." });
      }

      const [existingRequests] = await connection.query(
        `SELECT request_id
           FROM skill_exchange_requests
          WHERE post_id = ? AND requester_user_id = ? AND status = 'Sent'
          LIMIT 1`,
        [postId, requester.user_id],
      );
      if (existingRequests.length > 0) {
        await connection.rollback();
        return res.status(409).json({ error: "You already sent a request for this post." });
      }

      const [result] = await connection.query(
        `INSERT INTO skill_exchange_requests (post_id, requester_user_id, requester_email, message)
         VALUES (?, ?, ?, ?)`,
        [
          postId,
          requester.user_id,
          requester.email,
          "Interested in a skill exchange session.",
        ],
      );
      await connection.commit();
      return res.status(201).json({
        requestId: result.insertId,
        postId,
        contact: {
          name: `${postOwner.first_name} ${postOwner.last_name}`.trim(),
          email: postOwner.email,
          phone: postOwner.phone,
          linkedin: postOwner.linkedin_handle || "",
        },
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
// Clubs, Memberships & Admin Directory
// ----------------------------------------------------------------------------
router.get(
  "/clubs",
  asyncHandler(async (_req, res) => {
    const db = getPool();
    const [rows] = await db.query(
      `SELECT cl.club_id AS id, cl.name, cl.category,
              cl.member_count AS members, cl.lead_name AS \`lead\`,
              cl.tagline, cl.description, cl.contact_email AS email,
              cl.location, cl.status
         FROM clubs cl
        ORDER BY cl.club_id ASC`,
    );
    res.json(rows);
  }),
);

router.get(
  "/clubs/leads",
  asyncHandler(async (_req, res) => {
    const db = getPool();
    const [rows] = await db.query(
      `SELECT user_id AS id, CONCAT(first_name, ' ', last_name) AS name, email
         FROM users
        WHERE role = 'club_lead' AND status = 'Active'
        ORDER BY first_name ASC, last_name ASC`,
    );
    res.json(rows);
  }),
);

router.post(
  "/clubs",
  asyncHandler(async (req, res) => {
    const {
      name,
      category = "General",
      leadUserId,
      tagline = "",
      description = "",
      email = "",
      location = "",
    } = req.body;

    const clubName = typeof name === "string" ? name.trim() : "";
    const clubCategory =
      typeof category === "string" ? category.trim() : "";
    const leadId = Number(leadUserId);
    if (!clubName || !clubCategory || !Number.isInteger(leadId) || leadId <= 0) {
      return res.status(400).json({
        error: "Club name, category, and an active club lead are required.",
      });
    }

    const db = getPool();
    const [leadRows] = await db.query(
      `SELECT user_id, CONCAT(first_name, ' ', last_name) AS name, email
         FROM users
        WHERE user_id = ? AND role = 'club_lead' AND status = 'Active'
        LIMIT 1`,
      [leadId],
    );
    const lead = leadRows[0];
    if (!lead) {
      return res.status(400).json({
        error: "Choose an active, registered club lead.",
      });
    }

    const taglineText = typeof tagline === "string" ? tagline.trim() : "";
    const descriptionText =
      typeof description === "string" ? description.trim() : "";
    const contactEmail =
      typeof email === "string" && email.trim()
        ? email.trim()
        : lead.email;
    const clubLocation = typeof location === "string" ? location.trim() : "";

    if (
      clubName.length > 120 ||
      clubCategory.length > 64 ||
      taglineText.length > 200 ||
      contactEmail.length > 160 ||
      clubLocation.length > 160
    ) {
      return res.status(400).json({
        error: "One or more club fields exceed the allowed length.",
      });
    }

    try {
      const [result] = await db.query(
        `INSERT INTO clubs
           (name, category, lead_user_id, lead_name, tagline, description,
            contact_email, location, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Active')`,
        [
          clubName,
          clubCategory,
          lead.user_id,
          lead.name,
          taglineText || null,
          descriptionText || null,
          contactEmail,
          clubLocation || null,
        ],
      );
      return res.status(201).json({
        id: result.insertId,
        name: clubName,
        category: clubCategory,
        members: 0,
        lead: lead.name,
        tagline: taglineText,
        description: descriptionText,
        email: contactEmail,
        location: clubLocation,
        status: "Active",
      });
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        return res
          .status(409)
          .json({ error: "A club with that name already exists." });
      }
      throw error;
    }
  }),
);

router.delete(
  "/clubs/:id",
  asyncHandler(async (req, res) => {
    const clubId = Number(req.params.id);
    if (!Number.isInteger(clubId) || clubId <= 0) {
      return res.status(400).json({ error: "Invalid club ID." });
    }

    const db = getPool();
    const [result] = await db.query("DELETE FROM clubs WHERE club_id = ?", [
      clubId,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Club not found." });
    }
    return res.json({ id: clubId });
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
            u.email, COALESCE(u.program_name, '') AS course,
            CASE WHEN u.study_year IS NULL THEN '' ELSE CONCAT('Year ', u.study_year) END AS year,
              u.status
         FROM users u
        WHERE u.role = 'student'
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
// User Profile & Admin Overview
// ----------------------------------------------------------------------------
router.get(
  "/profile",
  asyncHandler(async (req, res) => {
    const email = req.query.email;
    if (!email) return res.status(400).json({ error: "Email is required." });
    const db = getPool();
    const [rows] = await db.query(
      `SELECT u.user_id AS id, CONCAT(u.first_name, ' ', u.last_name) AS name,
              u.email, u.phone, u.avatar_initials AS avatar,
              u.headline AS subtitle, u.about, u.location,
              u.events_joined_count AS eventsJoined,
              u.skills_shared_count AS skillsShared
         FROM users u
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
        "UPDATE users SET headline = ?, about = ? WHERE user_id = ?",
        [subtitle || "", about || "", userId],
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
        (SELECT COUNT(*) FROM users WHERE role = 'student' AND status = 'Active') AS activeStudents,
        (SELECT COUNT(*) FROM events) AS totalEvents,
        (SELECT COUNT(*) FROM events WHERE approval_status = 'Pending') AS pendingEvents,
        (SELECT COUNT(*) FROM lost_found_reports WHERE status = 'Lost') AS openLostReports,
        (SELECT COUNT(*) FROM clubs WHERE status = 'Pending') AS pendingClubs`,
    );
    res.json({ counts });
  }),
);

export default router;
