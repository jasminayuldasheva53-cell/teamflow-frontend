import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useApp } from "../ctx.jsx";
import { Modal } from "./Modal.jsx";
import Avatar from "./Avatar.jsx";
import Presence from "./Presence.jsx";

const ASSIGN = ["admin", "leader", "member"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Ulashish tugmalari: Telegram, WhatsApp, SMS, Facebook, Instagram (nusxa + ochish), email, tizim ulashishi */
export function Share({ link, text }) {
  const { t, toast } = useApp(), e = encodeURIComponent, msg = `${text} ${link}`;
  const copy = () => navigator.clipboard?.writeText(link).then(() => toast(t("copied")));
  const items = [["Telegram", `https://t.me/share/url?url=${e(link)}&text=${e(text)}`], ["WhatsApp", `https://wa.me/?text=${e(msg)}`], ["SMS", `sms:?&body=${e(msg)}`], ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${e(link)}`], ["Email", `mailto:?subject=${e(text)}&body=${e(msg)}`]];
  return (
    <div>
      <div className="mu" style={{ margin: "10px 0 6px" }}>{t("shareVia")}</div>
      <div className="card" style={{ padding: 12, wordBreak: "break-all", fontSize: 13 }}>{link}</div>
      <div className="row" style={{ marginTop: 10 }}>
        {items.map(([n, href]) => <a key={n} className="chip" href={href} target="_blank" rel="noreferrer">{n}</a>)}
        <button type="button" className="chip" onClick={() => { copy(); window.open("https://www.instagram.com/direct/inbox/", "_blank", "noopener"); }}>Instagram</button>
        {navigator.share && <button type="button" className="chip" onClick={() => navigator.share({ title: text, text, url: link }).catch(() => {})}>⤴</button>}
        <button type="button" className="chip" onClick={copy}>{t("copyLink")}</button>
      </div>
    </div>
  );
}

/** Jamoaga yoki (projectId berilsa) loyihaga taklif: saytdagi odamga to'g'ridan-to'g'ri, emailga xat bilan, yoki havola orqali */
export default function InviteDialog({ team, projectId, projectName, onClose, onDone }) {
  const { t, toast } = useApp();
  const [id, setId] = useState(""), [role, setRole] = useState("member"), [look, setLook] = useState(null), [busy, setBusy] = useState(false), [res, setRes] = useState(null);
  const isMail = EMAIL.test(id.trim());
  useEffect(() => {
    if (id.trim().length < 3) return setLook(null);
    setLook("loading");
    const h = setTimeout(() => api(`/users/lookup?identifier=${encodeURIComponent(id.trim())}`).then(setLook).catch(() => setLook(null)), 400);
    return () => clearTimeout(h);
  }, [id]);
  const run = async (fn) => { setBusy(true); try { await fn(); } catch (e) { toast(e.message); } finally { setBusy(false); } };
  const send = () => run(async () => {
    const d = await api(`/teams/${team.id}/invitations`, "POST", { identifier: id.trim(), role, projectId });
    if (d.registered) { toast(d.added ? t("projectAdded") : t("inviteSent")); onDone?.(); onClose(); } else { setRes({ link: d.inviteLink, emailed: d.emailed }); onDone?.(); }
  });
  const makeLink = () => run(async () => {
    const d = await api(`/teams/${team.id}/invite-link`, "POST", { role, projectId, email: isMail ? id.trim() : undefined });
    setRes({ link: d.inviteLink, emailed: d.emailed }); onDone?.();
  });
  const canSend = look?.exists ? !look.isSelf : isMail;
  return (
    <Modal onClose={onClose}>
      <h2>{t("inviteTitle")}</h2>
      {projectName && <p className="mu" style={{ marginTop: -8 }}>{t("forProject")}: <b style={{ color: "var(--tx)" }}>{projectName}</b></p>}
      <label>{t("idHint")}<input autoFocus value={id} onChange={(e) => { setId(e.target.value); setRes(null); }} placeholder="email · @username · #1234567" /></label>
      {look === "loading" && <p className="mu">…</p>}
      {look?.exists && (
        <div className="list-item" style={{ cursor: "default" }}><Avatar user={look.user} size={44} dot />
          <div style={{ flex: 1 }}><b>{look.user.name}</b> <span className="mu">#{look.user.uid}</span><br /><span className="on-txt">✓ {t("exists")}</span> · <Presence user={look.user} /></div></div>
      )}
      {look && look !== "loading" && !look.exists && <p className="late" style={{ margin: "4px 0" }}>✗ {isMail ? t("missing") : t("notFound")}</p>}
      <label>{t("role")}<select value={role} onChange={(e) => setRole(e.target.value)}>{ASSIGN.map((r) => <option key={r} value={r} disabled={r === "admin" && team.myRole !== "owner"}>{r}</option>)}</select></label>
      <div className="row">
        <button className="btn" disabled={busy || !canSend} onClick={send}>{look?.exists ? t("sendInvite") : t("sendEmailInvite")}</button>
        <button className="btn g" disabled={busy} onClick={makeLink}>{t("createLink")}</button>
        <button className="btn g" onClick={onClose}>{t("cancel")}</button>
      </div>
      {res && (
        <div style={{ marginTop: 10 }}>
          <b className={res.emailed ? "on-txt" : "mu"}>{res.emailed ? `✓ ${t("emailedTo")}` : t("emailOff")}</b>
          <Share link={res.link} text={`${t("joinTeamTitle")}: ${team.name}${projectName ? ` / ${projectName}` : ""}`} />
        </div>
      )}
    </Modal>
  );
}
