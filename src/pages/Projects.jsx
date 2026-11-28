import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, R, assetUrl, day } from "../api.js";
import { useApp } from "../ctx.jsx";
import { useLoad } from "../hooks.js";
import { Form } from "../components/Modal.jsx";
import { Page } from "../components/Page.jsx";

export const projectFields = (t, p) => [
  { k: "name", l: t("title"), v: p?.name, required: true },
  { k: "description", l: t("desc"), v: p?.description, type: "area" },
  { k: "priority", l: t("prio"), v: p?.priority || "medium", type: "select", o: ["low", "medium", "high", "urgent"].map((s) => [s, t(s)]) },
  { k: "startDate", l: t("start"), v: day(p?.startDate), type: "date" },
  { k: "dueDate", l: t("due"), v: day(p?.dueDate), type: "date" },
  { k: "color", l: t("color"), v: p?.color || "#6366f1", type: "color" },
  ...(p ? [{ k: "status", l: t("status"), v: p.status, type: "select", o: ["active", "completed", "archived"].map((s) => [s, t(s)]) }] : [])
];
export const cleanProject = (v) => ({ ...v, dueDate: v.dueDate || null, startDate: v.startDate || null });
export const coverStyle = (p, h) => ({ height: h, backgroundImage: p.coverUrl ? `url(${assetUrl(p.coverUrl)})` : `linear-gradient(135deg, ${p.color || "#6366f1"}, var(--b))`, backgroundSize: "cover", backgroundPosition: "center" });

export default function Projects() {
  const { t, tid } = useApp();
  const nav = useNavigate();
  const [open, setOpen] = useState(false), [q, setQ] = useState(""), [st, setSt] = useState("");
  const { data, err, loading, reload } = useLoad(() => (tid ? api(R.tprojects(tid)) : Promise.resolve({ projects: [] })), [tid]);
  const all = data?.projects || [];
  const list = all.filter((p) => (!q || `${p.name} ${p.description || ""}`.toLowerCase().includes(q.toLowerCase())) && (!st || p.status === st));
  if (!tid) return <Page><p className="mu">{t("noteam")}</p></Page>;
  return (
    <Page title={t("projects")} err={err} loading={loading && !data} actions={<button className="btn" onClick={() => setOpen(true)}>+ {t("newp")}</button>}>
      <div className="row">
        <input style={{ maxWidth: 260 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder={`🔍 ${t("search")}`} />
        <select style={{ width: "auto" }} value={st} onChange={(e) => setSt(e.target.value)}><option value="">{t("status")}: {t("all")}</option>{["active", "completed", "archived"].map((s) => <option key={s} value={s}>{t(s)}</option>)}</select>
        <span className="mu">{list.length}/{all.length}</span>
      </div>
      <div className="cards" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 18 }}>
        {list.map((p) => (
          <div key={p.id} className="card proj pcard" style={{ borderLeft: "none" }} onClick={() => nav(`/app/projects/${p.id}`)}>
            <div className="cover" style={coverStyle(p, 150)} />
            <div className="body">
              <b style={{ fontSize: 17 }}>{p.name}</b> <span className={`tag ${p.priority}`}>{t(p.priority)}</span>
              <div className="mu" style={{ minHeight: 20 }}>{p.description}</div>
              <div className="bar"><i style={{ width: `${p.stats?.progress || 0}%` }} /></div>
              <div className="mu" style={{ marginTop: 8 }}>{p.stats?.progress || 0}% · {p.stats?.total || 0} · {t(p.status)}{p.dueDate ? ` · ${day(p.dueDate)}` : ""}</div>
            </div>
          </div>
        ))}
      </div>
      {!list.length && <p className="mu">{t("empty")}</p>}
      {open && <Form title={t("newp")} fields={projectFields(t)} onClose={() => setOpen(false)} onSubmit={async (v) => { await api(R.tprojects(tid), "POST", cleanProject(v)); reload(); }} />}
    </Page>
  );
}
