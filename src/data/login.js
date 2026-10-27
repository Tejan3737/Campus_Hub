// Demo login accounts used by the client-side interface.
export const LOGIN_ACCOUNTS = [
  {
    id: "admin-login",
    loginId: "alex.admin@campus.edu",
    password: "Admin@123",
    role: "admin",
    redirectTo: "/admin",
  },
  {
    id: "student-login",
    loginId: "tejan.sharma@campus.edu",
    password: "Campus@123",
    role: "student",
    redirectTo: "/",
  },
  {
    id: "club-login",
    loginId: "rohan.techclub@campus.edu",
    password: "Club@123",
    role: "club",
    redirectTo: "/club",
  },
];

export function findLoginAccount(loginId, password) {
  const normalizedLoginId = loginId.trim().toLowerCase();
  return LOGIN_ACCOUNTS.find(
    (account) =>
      account.loginId.toLowerCase() === normalizedLoginId &&
      account.password === password,
  );
}
