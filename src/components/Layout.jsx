import { useEffect } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { FiBell, FiCpu, FiFolder, FiGrid, FiMessageCircle, FiMoon, FiSettings, FiShield, FiSun, FiUserPlus, FiUsers } from "react-icons/fi";
import { useApp } from "../ctx.jsx";
import { useLive } from "../store/liveStore.js";
import LangBar from "./LangBar.jsx";
import Avatar from "./Avatar.jsx";
import Realtime from "./Realtime.jsx";

export default function Layout() {
  const { t, user, logout, teams, tid, pickTeam, loadTeams, toast, theme, setTheme } = useApp();
  const unread = useLive((s) => s.unread);
  useEffect(() => { loadTeams().catch((e) => toast(e.message)); }, [loadTeams, toast]);
  const Item = ({ to, icon: I, children, badge }) => <NavLink to={to}><I /><span style={{ flex: 1 }}>{children}</span>{badge > 0 && <span className="badge">{badge}</span>}</NavLink>;
  return (
    <div className="shell">
      <Realtime />
      <aside>
        <NavLink to="/" className="logo" style={{ padding: "4px 10px 18px" }}><i />FlowTeam</NavLink>
        <select value={tid || ""} onChange={(e) => pickTeam(e.target.value)} aria-label={t("teams")} className="team-select">
          {!teams.length && <option value="">{t("teams")}</option>}
          {teams.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
        <nav className="nav">
          <Item to="/app/dashboard" icon={FiGrid}>{t("dash")}</Item>
          <Item to="/app/projects" icon={FiFolder}>{t("projects")}</Item>
          <Item to="/app/team" icon={FiUsers}>{t("team")}</Item>
          <Item to="/app/chat" icon={FiMessageCircle}>{t("chat")}</Item>
          <Item to="/app/friends" icon={FiUserPlus}>{t("friends")}</Item>
          <Item to="/app/notifications" icon={FiBell} badge={unread}>{t("notifications")}</Item>
          <Item to="/app/ai" icon={FiCpu}>{t("ai")}</Item>
          {user?.role === "admin" && <Item to="/app/admin" icon={FiShield}>{t("adminPanel")}</Item>}
          <Item to="/app/settings" icon={FiSettings}>{t("settings")}</Item>
        </nav>
        <span className="sp" />
        <Link to={`/app/u/${user?.id}`} className="me-card">
          <Avatar user={user} size={44} dot />
          <span style={{ minWidth: 0 }}><b className="ellipsis">{user?.name}</b><span className="mu ellipsis" style={{ display: "block", fontSize: 12 }}>#{user?.uid}</span></span>
        </Link>
        <div className="row" style={{ margin: "10px 4px 6px", gap: 8 }}>
          <LangBar />
          <button className="btn g" style={{ padding: "9px 13px" }} aria-label={t("theme")} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? <FiSun /> : <FiMoon />}</button>
        </div>
        <a onClick={logout} className="signout">{t("out")}</a>
      </aside>
      <main><Outlet /></main>
    </div>
  );
}
