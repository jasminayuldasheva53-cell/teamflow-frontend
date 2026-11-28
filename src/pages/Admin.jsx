import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api, day } from "../api.js";
import { useApp } from "../ctx.jsx";
import { useLoad } from "../hooks.js";
import { Page } from "../components/Page.jsx";
import { Form, Modal } from "../components/Modal.jsx";
import Avatar from "../components/Avatar.jsx";
import { Stars } from "./Profile.jsx";

const PAL = ["#6366F1", "#22D3EE", "#3ddc97", "#ffb84d", "#ff7a8a", "#8B5CF6"];
const TIP = { background: "var(--bg2)", border: "1px solid var(--line)", borderRadius: 10, color: "var(--tx)" };
const ROLES = ["admin", "leader", "member"];
const Stat = ({ label, value }) => <div className="card stat"><b>{value ?? 0}</b><span className="mu">{label}</span></div>;
const Bars = ({ title, data }) => (
  <div className="card"><div className="mu">{title}</div>
    <div style={{ height: 190, marginTop: 8 }}><ResponsiveContainer><BarChart data={data} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
      <XAxis dataKey="name" tick={{ fill: "#94a0cc", fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fill: "#94a0cc", fontSize: 11 }} axisLine={false} tickLine={false} />
      <Tooltip cursor={{ fill: "rgba(127,127,127,.1)" }} contentStyle={TIP} /><Bar dataKey="v" radius={[6, 6, 0, 0]}>{data.map((_, i) => <Cell key={i} fill={PAL[i % PAL.length]} />)}</Bar></BarChart></ResponsiveContainer></div></div>
);
const toBars = (o, t) => Object.entries(o || {}).map(([k, v]) => ({ name: t(k), v }));
const confirmDel = (t, fn) => () => window.confirm(t("sure")) && fn();

