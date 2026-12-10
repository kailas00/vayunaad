import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { LanguageProvider } from "@/context/LanguageContext";
import { LanguageModal } from "@/components/LanguageModal";

import Landing from "@/pages/public/Landing";
import PublicMap from "@/pages/public/PublicMap";
import Explore from "@/pages/public/Explore";
import HowItWorks from "@/pages/public/HowItWorks";
import Login from "@/pages/Login";

import MyArea from "@/pages/citizen/MyArea";
import CitizenMap from "@/pages/citizen/CitizenMap";
import CitizenExplore from "@/pages/citizen/CitizenExplore";
import Complaints from "@/pages/citizen/Complaints";
import Profile from "@/pages/Profile";

import CommandCenter from "@/pages/authority/CommandCenter";
import AuthorityAlerts from "@/pages/authority/AuthorityAlerts";
import AlertDetail from "@/pages/authority/AlertDetail";
import AuthorityComplaints from "@/pages/authority/AuthorityComplaints";
import AuthorityMap from "@/pages/authority/AuthorityMap";

import SystemHealth from "@/pages/admin/SystemHealth";
import Sensors from "@/pages/admin/Sensors";
import Zones from "@/pages/admin/Zones";
import Users from "@/pages/admin/Users";
import DemoControl from "@/pages/admin/DemoControl";

const ROLE_HOME = { citizen: "/app/my-area", authority: "/authority", admin: "/admin" };

function Guard({ roles, children }) {
  const { user, ready } = useAuth();
  if (!ready) return <div className="min-h-screen flex items-center justify-center text-neutral-400">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={ROLE_HOME[user.role] || "/"} replace />;
  return children;
}

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <ThemeProvider>
          <LanguageProvider>
            <AuthProvider>
              <TooltipProvider delayDuration={100}>
                <LanguageModal />
                <Routes>
            {/* public */}
            <Route path="/" element={<Landing />} />
            <Route path="/map" element={<PublicMap />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/login" element={<Login />} />

            {/* citizen */}
            <Route path="/app/my-area" element={<Guard roles={["citizen", "admin"]}><MyArea /></Guard>} />
            <Route path="/app/map" element={<Guard roles={["citizen", "admin"]}><CitizenMap /></Guard>} />
            <Route path="/app/explore" element={<Guard roles={["citizen", "admin"]}><CitizenExplore /></Guard>} />
            <Route path="/app/complaints" element={<Guard roles={["citizen", "admin"]}><Complaints /></Guard>} />
            <Route path="/app/profile" element={<Guard roles={["citizen", "admin"]}><Profile /></Guard>} />

            {/* authority */}
            <Route path="/authority" element={<Guard roles={["authority", "admin"]}><CommandCenter /></Guard>} />
            <Route path="/authority/alerts" element={<Guard roles={["authority", "admin"]}><AuthorityAlerts /></Guard>} />
            <Route path="/authority/alerts/:id" element={<Guard roles={["authority", "admin"]}><AlertDetail /></Guard>} />
            <Route path="/authority/complaints" element={<Guard roles={["authority", "admin"]}><AuthorityComplaints /></Guard>} />
            <Route path="/authority/map" element={<Guard roles={["authority", "admin"]}><AuthorityMap /></Guard>} />
            <Route path="/authority/profile" element={<Guard roles={["authority", "admin"]}><Profile /></Guard>} />

            {/* admin */}
            <Route path="/admin" element={<Guard roles={["admin"]}><SystemHealth /></Guard>} />
            <Route path="/admin/sensors" element={<Guard roles={["admin"]}><Sensors /></Guard>} />
            <Route path="/admin/zones" element={<Guard roles={["admin"]}><Zones /></Guard>} />
            <Route path="/admin/users" element={<Guard roles={["admin"]}><Users /></Guard>} />
            <Route path="/admin/demo" element={<Guard roles={["admin"]}><DemoControl /></Guard>} />

            <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              <Toaster position="top-center" />
            </TooltipProvider>
          </AuthProvider>
          </LanguageProvider>
        </ThemeProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
