import { useState } from "react";
import { Navigate, Route, Routes, useSearchParams } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { useApp } from "./ctx.jsx";
import Intro from "./components/common/Intro.jsx";
import PublicLayout from "./layouts/PublicLayout.jsx";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home/Home.jsx";
import { About, Features, HowItWorks, Faq } from "./pages/Home/Pages.jsx";
import "./pages/Home/content2.js";
import Auth from "./pages/Auth.jsx";
import { Forgot, InviteAccept, JoinTeam, OAuthCallback, ResetPassword } from "./pages/AuthExtras.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Projects from "./pages/Projects.jsx";
import Board from "./pages/Board.jsx";
import Team from "./pages/Team.jsx";
import AiStudio from "./pages/AiStudio.jsx";
import Settings from "./pages/Settings.jsx";
import Profile from "./pages/Profile.jsx";
import Friends from "./pages/Friends.jsx";
import Notifications from "./pages/Notifications.jsx";
import Chat from "./pages/Chat.jsx";
import Admin from "./pages/Admin.jsx";

const seen = () => { try { return sessionStorage.getItem("tf_intro") === "1"; } catch { return true; } };
function LoginRoute() {
  const { user } = useApp(); const [p] = useSearchParams();
  return user ? <Navigate to={p.get("next") || "/app"} replace /> : <Auth />;
}

export default function App() {
  const { user } = useApp();
  const [intro, setIntro] = useState(!seen() && window.location.pathname === "/"); // taklif/kirish havolalarida intro chiqmaydi
  const done = () => { try { sessionStorage.setItem("tf_intro", "1"); } catch { /* ignore */ } setIntro(false); };
  return (
    <>
      <AnimatePresence>{intro && <Intro onDone={done} />}</AnimatePresence>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} /><Route path="features" element={<Features />} />
          <Route path="how-it-works" element={<HowItWorks />} /><Route path="faq" element={<Faq />} />
        </Route>
        <Route path="/login" element={<LoginRoute />} />
        <Route path="/forgot" element={<Forgot />} /><Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/oauth/callback" element={<OAuthCallback />} /><Route path="/join/:code" element={<JoinTeam />} /><Route path="/invite/:token" element={<InviteAccept />} />
        <Route path="/app" element={user ? <Layout /> : <Navigate to="/login" replace />}>
          <Route index element={user?.role === "admin" ? <Navigate to="admin" replace /> : <Dashboard />} /><Route path="dashboard" element={<Dashboard />} /><Route path="admin" element={<Admin />} />
          <Route path="projects" element={<Projects />} /><Route path="projects/:pid" element={<Board />} />
          <Route path="team" element={<Team />} /><Route path="chat" element={<Chat />} /><Route path="friends" element={<Friends />} />
          <Route path="notifications" element={<Notifications />} /><Route path="u/:id" element={<Profile />} />
          <Route path="ai" element={<AiStudio />} /><Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