/** Qidiruv, filtr va sahifalash bilan umumiy jadval */
function DataTable({ endpoint, listKey, columns, filters = [], limit = 15, toolbar, sig = 0 }) {
  const { t, toast } = useApp();
  const [q, setQ] = useState(""), [qs, setQs] = useState(""), [f, setF] = useState({}), [page, setPage] = useState(1);
  useEffect(() => { const h = setTimeout(() => { setQs(q); setPage(1); }, 300); return () => clearTimeout(h); }, [q]);
  const params = new URLSearchParams({ page, limit, ...(qs ? { q: qs } : {}), ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)) }).toString();
  const { data, err, loading, reload } = useLoad(() => api(`${endpoint}?${params}`), [endpoint, params, sig]);
  const act = (fn) => async () => { try { await fn(); reload(); } catch (e) { toast(e.message); } };
  const rows = data?.[listKey] || [], meta = data?.meta;
  return (
    <>
      <div className="row">
        <input style={{ maxWidth: 260 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder={`🔍 ${t("search")}`} />
        {filters.map(([k, label, opts]) => (
          <select key={k} style={{ width: "auto" }} value={f[k] || ""} onChange={(e) => { setF({ ...f, [k]: e.target.value }); setPage(1); }}>
            <option value="">{label}: {t("filterAll")}</option>{opts.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          </select>))}
        {meta && <span className="mu">{meta.total}</span>}
        <span className="sp" />{toolbar}
      </div>
      {err && <p className="late">{err}</p>}
      <div className="card tw" style={{ padding: 6 }}>
        <table className="tbl"><thead><tr>{columns.map((c) => <th key={c.h}>{c.h}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r.id}>{columns.map((c) => <td key={c.h}>{c.cell(r, act, t)}</td>)}</tr>)}</tbody></table>
        {!rows.length && !loading && <p className="mu" style={{ padding: 10 }}>{t("empty")}</p>}
      </div>
      {meta && meta.pages > 1 && (
        <div className="row" style={{ marginTop: 12 }}>
          <button className="btn g" disabled={page <= 1} onClick={() => setPage(page - 1)}>← {t("prev")}</button>
          <span className="mu">{meta.page} / {meta.pages}</span>
          <button className="btn g" disabled={page >= meta.pages} onClick={() => setPage(page + 1)}>{t("next")} →</button>
        </div>)}
    </>
  );
}

function UsersPanel({ me }) {
  const { t, toast } = useApp();
  const [dlg, setDlg] = useState(null), [sig, setSig] = useState(0);
  const open = (kind, extra = {}) => async () => { try { const d = await api("/admin/teams?limit=100"); setDlg({ kind, teams: d.teams, ...extra }); } catch (e) { toast(e.message); } };
  const teamOpts = (teams) => teams.map((x) => [x.id, x.name]);
  return (
    <>
      <DataTable sig={sig} endpoint="/admin/users" listKey="users" toolbar={<button className="btn" onClick={open("add")}>+ {t("addUser")}</button>}
        filters={[["role", t("role"), [["admin", "admin"], ["user", "user"]]], ["blocked", t("status"), [["true", t("blocked")], ["false", "OK"]]]]}
        columns={[
          { h: "", cell: (u) => <Avatar user={u} size={40} dot /> },
          { h: t("name"), cell: (u) => <><Link to={`/app/u/${u.id}`}><b>{u.name}</b></Link><br /><span className="mu">#{u.uid}{u.username ? ` · @${u.username}` : ""}</span></> },
          { h: t("email"), cell: (u) => u.email },
          { h: t("role"), cell: (u, act) => <select style={{ width: "auto", margin: 0 }} value={u.role} disabled={u.id === me.id} onChange={(e) => act(() => api(`/admin/users/${u.id}`, "PATCH", { role: e.target.value }))()}><option>user</option><option>admin</option></select> },
          { h: t("teams"), cell: (u) => u.teamCount || <span className="mu">{t("noTeam")}</span> },
          { h: t("lastLogin"), cell: (u) => day(u.lastLoginAt) || "—" },
          { h: t("status"), cell: (u) => (u.blocked ? <span className="tag urgent" style={{ margin: 0 }}>{t("blocked")}</span> : u.online ? <span className="tag low" style={{ margin: 0 }}>{t("online")}</span> : <span className="tag" style={{ margin: 0 }}>{t("offline")}</span>) },
          { h: t("action"), cell: (u, act) => (
            <div className="row" style={{ margin: 0 }}>
              <button className="btn g" onClick={open("assign", { user: u })}>{t("assignTeam")}</button>
              {u.id !== me.id && <><button className="btn g" onClick={act(() => api(`/admin/users/${u.id}`, "PATCH", { blocked: !u.blocked }))}>{u.blocked ? t("unblock") : t("block")}</button>
                <button className="btn d" onClick={confirmDel(t, act(() => api(`/admin/users/${u.id}`, "DELETE")))}>{t("del")}</button></>}
            </div>) }]} />
      {dlg?.kind === "add" && <Form title={t("addUser")} onClose={() => setDlg(null)}
        fields={[{ k: "name", l: t("name"), required: true }, { k: "email", l: t("email"), type: "email", required: true }, { k: "username", l: t("username2") }, { k: "password", l: t("pass"), type: "password", required: true },
          { k: "role", l: t("role"), v: "user", type: "select", o: [["user", "user"], ["admin", "admin"]] }, { k: "teamId", l: t("team"), v: "", type: "select", o: [["", t("noTeam")], ...teamOpts(dlg.teams)] },
          { k: "teamRole", l: `${t("team")}: ${t("role")}`, v: "member", type: "select", o: ROLES.map((r) => [r, r]) }]}
        onSubmit={async (v) => { await api("/admin/users", "POST", { ...v, teamId: v.teamId || undefined, teamRole: v.teamId ? v.teamRole : undefined, username: v.username || undefined }); toast(t("userCreated")); setSig((x) => x + 1); }} />}
      {dlg?.kind === "assign" && <Form title={`${t("assignTeam")}: ${dlg.user.name}`} onClose={() => setDlg(null)}
        fields={[{ k: "teamId", l: t("team"), v: dlg.teams[0]?.id || "", type: "select", o: teamOpts(dlg.teams) }, { k: "role", l: t("role"), v: "member", type: "select", o: ROLES.map((r) => [r, r]) }]}
        onSubmit={async (v) => { await api(`/admin/teams/${v.teamId}/members`, "POST", { userId: dlg.user.id, role: v.role }); toast(t("saved")); setSig((x) => x + 1); }} />}
    </>
  );
}

/** Jamoa a'zolarini ko'rish, rolini o'zgartirish, chiqarish va foydalanuvchi qo'shish */
function TeamMembers({ team, onClose, onChanged }) {
  const { t, toast } = useApp();
  const [q, setQ] = useState(""), [found, setFound] = useState([]);
  const { data, reload } = useLoad(() => api(`/admin/teams/${team.id}`), [team.id]);
  const members = data?.team.members || [];
  useEffect(() => {
    if (q.trim().length < 2) return setFound([]);
    const h = setTimeout(() => api(`/admin/users?q=${encodeURIComponent(q.trim())}&limit=6`).then((d) => setFound(d.users)).catch(() => {}), 300);
    return () => clearTimeout(h);
  }, [q]);
  const act = (fn) => async () => { try { await fn(); await reload(); onChanged(); } catch (e) { toast(e.message); } };
  return (
    <Modal onClose={onClose}>
      <h2>{team.name} · {t("members")} {data ? members.length : ""}</h2>
      <div className="card" style={{ padding: 8, maxHeight: 300, overflowY: "auto" }}>
        {members.map((m) => (
          <div key={m.id} className="list-item" style={{ cursor: "default" }}>
            <Avatar user={m} size={38} dot /><span style={{ flex: 1 }}><b>{m.name}</b><br /><span className="mu" style={{ fontSize: 12 }}>{m.email}</span></span>
            {m.role === "owner" ? <span className="tag" style={{ margin: 0 }}>owner</span> : <>
              <select style={{ width: "auto", margin: 0 }} value={m.role} onChange={(e) => act(() => api(`/admin/teams/${team.id}/members/${m.id}`, "PATCH", { role: e.target.value }))()}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
              <button className="btn d" aria-label="remove" onClick={confirmDel(t, act(() => api(`/admin/teams/${team.id}/members/${m.id}`, "DELETE")))}>×</button></>}
          </div>))}
      </div>
      <h3 style={{ margin: "18px 0 6px", fontSize: 16 }}>{t("addm")}</h3>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`🔍 ${t("searchUserAdd")}`} />
      {found.filter((u) => !members.some((m) => m.id === u.id)).map((u) => (
        <div key={u.id} className="list-item" style={{ cursor: "default" }}><Avatar user={u} size={34} /><span style={{ flex: 1 }}>{u.name} <span className="mu">· {u.email}</span></span>
          <button className="btn" style={{ padding: "7px 14px" }} onClick={act(() => api(`/admin/teams/${team.id}/members`, "POST", { userId: u.id }))}>+ {t("add")}</button></div>))}
      <div className="row" style={{ marginTop: 14 }}><button className="btn g" onClick={onClose}>{t("cancel")}</button></div>
    </Modal>
  );
}
function TeamsPanel() {
  const { t } = useApp();
  const [dlg, setDlg] = useState(null), [sig, setSig] = useState(0);
  return (
    <>
      <DataTable sig={sig} endpoint="/admin/teams" listKey="teams" columns={[
        { h: t("title"), cell: (x) => <><b>{x.name}</b><br /><span className="mu">{x.description}</span></> }, { h: t("owner"), cell: (x) => x.owner.name }, { h: t("members"), cell: (x) => x.memberCount }, { h: t("projects"), cell: (x) => x.projectCount },
        { h: t("action"), cell: (x, act) => <div className="row" style={{ margin: 0 }}><button className="btn g" onClick={() => setDlg(x)}>{t("membersBtn")}</button><button className="btn d" onClick={confirmDel(t, act(() => api(`/admin/teams/${x.id}`, "DELETE")))}>{t("del")}</button></div> }]} />
      {dlg && <TeamMembers team={dlg} onClose={() => setDlg(null)} onChanged={() => setSig((x) => x + 1)} />}
    </>
  );
}
const invStatus = (i) => (i.status === "pending" && i.expiresAt && new Date(i.expiresAt) < new Date() ? "expired" : i.status);
function InvitesPanel() {
  const { t } = useApp();
  return (
    <DataTable endpoint="/admin/invitations" listKey="invitations" filters={[["status", t("status"), ["pending", "accepted", "declined", "cancelled", "expired"].map((s) => [s, t(`i_${s}`)])]]} columns={[
      { h: t("kind"), cell: (i) => <span className="tag" style={{ margin: 0 }}>{t(i.kind === "user" ? "kindUser" : i.kind === "email" ? "kindEmail" : "kindLink")}</span> },
      { h: t("who"), cell: (i) => (i.invitee ? <><Avatar user={i.invitee} size={28} /> {i.invitee.name}</> : i.email || <span className="mu">{t("kindLink")}</span>) },
      { h: t("team"), cell: (i) => i.team?.name }, { h: t("projects"), cell: (i) => i.project?.name || "—" }, { h: t("role"), cell: (i) => i.role },
      { h: t("owner"), cell: (i) => i.inviter?.name },
      { h: t("status"), cell: (i) => { const s = invStatus(i); return <span className={`tag ${s === "accepted" ? "low" : s === "pending" ? "medium" : s === "declined" || s === "expired" ? "high" : ""}`} style={{ margin: 0 }}>{t(`i_${s}`)}</span>; } },
      { h: t("act"), cell: (i) => String(i.createdAt).slice(0, 10) },
      { h: t("action"), cell: (i, act) => <button className="btn d" onClick={confirmDel(t, act(() => api(`/admin/invitations/${i.id}`, "DELETE")))}>{t("del")}</button> }]} />
  );
}

function Overview() {
  const { t } = useApp();
  const { data: d, loading } = useLoad(() => api("/admin/overview"), []);
  if (loading && !d) return <div className="load">{t("load")}</div>;
  const T = d.totals;
  return (
    <>
      <div className="cards">
        {[["users", "users"], ["blocked", "blockedUsers"], ["onlineNow", "online"], ["teams", "teams"], ["projects", "projects"], ["tasksN", "tasks"], ["commentsN", "comments"], ["filesN", "files"], ["serversN", "servers"], ["messagesN", "messages"]]
          .map(([l, k]) => <Stat key={k} label={t(l)} value={T[k]} />)}
      </div>
      <h2>{t("last7")}</h2>
      <div className="cards">{[["newUsers", "newUsers"], ["newTasks", "newTasks"], ["done", "completedTasks"], ["messagesN", "messages"]].map(([l, k]) => <Stat key={k} label={t(l)} value={d.last7Days[k]} />)}</div>
      <div className="charts"><Bars title={t("tasksN")} data={toBars(d.tasksByStatus, t)} /><Bars title={t("projects")} data={toBars(d.projectsByStatus, t)} /></div>
      <h2>{t("act")}</h2>
      <div className="card">{d.recentActivity.map((a) => <div className="li" key={a.id}><span>{a.message}</span><span className="mu">{day(a.createdAt)}</span></div>)}</div>
    </>
  );
}

function Reports() {
  const { t } = useApp();
  const [days, setDays] = useState(14);
  const { data: d, loading } = useLoad(() => api(`/admin/reports?days=${days}`), [days]);
  return (
    <>
      <div className="row">{[7, 14, 30, 90].map((n) => <button key={n} className={`btn ${days === n ? "" : "g"}`} onClick={() => setDays(n)}>{n} {t("days")}</button>)}</div>
      {loading && !d && <div className="load">{t("load")}</div>}
      {d && (
        <>
          <div className="card"><div style={{ height: 300 }}><ResponsiveContainer><LineChart data={d.series} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
            <CartesianGrid stroke="rgba(127,127,127,.2)" vertical={false} /><XAxis dataKey="date" tickFormatter={(x) => x.slice(5)} tick={{ fill: "#94a0cc", fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fill: "#94a0cc", fontSize: 11 }} />
            <Tooltip contentStyle={TIP} /><Legend />
            <Line type="monotone" dataKey="usersRegistered" name={t("newUsers")} stroke={PAL[0]} dot={false} strokeWidth={2} /><Line type="monotone" dataKey="tasksCreated" name={t("newTasks")} stroke={PAL[1]} dot={false} strokeWidth={2} />
            <Line type="monotone" dataKey="tasksCompleted" name={t("done")} stroke={PAL[2]} dot={false} strokeWidth={2} /><Line type="monotone" dataKey="messages" name={t("messagesN")} stroke={PAL[3]} dot={false} strokeWidth={2} />
          </LineChart></ResponsiveContainer></div></div>
          <div className="charts"><Bars title={t("prio")} data={toBars(d.tasksByPriority, t)} /><Stat label={t("overdueOpen")} value={d.overdueOpenTasks} /></div>
          <h2>{t("topPerf")}</h2>
          <div className="card tw" style={{ padding: 6 }}><table className="tbl"><tbody>{d.topPerformers.map((p, i) => (
            <tr key={p.user.id}><td>{i + 1}</td><td><Avatar user={p.user} size={30} /></td><td>{p.user.name}</td><td>{p.completedTasks} {t("done")}</td><td><Stars v={p.rating} /></td></tr>))}</tbody></table></div>
        </>
      )}
    </>
  );
}

function Settings() {
  const { t, toast } = useApp();
  const { data, reload } = useLoad(() => api("/admin/settings"), []);
  const { data: perm } = useLoad(() => api("/admin/permissions"), []);
  const toggle = async () => { try { await api("/admin/settings", "PATCH", { registrationOpen: !data.settings.registrationOpen }); reload(); } catch (e) { toast(e.message); } };
  return (
    <>
      {data && <label className="row card" style={{ cursor: "pointer", color: "var(--tx)" }}><input type="checkbox" style={{ width: "auto" }} checked={data.settings.registrationOpen} onChange={toggle} />{t("regOpen")}</label>}
      <h2>{t("perms")}</h2>
      {perm && <div className="cards">{Object.entries(perm.teamRoles).map(([role, list]) => (
        <div className="card" key={role}><b>{role}</b><ul className="mu" style={{ paddingLeft: 18, marginBottom: 0 }}>{list.map((x) => <li key={x}>{x}</li>)}</ul></div>))}</div>}
    </>
  );
}

export default function Admin() {
  const { t, user } = useApp();
  const [tab, setTab] = useState("overview");
  if (user.role !== "admin") return <Navigate to="/app" replace />;
  const ST = ["todo", "in_progress", "review", "done"], PR = ["low", "medium", "high", "urgent"], PS = ["active", "completed", "archived"];
  const opts = (a) => a.map((v) => [v, t(v)]);
  const panels = {
    overview: <Overview />, users: <UsersPanel me={user} />, teams: <TeamsPanel />, invitations: <InvitesPanel />,
    projects: <DataTable endpoint="/admin/projects" listKey="projects" filters={[["status", t("status"), opts(PS)]]} columns={[
      { h: t("title"), cell: (p) => <b>{p.name}</b> }, { h: t("team"), cell: (p) => p.teamName }, { h: t("status"), cell: (p) => t(p.status) }, { h: "%", cell: (p) => `${p.stats.progress}% (${p.stats.total})` }, { h: t("due"), cell: (p) => day(p.dueDate) },
      { h: t("action"), cell: (p, act) => <button className="btn d" onClick={confirmDel(t, act(() => api(`/admin/projects/${p.id}`, "DELETE")))}>{t("del")}</button> }]} />,
    tasks: <DataTable endpoint="/admin/tasks" listKey="tasks" limit={20} filters={[["status", t("status"), opts(ST)], ["priority", t("prio"), opts(PR)]]} columns={[
      { h: t("title"), cell: (k) => k.title }, { h: t("projects"), cell: (k) => <>{k.projectName}<br /><span className="mu">{k.teamName}</span></> }, { h: t("status"), cell: (k) => t(k.status) },
      { h: t("prio"), cell: (k) => <span className={`tag ${k.priority}`}>{t(k.priority)}</span> }, { h: t("who"), cell: (k) => k.assignee?.name || "—" }, { h: t("due"), cell: (k) => day(k.dueDate) },
      { h: t("action"), cell: (k, act) => <button className="btn d" onClick={confirmDel(t, act(() => api(`/admin/tasks/${k.id}`, "DELETE")))}>{t("del")}</button> }]} />,
    reports: <Reports />,
    logs: <DataTable endpoint="/admin/activity" listKey="logs" limit={30} columns={[
      { h: t("logs"), cell: (a) => a.message }, { h: t("team"), cell: (a) => a.teamName }, { h: t("users"), cell: (a) => a.user?.name }, { h: "type", cell: (a) => <span className="tag">{a.type}</span> }, { h: "", cell: (a) => String(a.createdAt).slice(0, 16).replace("T", " ") }]} />,
    settings: <Settings />
  };
  const tabs = [["overview", t("overview")], ["users", t("users")], ["teams", t("teams")], ["projects", t("projects")], ["invitations", t("invitations")], ["tasks", t("tasksN")], ["reports", t("reports")], ["logs", t("logs")], ["settings", t("settings")]];
  return (
    <Page title={`🛡 ${t("adminPanel")}`}>
      <div className="row" style={{ gap: 6 }}>{tabs.map(([k, l]) => <button key={k} className={`btn ${tab === k ? "" : "g"}`} onClick={() => setTab(k)}>{l}</button>)}</div>
      <div key={tab}>{panels[tab]}</div>
    </Page>
  );
}
