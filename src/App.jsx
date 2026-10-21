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
import { BookOpen, CalendarDays, GraduationCap, Lightbulb, MapPin, Search } from "lucide-react";

const pageTitles = {
  "/": "Dashboard",
  "/buy-and-sell": "Buy & Sell",
  "/skill-exchange": "Skill Exchange",
  "/lost-and-found": "Lost & Found",
  "/registrations": "Registrations",
};

function PageTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = `${pageTitles[pathname] || "Page not found"} | Campus Connect`;
  }, [pathname]);
  return null;
}

export function App() {
  const [userType] = useState("student");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light",
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <BrowserRouter>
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
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
