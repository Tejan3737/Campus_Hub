import { lazy, Suspense, useState, useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { Sidebar } from "./components/Sidebar";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { Footer } from "./components/Footer";
import Login from "./pages/login";
import { BookOpen, CalendarDays, GraduationCap, Lightbulb, MapPin, Search } from "lucide-react";
import { getAuthenticatedRole } from "./services/auth";
import { SkeletonGrid } from "./components/Skeletons";

const Home = lazy(() => import("./pages/Student/studentDashboard"));
const Registrations = lazy(() => import("./pages/Student/registrations"));
const LostAndFound = lazy(() => import("./pages/Student/lostAndFound"));
const BuyAndSell = lazy(() => import("./pages/Student/buyAndSell"));
const SkillExchange = lazy(() => import("./pages/Student/skillExchange"));
const Profile = lazy(() => import("./pages/Student/profile"));
const Settings = lazy(() => import("./pages/Student/settings"));
const AdminDashboard = lazy(() => import("./pages/Admin/adminDashboard"));
const AdminStudents = lazy(() => import("./pages/Admin/students"));
const AdminClubs = lazy(() => import("./pages/Admin/clubs"));
const AdminEvents = lazy(() => import("./pages/Admin/events"));
const AdminLostAndFound = lazy(() => import("./pages/Admin/lostAndFound"));
const ClubDashboard = lazy(() => import("./pages/Club/clubDashboard"));
const ClubProfile = lazy(() => import("./pages/Club/clubProfile"));
const ClubMembers = lazy(() => import("./pages/Club/members"));
const ClubEvents = lazy(() => import("./pages/Club/events"));
const ClubSettings = lazy(() => import("./pages/Club/settings"));
const AdminSettings = lazy(() => import("./pages/Admin/settings"));
const NotFound = lazy(() => import("./pages/NotFound").then((module) => ({ default: module.NotFound })));

const pageTitles = {
  "/": "Login",
  "/dashboard": "Dashboard",
  "/buy-and-sell": "Buy & Sell",
  "/skill-exchange": "Skill Exchange",
  "/lost-and-found": "Lost & Found",
  "/registrations": "Registrations",
  "/profile": "Student Profile",
  "/settings": "Settings",
  "/login": "Login",
  "/admin/login": "Administrator Sign In",
  "/admin": "Admin Center",
  "/admin/students": "Students",
  "/admin/clubs": "Clubs",
  "/admin/events": "Events",
  "/admin/lost-and-found": "Lost & Found Desk",
  "/admin/settings": "Admin Settings",
  "/club": "Club Dashboard",
  "/club/profile": "Club Profile",
  "/club/events": "Manage Events",
  "/club/members": "Manage Members",
  "/club/settings": "Club Settings",
  "/club/announcements": "Announcements",
};

function RequireRole({ allowedRoles, loginPath }) {
  const role = getAuthenticatedRole();
  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to={loginPath} replace />;
  }
  return <Outlet />;
}

function PageTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = `${pageTitles[pathname] || "Page not found"} | Campus Hub`;
  }, [pathname]);
  return null;
}

function AppContent() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");
  const storedRole = localStorage.getItem("campus-hub-role");
  const userType = isAdmin ? "admin" : pathname.startsWith("/club") || storedRole === "club" ? "club" : "student";
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light",
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  if (pathname === "/" || pathname === "/login") {
    return <Login stayOnPage={pathname === "/"} />;
  }
  if (pathname === "/admin/login") {
    return <Login adminOnly />;
  }

  return (
    <div className="app-shell">
        <div className="campus-pattern" aria-hidden="true">
          <BookOpen />
          <CalendarDays />
          <MapPin />
          <Lightbulb />
          <GraduationCap />
          <Search />
          <CalendarDays />
          <BookOpen />
          <Lightbulb />
          <MapPin />
          <GraduationCap />
          <Search />
          <BookOpen />
          <CalendarDays />
          <Lightbulb />
          <MapPin />
          <BookOpen />
          <Search />
        </div>
        <PageTitle />
        <Navbar
          theme={theme}
          onToggleTheme={() =>
            setTheme((value) => (value === "dark" ? "light" : "dark"))
          }
          mobileMenuOpen={mobileSidebarOpen}
          onToggleMobileMenu={() => setMobileSidebarOpen((value) => !value)}
        />
        <main className="page-main">
          <Sidebar
            user={userType}
            onSelect={() => {
              setMobileSidebarOpen(false);
            }}
            isMobileOpen={mobileSidebarOpen}
          />
          <Suspense
            fallback={
              <div className="route-loading" aria-label="Loading page">
                <SkeletonGrid count={4} className="route-skeleton-grid" />
              </div>
            }
          >
          <Routes>
            <Route element={<RequireRole allowedRoles={["student", "guest"]} loginPath="/login" />}>
              <Route path="/dashboard" element={<Home />} />
              <Route path="/buy-and-sell" element={<BuyAndSell />} />
              <Route path="/skill-exchange" element={<SkillExchange />} />
              <Route path="/lost-and-found" element={<LostAndFound />} />
              <Route path="/registrations" element={<Registrations />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
            <Route element={<RequireRole allowedRoles={["admin"]} loginPath="/admin/login" />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/students" element={<AdminStudents />} />
              <Route path="/admin/clubs" element={<AdminClubs />} />
              <Route path="/admin/events" element={<AdminEvents />} />
              <Route path="/admin/lost-and-found" element={<AdminLostAndFound />} />
              <Route path="/admin/settings" element={<AdminSettings />} />
            </Route>
            <Route element={<RequireRole allowedRoles={["club"]} loginPath="/login" />}>
              <Route path="/club" element={<ClubDashboard />} />
              <Route path="/club/profile" element={<ClubProfile />} />
              <Route path="/club/events" element={<ClubEvents />} />
              <Route path="/club/members" element={<ClubMembers />} />
              <Route path="/club/settings" element={<ClubSettings />} />
              <Route path="/club/announcements" element={<ClubDashboard />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </main>
        <Footer />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
