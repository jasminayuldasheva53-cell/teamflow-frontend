import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, apiForm, R, STATUSES, PRIORITIES, day, isLate, loadTasks } from "../api.js";
import { useApp } from "../ctx.jsx";
import { useLoad } from "../hooks.js";
import { Form, Modal } from "../components/Modal.jsx";
import Avatar from "../components/Avatar.jsx";
import InviteDialog from "../components/InviteDialog.jsx";
import { Page } from "../components/Page.jsx";
import Deliver from "../components/Deliver.jsx";
import { projectFields, cleanProject, coverStyle } from "./Projects.jsx";
import { Stars } from "./Profile.jsx";

function Comments({ taskId }) {
  const { t, user, toast } = useApp();
  const [text, setText] = useState("");
  const { data, reload } = useLoad(() => api(R.comments(taskId)), [taskId]);
  const act = (fn) => fn().then(reload).catch((e) => toast(e.message));
  const send = (e) => { e.preventDefault(); const x = text.trim(); if (x) act(async () => { await api(R.comments(taskId), "POST", { text: x }); setText(""); }); };
  const list = data?.comments || [];
  return (
    <>
      <h2>{t("comments")}</h2>
      {list.map((c) => (
        <div className="li" key={c.id}>
          <span><b>{c.user?.name}</b> <span className="mu">{day(c.createdAt)}</span><br />{c.text}</span>
          {(c.userId === user?.id || c.user?.id === user?.id) && <button className="btn g" onClick={() => act(() => api(R.comment(c.id), "DELETE"))}>×</button>}
        </div>
      ))}
      {data && !list.length && <span className="mu">{t("empty")}</span>}
      <form className="row" style={{ marginTop: 12 }} onSubmit={send}>
        <input style={{ flex: 1 }} value={text} onChange={(e) => setText(e.target.value)} placeholder={t("cw")} />
        <button className="btn">{t("send")}</button>
      </form>
    </>
  );
}

/** Bajarilgan ish uchun baho: rahbar va undan yuqori (ijrochining o'zi emas) */
function Rating({ task, role, onDone }) {
  const { t, user, toast } = useApp();
  const [score, setScore] = useState(5), [fb, setFb] = useState("");
  const canRate = task.status === "done" && task.assigneeId && task.assigneeId !== user.id && ["leader", "admin", "owner"].includes(role);
  if (task.rating) return <div style={{ margin: "8px 0" }}><span className="mu">{t("rating")}: </span><Stars v={task.rating.score} />{task.rating.feedback && <div className="mu">“{task.rating.feedback}”</div>}</div>;
  if (!canRate) return null;
  const send = async () => { try { await api(`/tasks/${task.id}/rating`, "POST", { score, feedback: fb }); toast(t("saved")); onDone(); } catch (e) { toast(e.message); } };
  return (
    <div className="card" style={{ margin: "10px 0" }}>
      <div className="mu">{t("rate")}</div>
      <div className="row">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} className="rating" style={{ background: "none", border: 0, fontSize: 26, cursor: "pointer", opacity: n <= score ? 1 : 0.3 }} onClick={() => setScore(n)} aria-label={`${n}`}>★</button>)}</div>
      <input value={fb} onChange={(e) => setFb(e.target.value)} placeholder={t("feedback")} />
      <button type="button" className="btn" onClick={send}>{t("rate")}</button>
    </div>
  );
}

/** Loyiha a'zolarini tanlash (jamoa a'zolaridan) */
function ProjectMembers({ project, mem, onClose, onSaved, onInvite }) {
  const { t, toast } = useApp();
  const [sel, setSel] = useState(project.memberIds || []), [busy, setBusy] = useState(false);
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const save = async () => { setBusy(true); try { await api(`/projects/${project.id}`, "PATCH", { memberIds: sel }); toast(t("saved")); onSaved(); onClose(); } catch (e) { toast(e.message); setBusy(false); } };
  return (
    <Modal onClose={onClose}>
      <h2>{t("projectMembers")}: {project.name}</h2>
      <div className="card" style={{ padding: 8, maxHeight: 340, overflowY: "auto" }}>
        {mem.map((m) => (
          <label key={m.id} className="list-item" style={{ color: "var(--tx)", fontWeight: 600 }}>
            <input type="checkbox" style={{ width: "auto", margin: 0 }} checked={sel.includes(m.id)} onChange={() => toggle(m.id)} />
            <Avatar user={m} size={36} dot /><span style={{ flex: 1 }}>{m.name}</span><span className="tag" style={{ margin: 0 }}>{m.role}</span>
          </label>
        ))}
      </div>
      <div className="row" style={{ marginTop: 16 }}>
        <button className="btn" disabled={busy} onClick={save}>{t("save")}</button>
        <button className="btn g" onClick={onInvite}>✉ {t("inviteNew")}</button>
        <button className="btn g" onClick={onClose}>{t("cancel")}</button>
      </div>
    </Modal>
  );
}

