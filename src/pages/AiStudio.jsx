import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { FiSend, FiCopy, FiDownload, FiMaximize2, FiMonitor, FiSmartphone, FiRefreshCw, FiX, FiSave } from "react-icons/fi";
import { aiChat, api, R } from "../api.js";
import { useApp } from "../ctx.jsx";
import { Form } from "../components/Modal.jsx";

const HTMLISH = /<\/?(html|body|div|head|!doctype|svg|canvas)/i;
const FENCE = /```(?:html)?[ \t]*\n([\s\S]*?)(?:```|$)/gi;
export function extractHtml(text) {
  let last = null;
  for (const m of text.matchAll(FENCE)) if (HTMLISH.test(m[1])) last = m[1].trim();
  return last;
}
const STARTER = `<!doctype html>
<html lang="uz">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mening sahifam</title>
<style>body{font-family:system-ui;display:grid;place-items:center;height:100vh;margin:0;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff}button{padding:10px 18px;border:0;border-radius:10px;font-size:16px;cursor:pointer}</style></head>
<body><div style="text-align:center"><h1>Salom, FlowTeam!</h1><button onclick="this.textContent='Bosildi: '+(window.n=(window.n||0)+1)">Bos</button></div></body>
</html>`;

export default function AiStudio() {
  const { t, lang, toast, tid } = useApp(), loc = useLocation();
  const [msgs, setMsgs] = useState([]), [input, setInput] = useState(loc.state?.prompt || ""), [busy, setBusy] = useState(false);
  const [vi, setVi] = useState(-1), [tab, setTab] = useState("preview"), [mobile, setMobile] = useState(false), [full, setFull] = useState(false), [rev, setRev] = useState(0), [pane, setPane] = useState("chat");
  const [custom, setCustom] = useState(null), [live, setLive] = useState(null), [saveDlg, setSaveDlg] = useState(null);
  const end = useRef(null);

  const versions = useMemo(() => msgs.filter((m) => m.html).map((m) => m.html), [msgs]);
  const aiCode = versions[vi < 0 ? versions.length - 1 : vi] ?? null;
  const src = custom ?? aiCode; // foydalanuvchi o'zgartirgan kod AI kodidan ustun turadi
  useEffect(() => { const h = setTimeout(() => setLive(src), 250); return () => clearTimeout(h); }, [src]); // yozayotganda ko'rinish jonli yangilanadi
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);

  const send = async (text) => {
    const q = (text ?? input).trim(); if (!q || busy) return;
    const next = [...msgs, { role: "user", content: q }];
    setMsgs(next); setInput(""); setBusy(true);
    try {
      const d = await aiChat(next.slice(-20).map(({ role, content }) => ({ role, content })), lang);
      const html = extractHtml(d.reply);
      setMsgs([...next, { role: "assistant", content: d.reply, html, truncated: d.truncated }]);
      if (html) { setCustom(null); setVi(-1); setTab("preview"); setPane("preview"); }
    } catch (e) { toast(e.message); setMsgs(msgs); setInput(q); } finally { setBusy(false); }
  };
  const copy = () => navigator.clipboard?.writeText(src).then(() => toast(t("copied")));
  const download = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([src], { type: "text/html" })); a.download = "flowai.html"; a.click(); URL.revokeObjectURL(a.href); };
  const blank = () => { setCustom(STARTER); setTab("code"); setPane("preview"); };
  const openSave = async () => {
    if (!tid) return toast(t("noteam"));
    try { const ps = (await api(R.tprojects(tid))).projects; if (!ps.length) return toast(t("empty")); setSaveDlg(ps); } catch (e) { toast(e.message); }
  };

  let vn = 0;
  const bubble = (m, i) => {
    vn = msgs.slice(0, i).filter((x) => x.html).length;
    const text = m.role === "user" ? m.content : m.content.replace(FENCE, (all, code) => (HTMLISH.test(code) ? `\u0000${++vn}\u0000` : all));
    return text.split("\u0000").map((p, k) => (k % 2 ? <button key={k} className="tag" style={{ cursor: "pointer" }} onClick={() => { setVi(Number(p) - 1); setCustom(null); setTab("preview"); setPane("preview"); }}>📄 {t("version")} {p}</button> : <span key={k} style={{ whiteSpace: "pre-wrap" }}>{p}</span>));
  };
  const frame = live ? <iframe key={`${vi}-${versions.length}-${rev}`} title="preview" sandbox="allow-scripts allow-forms allow-modals" srcDoc={live} style={{ width: mobile && !full ? 390 : "100%", maxWidth: "100%", height: "100%", border: 0, borderRadius: 10, margin: "0 auto", display: "block", background: "#fff" }} /> : <div className="load">{t("noPrev")}</div>;

  return (
    <div className="flex flex-col gap-3" style={{ height: "calc(100vh - 90px)", minHeight: 480 }}>
      <div className="flex gap-2 lg:hidden">{["chat", "preview"].map((p) => <button key={p} className={`btn ${pane === p ? "" : "g"}`} onClick={() => setPane(p)}>{t(p)}</button>)}</div>
      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[minmax(300px,2fr)_3fr]">
        <section className={`card flex min-h-0 flex-col ${pane === "chat" ? "" : "hidden lg:flex"}`} style={{ padding: 0 }}>
          <div className="min-h-0 flex-1 space-y-3 overflow-auto p-4">
            <div className="rounded-xl p-3 text-sm" style={{ background: "var(--bg2)" }}>✦ {t("aiHello")}</div>
            {!msgs.length && <div className="flex flex-wrap gap-2">{["aiQ1", "aiQ2", "aiQ3"].map((k) => <button key={k} className="btn g" onClick={() => send(t(k))}>{t(k)}</button>)}<button className="btn g" onClick={blank}>{t("blank")}</button></div>}
            {msgs.map((m, i) => (
              <div key={i} className="max-w-[92%] rounded-xl p-3 text-sm" style={m.role === "user" ? { marginLeft: "auto", background: "var(--a)", color: "#fff" } : { background: "var(--bg2)" }}>
                {bubble(m, i)}{m.truncated && <div className="late mt-2 text-xs">{t("truncated")}</div>}
              </div>
            ))}
            {busy && <div className="mu">✦ {t("aiThink")}</div>}
            <div ref={end} />
          </div>
          <form className="flex gap-2 border-t p-3" style={{ borderColor: "var(--line)" }} onSubmit={(e) => { e.preventDefault(); send(); }}>
            <textarea rows={2} style={{ margin: 0 }} value={input} placeholder={t("aiPh")} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
            <button className="btn" disabled={busy || !input.trim()} aria-label={t("send")}><FiSend /></button>
          </form>
        </section>
        <section className={`card flex min-h-0 flex-col ${pane === "preview" ? "" : "hidden lg:flex"} ${full ? "fixed inset-3 z-50" : ""}`} style={{ padding: 12, background: full ? "var(--bg2)" : undefined }}>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {[["preview", t("preview")], ["code", t("editor")]].map(([k, l]) => <button key={k} className={`btn ${tab === k ? "" : "g"}`} onClick={() => setTab(k)}>{l}</button>)}
            {versions.length > 1 && <select style={{ width: "auto", margin: 0 }} value={vi < 0 ? versions.length - 1 : vi} onChange={(e) => { setVi(Number(e.target.value)); setCustom(null); }}>{versions.map((_, i) => <option key={i} value={i}>{t("version")} {i + 1}</option>)}</select>}
            <span className="sp" />
            <button className="btn g" onClick={blank}>{t("blank")}</button>
            {src && <>
              <button className="btn g" title={mobile ? "Desktop" : "Mobile"} onClick={() => setMobile(!mobile)}>{mobile ? <FiMonitor /> : <FiSmartphone />}</button>
              <button className="btn g" title={t("reload")} onClick={() => setRev(rev + 1)}><FiRefreshCw /></button>
              <button className="btn g" title={t("copy")} onClick={copy}><FiCopy /></button>
              <button className="btn g" title={t("download")} onClick={download}><FiDownload /></button>
              <button className="btn g" title={t("saveProject")} onClick={openSave}><FiSave /></button>
              <button className="btn g" title={t("full")} onClick={() => setFull(!full)}>{full ? <FiX /> : <FiMaximize2 />}</button>
            </>}
          </div>
          <div className="min-h-0 flex-1 overflow-auto rounded-xl" style={{ background: "var(--bg)" }}>
            {tab === "preview" ? frame : (
              <div className="split">
                <textarea spellCheck={false} value={src ?? ""} placeholder={t("pasteHint")} onChange={(e) => setCustom(e.target.value)} style={{ margin: 0, height: "100%", fontFamily: "ui-monospace,Menlo,monospace", fontSize: 12, resize: "none" }} />
                <div style={{ minHeight: 0 }}>{frame}</div>
              </div>
            )}
          </div>
          <div className="mu mt-2 text-xs">🔒 {t("sandboxNote")}</div>
        </section>
      </div>
      {saveDlg && <Form title={t("saveProject")} onClose={() => setSaveDlg(null)} fields={[{ k: "projectId", l: t("projects"), v: saveDlg[0].id, type: "select", o: saveDlg.map((p) => [p.id, p.name]) }, { k: "name", l: t("title"), v: "index.html", required: true }]}
        onSubmit={async (v) => { await api(`/projects/${v.projectId}/files/text`, "POST", { name: v.name, content: src }); toast(t("saved")); }} />}
    </div>
  );
}
