import { useRef } from "react";
import { api, apiBlob, apiForm } from "../api.js";
import { useApp } from "../ctx.jsx";
import { useLoad } from "../hooks.js";
import { Modal } from "./Modal.jsx";

/** Tayyor loyiha: fayllar, ZIP, jonli ko'rish, GitHub va Netlify'ga joylash */
export default function Deliver({ project, onClose, onChanged }) {
  const { t, toast } = useApp(), file = useRef(null);
  const { data, reload } = useLoad(() => api(`/projects/${project.id}/deliverable`), [project.id]);
  const d = data, run = (fn) => async () => { try { await fn(); } catch (e) { toast(e.message); } };
  const upload = run(async () => {
    const fs = file.current.files; if (!fs.length) return;
    const fd = new FormData(); [...fs].forEach((f) => fd.append("files", f)); await apiForm(`/projects/${project.id}/files`, fd); file.current.value = ""; reload();
  });
  const zip = run(async () => {
    const blob = await apiBlob(`/projects/${project.id}/export`), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `${project.name}.zip`; a.click(); URL.revokeObjectURL(a.href);
  });
  const live = run(async () => { const r = await api(`/projects/${project.id}/live-link`, "POST"); window.open(r.url, "_blank", "noopener"); });
  const deploy = (target) => run(async () => {
    const r = await api(`/projects/${project.id}/deploy`, "POST", { targets: [target] });
    r.results.forEach((x) => toast(x.status === "ok" ? `${x.target}: ${x.url || "OK"}` : `${x.target}: ${x.error}`)); reload();
  });
  const auto = run(async (v) => { await api(`/projects/${project.id}`, "PATCH", { autoPublish: !d.autoPublish }); reload(); onChanged?.(); void v; });
  return (
    <Modal onClose={onClose}>
      <h2 style={{ marginTop: 0 }}>{t("deliver")}: {project.name}</h2>
      <div className="row"><input ref={file} type="file" multiple style={{ maxWidth: 260 }} /><button className="btn" onClick={upload}>{t("upload")}</button></div>
      <div className="card" style={{ marginBottom: 12 }}>
        {(d?.files || []).map((f) => <div className="li" key={f.id}><span>{f.name}</span><span className="mu">{Math.max(1, Math.round(f.size / 1024))} KB</span></div>)}
        {d && !d.files.length && <span className="mu">{t("noFiles")}</span>}
      </div>
      <div className="row"><button className="btn" onClick={zip} disabled={!d?.files.length}>⬇ {t("zip")}</button><button className="btn g" onClick={live} disabled={!d?.files.length}>▶ {t("live")}</button></div>
      {d?.canDeploy && (
        <>
          <div className="row">
            <button className="btn g" onClick={deploy("github")} disabled={!d.integrations.github || !d.files.length} title={!d.integrations.github ? t("notCfg") : ""}>GitHub {!d.integrations.github && "·"} {!d.integrations.github && t("notCfg")}</button>
            <button className="btn g" onClick={deploy("netlify")} disabled={!d.integrations.netlify || !d.files.length} title={!d.integrations.netlify ? t("notCfg") : ""}>Netlify {!d.integrations.netlify && "·"} {!d.integrations.netlify && t("notCfg")}</button>
          </div>
          <label className="row" style={{ cursor: "pointer", fontSize: 14 }}><input type="checkbox" style={{ width: "auto" }} checked={d.autoPublish} onChange={auto} />{t("autoPub")}</label>
          {!!d.deploys.length && <><h3 style={{ margin: "8px 0" }}>{t("history")}</h3><div className="card">{d.deploys.slice(0, 6).map((x) => (
            <div className="li" key={x.id}><span>{x.status === "ok" ? "✅" : "❌"} {x.target}</span><span style={{ textAlign: "right" }}>{x.url ? <a href={x.url} target="_blank" rel="noreferrer" style={{ color: "var(--a)" }}>{x.url}</a> : <span className="late">{x.error}</span>}<br /><span className="mu">{String(x.at).slice(0, 16).replace("T", " ")}</span></span></div>))}</div></>}
        </>
      )}
      <div className="row" style={{ marginTop: 12 }}><button className="btn g" onClick={onClose}>{t("cancel")}</button></div>
    </Modal>
  );
}