export default function Board() {
  const { pid } = useParams(), nav = useNavigate(), cover = useRef(null);
  const { t, tid, toast } = useApp();
  const [dlg, setDlg] = useState(null), [over, setOver] = useState(null);
  const [q, setQ] = useState(""), [fa, setFa] = useState(""), [fp, setFp] = useState("");
  const { data, err, loading, reload } = useLoad(async () => {
    const [p, tasks, tm] = await Promise.all([api(R.project(pid)), loadTasks(pid), tid ? api(R.team(tid)) : {}]);
    return { p: p.project, tasks, mem: tm.team?.members || [], role: tm.team?.myRole, team: tm.team };
  }, [pid, tid]);

  const p = data?.p, tasks = data?.tasks || [], mem = data?.mem || [], role = data?.role, team = data?.team;
  const shown = tasks.filter((x) => (!q || `${x.title} ${x.description || ""}`.toLowerCase().includes(q.toLowerCase())) && (!fa || x.assigneeId === fa) && (!fp || x.priority === fp));
  const who = (id) => mem.find((m) => m.id === id)?.name;
  const move = (id, status) => api(R.task(id), "PATCH", { status }).then(reload).catch((e) => toast(e.message));
  const delProject = () => window.confirm(t("sure")) && api(R.project(pid), "DELETE").then(() => nav("/app/projects")).catch((e) => toast(e.message));
  const upCover = async () => { const f = cover.current.files[0]; if (!f) return; const fd = new FormData(); fd.append("cover", f); try { await apiForm(`/projects/${pid}/cover`, fd); reload(); } catch (e) { toast(e.message); } cover.current.value = ""; };
  const rmCover = () => api(`/projects/${pid}/cover`, "DELETE").then(reload).catch((e) => toast(e.message));

  const taskFields = (k) => [
    { k: "title", l: t("title"), v: k?.title, required: true },
    { k: "description", l: t("desc"), v: k?.description, type: "area" },
    { k: "status", l: t("status"), v: k?.status || "todo", type: "select", o: STATUSES.map((s) => [s, t(s)]) },
    { k: "priority", l: t("prio"), v: k?.priority || "medium", type: "select", o: PRIORITIES.map((s) => [s, t(s)]) },
    { k: "assigneeId", l: t("who"), v: k?.assigneeId || "", type: "select", o: [["", t("none")], ...mem.map((m) => [m.id, m.name])] },
    { k: "dueDate", l: t("due"), v: day(k?.dueDate), type: "date" }
  ];
  const saveTask = (k) => async (v) => {
    const b = { ...v, dueDate: v.dueDate || null, assigneeId: v.assigneeId || null };
    k ? await api(R.task(k.id), "PATCH", b) : await api(R.ptasks(pid), "POST", b);
    reload();
  };
  const delTask = (k) => window.confirm(t("sure")) && api(R.task(k.id), "DELETE").then(() => { setDlg(null); reload(); }).catch((e) => toast(e.message));

  return (
    <Page err={err} loading={loading && !data}>
      {p && (
        <>
          <div style={{ position: "relative", marginBottom: 14 }}>
            <div style={{ ...coverStyle(p, 170), borderRadius: 16 }} />
            <div className="row" style={{ position: "absolute", right: 12, bottom: 8, margin: 0 }}>
              <input ref={cover} type="file" id="cv" accept="image/png,image/jpeg,image/gif,image/webp" style={{ display: "none" }} onChange={upCover} />
              <label htmlFor="cv" className="chip" style={{ background: "rgba(0,0,0,.55)", color: "#fff", borderColor: "transparent" }}>🖼 {t("uploadCover")}</label>
              {p.coverUrl && <button className="chip" style={{ background: "rgba(0,0,0,.55)", color: "#fff", borderColor: "transparent" }} onClick={rmCover}>{t("removeCover")}</button>}
            </div>
          </div>
          <div className="row">
            <button className="btn g" onClick={() => nav("/app/projects")}>← {t("back")}</button>
            <h1 style={{ margin: 0 }}>{p.name}</h1><span className="sp" />
            <button className="btn" onClick={() => setDlg({ kind: "task" })}>+ {t("newt")}</button>
            <button className="btn g" onClick={() => setDlg({ kind: "deliver" })}>📦 {t("deliver")}</button>
            <button className="btn g" onClick={() => setDlg({ kind: "project" })}>{t("edit")}</button>
            <button className="btn d" onClick={delProject}>{t("del")}</button>
          </div>
          <p className="mu">{p.description} {p.dueDate && `· ${t("due")}: ${day(p.dueDate)}`} · {p.stats?.progress || 0}%</p>
          <div className="bar" style={{ margin: "0 0 18px" }}><i style={{ width: `${p.stats?.progress || 0}%` }} /></div>
          <div className="row">
            <span className="mu">{t("projectMembers")}:</span>
            {(p.memberIds || []).map((id) => { const m = mem.find((x) => x.id === id); return m ? <Link key={id} to={`/app/u/${id}`} title={m.name}><Avatar user={m} size={36} dot /></Link> : null; })}
            {!(p.memberIds || []).length && <span className="mu">{t("noMembersProj")}</span>}
            <button className="chip" onClick={() => setDlg({ kind: "members" })}>+ {t("addToProject")}</button>
            {["owner", "admin"].includes(role) && <button className="chip" onClick={() => setDlg({ kind: "invite" })}>✉ {t("inviteNew")}</button>}
          </div>
          <div className="row">
            <input style={{ maxWidth: 240 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder={`🔍 ${t("search")}`} />
            <select style={{ width: "auto" }} value={fa} onChange={(e) => setFa(e.target.value)}><option value="">{t("who")}: {t("all")}</option>{mem.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
            <select style={{ width: "auto" }} value={fp} onChange={(e) => setFp(e.target.value)}><option value="">{t("prio")}: {t("all")}</option>{PRIORITIES.map((s) => <option key={s} value={s}>{t(s)}</option>)}</select>
            {(q || fa || fp) && <button className="btn g" onClick={() => { setQ(""); setFa(""); setFp(""); }}>×</button>}
            <span className="mu">{shown.length}/{tasks.length}</span>
          </div>
          <div className="cols">
            {STATUSES.map((s) => {
              const col = shown.filter((x) => x.status === s);
              return (
                <div key={s} data-s={s} className={`col ${over === s ? "over" : ""}`}
                  onDragOver={(e) => { e.preventDefault(); setOver(s); }} onDragLeave={() => setOver(null)}
                  onDrop={(e) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData("id"); if (id) move(id, s); }}>
                  <h3>{t(s)} · {col.length}</h3>
                  {col.map((k) => (
                    <div key={k.id} data-p={k.priority} className="task" draggable onDragStart={(e) => e.dataTransfer.setData("id", k.id)} onClick={() => setDlg({ kind: "task", task: k })}>
                      <div>{k.title}</div>
                      <span className={`tag ${k.priority}`}>{t(k.priority)}</span>
                      {k.dueDate && <span className={`tag ${isLate(k) ? "late" : ""}`}>{day(k.dueDate)}</span>}
                      {k.assigneeId && <span className="tag">{who(k.assigneeId)}</span>}
                      {k.rating && <span className="tag rating">★ {k.rating.score}</span>}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
          {dlg?.kind === "task" && (
            <Form key={dlg.task?.id || "new"} title={dlg.task ? t("edit") : t("newt")} fields={taskFields(dlg.task)} onClose={() => setDlg(null)} onSubmit={saveTask(dlg.task)}>
              {dlg.task && (
                <>
                  <Rating task={dlg.task} role={role} onDone={() => { setDlg(null); reload(); }} />
                  <div className="row" style={{ marginTop: 6 }}>
                    <button type="button" className="btn" onClick={() => nav("/app/ai", { state: { prompt: `${dlg.task.title}\n${dlg.task.description || ""}`.trim() } })}>✦ {t("askAi")}</button>
                    <button type="button" className="btn d" onClick={() => delTask(dlg.task)}>{t("del")}</button>
                  </div>
                  <Comments taskId={dlg.task.id} />
                </>
              )}
            </Form>
          )}
          {dlg?.kind === "project" && <Form title={t("edit")} fields={projectFields(t, p)} onClose={() => setDlg(null)} onSubmit={async (v) => { await api(R.project(pid), "PATCH", cleanProject(v)); reload(); }} />}
          {dlg?.kind === "members" && <ProjectMembers project={p} mem={mem} onClose={() => setDlg(null)} onSaved={reload} onInvite={() => setDlg({ kind: "invite" })} />}
          {dlg?.kind === "invite" && team && <InviteDialog team={team} projectId={p.id} projectName={p.name} onClose={() => setDlg(null)} onDone={reload} />}
          {dlg?.kind === "deliver" && <Deliver project={p} onClose={() => setDlg(null)} onChanged={reload} />}
        </>
      )}
    </Page>
  );
}
