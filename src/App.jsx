import { Home } from "./pages/Student/studentDashboard";
import { Registrations } from "./pages/Student/registrations";
import { LostAndFound } from "./pages/Student/lostAndFound";
import { BuyAndSell } from "./pages/Student/buyAndSell";
import { SkillExchange } from "./pages/Student/skillExchange";
import { Navbar } from "./components/Navbar";
import { Sidebar } from "./components/Sidebar";
import { useState, useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Footer } from "./components/Footer";
import { NotFound } from "./pages/NotFound";
import Login from "./pages/login";
import { Profile } from "./pages/Student/profile";
import { Settings } from "./pages/Student/settings";
import { AdminDashboard } from "./pages/Admin/adminDashboard";
import { AdminStudents } from "./pages/Admin/students";
import { AdminClubs } from "./pages/Admin/clubs";
import { AdminEvents } from "./pages/Admin/events";
import { AdminLostAndFound } from "./pages/Admin/lostAndFound";
import { ClubDashboard } from "./pages/Club/clubDashboard";
import { ClubProfile } from "./pages/Club/clubProfile";
import { ClubMembers } from "./pages/Club/members";
import { ClubEvents } from "./pages/Club/events";
import { ClubSettings } from "./pages/Club/settings";
import { AdminSettings } from "./pages/Admin/settings";
import { CustomCursor } from "./components/CustomCursor";
import { BookOpen, CalendarDays, GraduationCap, Lightbulb, MapPin, Search } from "lucide-react";

const pageTitles = {
  "/": "Dashboard",
  "/buy-and-sell": "Buy & Sell",
  "/skill-exchange": "Skill Exchange",
  "/lost-and-found": "Lost & Found",
  "/registrations": "Registrations",
  "/profile": "Student Profile",
  "/settings": "Settings",
  "/login": "Login",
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

  if (pathname === "/login") {
    return <Login />;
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
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/buy-and-sell" element={<BuyAndSell />} />
            <Route path="/skill-exchange" element={<SkillExchange />} />
            <Route path="/lost-and-found" element={<LostAndFound />} />
            <Route path="/registrations" element={<Registrations />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/students" element={<AdminStudents />} />
            <Route path="/admin/clubs" element={<AdminClubs />} />
            <Route path="/admin/events" element={<AdminEvents />} />
            <Route path="/admin/lost-and-found" element={<AdminLostAndFound />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
            <Route path="/club" element={<ClubDashboard />} />
            <Route path="/club/profile" element={<ClubProfile />} />
            <Route path="/club/events" element={<ClubEvents />} />
            <Route path="/club/members" element={<ClubMembers />} />
            <Route path="/club/settings" element={<ClubSettings />} />
            <Route path="/club/announcements" element={<ClubDashboard />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <CustomCursor />
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
