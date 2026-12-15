const API_BASE = "/api";

async function request(path, options = {}) {
  const token = localStorage.getItem("campus-hub-token");
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
  adminLogin: (email, password) =>
    request("/auth/admin-login", {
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
  setEventApprovalStatus: (eventId, approvalStatus) =>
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
  inquireMarketplaceItem: (itemId) =>
    request(`/marketplace/${itemId}/inquire`, {
      method: "POST",
    }),
  deleteMarketplaceItem: (itemId) =>
    request(`/marketplace/${itemId}`, {
      method: "DELETE",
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
  deleteLostFoundReport: (reportId) =>
    request(`/lost-and-found/${reportId}`, {
      method: "DELETE",
    }),

  // Skill Exchange
  getSkillPosts: () => request("/skill-exchange"),
  createSkillPost: (post) =>
    request("/skill-exchange", {
      method: "POST",
      body: JSON.stringify(post),
    }),
  deleteSkillPost: (postId) =>
    request(`/skill-exchange/${postId}`, {
      method: "DELETE",
    }),
  connectSkillPost: (postId) =>
    request(`/skill-exchange/${postId}/connect`, {
      method: "POST",
    }),
  getSkillNotifications: () => request("/skill-exchange/notifications"),

  // Clubs & Students & Admin
  getClubs: () => request("/clubs"),
  getClubLeads: () => request("/clubs/leads"),
  getMyClubs: () => request("/club/my-clubs"),
  createClub: (club) =>
    request("/clubs", {
      method: "POST",
      body: JSON.stringify(club),
    }),
  deleteClub: (clubId) =>
    request(`/clubs/${clubId}`, {
      method: "DELETE",
    }),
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
