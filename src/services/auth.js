const ROLE_HOME = {
  admin: "/admin",
  club: "/club",
  guest: "/dashboard",
  student: "/dashboard",
};

export function getAuthenticatedRole() {
  if (
    localStorage.getItem("campus-hub-authenticated") !== "true" ||
    !localStorage.getItem("campus-hub-token")
  ) {
    return null;
  }

  const role = localStorage.getItem("campus-hub-role");
  return Object.prototype.hasOwnProperty.call(ROLE_HOME, role) ? role : null;
}

export function getRoleHome(role) {
  return ROLE_HOME[role] || "/login";
}

export function clearAuthSession() {
  localStorage.removeItem("campus-hub-authenticated");
  localStorage.removeItem("campus-hub-role");
  localStorage.removeItem("campus-hub-user");
  localStorage.removeItem("campus-hub-token");
}
