import { motion } from "framer-motion";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api, R, STATUSES, PRIORITIES, day, isLate } from "../api.js";
import { useApp } from "../ctx.jsx";
import { useLoad } from "../hooks.js";
import { Page } from "../components/Page.jsx";

export default function Dashboard() {
  const { t, user } = useApp();
  const { data: d, err, loading } = useLoad(() => api(R.dash), []);
  const c = d?.counts || {};
  const cards = [["teams", t("teams")], ["projects", t("projects")], ["myOpenTasks", t("open")], ["myOverdue", t("late")], ["dueThisWeek", t("week")]];
  return (
    <Page title={`${t("hello")}, ${(user?.name || "").split(" ")[0]} 👋`} loading={loading && !d} err={err}>
      <div className="cards">
        {cards.map(([k, l], i) => (
          <motion.div key={k} className="card stat" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <b>{c[k] ?? 0}</b><span className="mu">{l}</span>
          </motion.div>
        ))}
      </div>
      <div className="charts">
        <div className="card stat"><b>{d?.myTasks?.completionRate ?? 0}%</b><span className="mu">{t("completion")}</span>
          <div className="bar"><i style={{ width: `${d?.myTasks?.completionRate ?? 0}%` }} /></div></div>
        <Chart title={t("chartStatus")} data={STATUSES.map((s) => ({ name: t(s), v: d?.myTasks?.byStatus?.[s] || 0 }))} colors={["#94a0cc", "#6366F1", "#8B5CF6", "#22D3EE"]} />
        <Chart title={t("chartPrio")} data={PRIORITIES.map((s) => ({ name: t(s), v: d?.myTasks?.byPriority?.[s] || 0 }))} colors={["#3ddc97", "#6366F1", "#ffb84d", "#ff7a8a"]} />
      </div>
      <h2>{t("upc")}</h2>
      <div className="card">
        {(d?.upcoming || []).map((k) => (
          <div className="li" key={k.id}><span>{k.title} <span className="mu">· {k.projectName}</span></span><span className={isLate(k) ? "late" : "mu"}>{day(k.dueDate)}</span></div>
        ))}
        {!d?.upcoming?.length && <span className="mu">{t("empty")}</span>}
      </div>
      <h2>{t("act")}</h2>
      <div className="card">
        {(d?.recentActivity || []).map((a) => <div className="li" key={a.id}><span>{a.message}</span><span className="mu">{day(a.createdAt)}</span></div>)}
        {!d?.recentActivity?.length && <span className="mu">{t("empty")}</span>}
      </div>
    </Page>
  );
}

function Chart({ title, data, colors }) {
  return (
    <div className="card">
      <div className="mu">{title}</div>
      <div style={{ height: 170, marginTop: 8 }}>
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
            <XAxis dataKey="name" tick={{ fill: "#94a0cc", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fill: "#94a0cc", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip cursor={{ fill: "rgba(255,255,255,.05)" }} contentStyle={{ background: "#10172A", border: "1px solid #26305a", borderRadius: 10, color: "#F8FAFC" }} />
            <Bar dataKey="v" radius={[6, 6, 0, 0]}>{data.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}</Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
