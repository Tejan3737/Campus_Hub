const API_BASE = "/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(payload.error || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }
  return payload;
}

export const api = {
  health: () => request("/health"),

  // Auth
  login: (email, password) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  signup: (details) =>
    request("/auth/signup", {
      method: "POST",
      body: JSON.stringify(details),
    }),

  // Events & Registrations
  getEvents: () => request("/events"),
  createEvent: (event) =>
    request("/events", {
      method: "POST",
      body: JSON.stringify(event),
    }),
  approveEvent: (eventId, approvalStatus) =>
    request(`/events/${eventId}/approve`, {
      method: "PATCH",
      body: JSON.stringify({ approvalStatus }),
    }),
  deleteEvent: (eventId) =>
    request(`/events/${eventId}`, {
      method: "DELETE",
    }),
  getRegistrations: (email) =>
    request(`/registrations${email ? `?email=${encodeURIComponent(email)}` : ""}`),
  registerForEvent: (eventId, fields) =>
    request(`/events/${eventId}/register`, {
      method: "POST",
      body: JSON.stringify(fields),
    }),

  // Marketplace (Buy & Sell)
  getMarketplaceItems: () => request("/marketplace"),
  createMarketplaceItem: (item) =>
    request("/marketplace", {
      method: "POST",
      body: JSON.stringify(item),
    }),
  inquireMarketplaceItem: (itemId, payload) =>
    request(`/marketplace/${itemId}/inquire`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Lost & Found
  getLostFoundReports: () => request("/lost-and-found"),
  createLostFoundReport: (report) =>
    request("/lost-and-found", {
      method: "POST",
      body: JSON.stringify(report),
    }),
  updateLostFoundStatus: (reportId, status) =>
    request(`/lost-and-found/${reportId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  // Skill Exchange
  getSkillPosts: () => request("/skill-exchange"),
  createSkillPost: (post) =>
    request("/skill-exchange", {
      method: "POST",
      body: JSON.stringify(post),
    }),
  connectSkillPost: (postId, payload) =>
    request(`/skill-exchange/${postId}/connect`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Clubs & Students & Admin
  getClubs: () => request("/clubs"),
  approveClub: (clubId) =>
    request(`/clubs/${clubId}/approve`, { method: "PATCH" }),
  getClubMembers: (clubId) => request(`/clubs/${clubId}/members`),
  updateClubMemberStatus: (clubId, membershipId, status) =>
    request(`/clubs/${clubId}/members/${membershipId}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  getClubProfile: (clubId) => request(`/clubs/${clubId}/profile`),
  updateClubProfile: (clubId, profile) =>
    request(`/clubs/${clubId}/profile`, {
      method: "PUT",
      body: JSON.stringify(profile),
    }),
  getStudents: () => request("/students"),
  updateStudentStatus: (studentId, status) =>
    request(`/students/${studentId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  getProfile: (email) =>
    request(`/profile?email=${encodeURIComponent(email)}`),
  updateProfile: (profile) =>
    request("/profile", {
      method: "PUT",
      body: JSON.stringify(profile),
    }),
  getAdminOverview: () => request("/admin/overview"),
};
