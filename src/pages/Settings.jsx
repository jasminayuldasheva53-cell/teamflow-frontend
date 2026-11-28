import { useRef, useState } from "react";
import { api, apiForm } from "../api.js";
import { ACCENTS, useApp } from "../ctx.jsx";
import { Page } from "../components/Page.jsx";
import Avatar from "../components/Avatar.jsx";

const Card = ({ title, children }) => <div className="card" style={{ marginBottom: 16 }}><h2 style={{ margin: "0 0 12px", fontSize: 17 }}>{title}</h2>{children}</div>;
const Switch = ({ on, onChange, label }) => (
  <label className="row" style={{ cursor: "pointer", color: "var(--tx)", fontSize: 14 }}>
    <input type="checkbox" style={{ width: "auto" }} checked={on} onChange={(e) => onChange(e.target.checked)} />{label}
  </label>
);

export default function Settings() {
  const { t, user, setUser, toast, lang, setLang, theme, setTheme, accent, setAccent } = useApp();
  const [f, setF] = useState({ name: user.name || "", username: user.username || "", bio: user.bio || "", position: user.position || "", skills: (user.skills || []).join(", ") });
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const fileRef = useRef(null);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const run = (fn) => async (e) => { e?.preventDefault?.(); try { await fn(); } catch (x) { toast(x.message); } };

  const saveProfile = run(async () => {
    const d = await api("/auth/me", "PATCH", { name: f.name, username: f.username, bio: f.bio, position: f.position, skills: f.skills.split(",").map((s) => s.trim()).filter(Boolean) });
    setUser(d.user); toast(t("saved"));
  });
  const savePrivacy = (k) => run(async () => setUser((await api("/auth/me", "PATCH", { settings: { [k]: !user.settings[k] } })).user));
  const photo = run(async () => {
    const file = fileRef.current.files[0]; if (!file) return;
    const fd = new FormData(); fd.append("avatar", file);
    setUser((await apiForm("/users/me/avatar", fd)).user); toast(t("saved")); fileRef.current.value = "";
  });
  const removePhoto = run(async () => setUser((await api("/users/me/avatar", "DELETE")).user));
  const changePass = run(async () => {
    if (pw.newPassword !== pw.confirm) throw new Error(t("passMismatch"));
    const d = await api("/auth/password", "POST", { currentPassword: pw.currentPassword, newPassword: pw.newPassword });
    localStorage.setItem("tf_token", d.token); toast(t("saved")); setPw({ currentPassword: "", newPassword: "", confirm: "" });
  });

  return (
    <Page title={t("settings")}>
      <Card title={t("profile")}>
        <div className="row"><Avatar user={user} size={72} />
          <div><input ref={fileRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={photo} style={{ display: "none" }} id="ph" />
            <label htmlFor="ph" className="btn" style={{ display: "inline-block" }}>{t("uploadPhoto")}</label>{" "}
            {user.avatarUrl && <button className="btn g" onClick={removePhoto}>{t("removePhoto")}</button>}</div></div>
        <form onSubmit={saveProfile} style={{ maxWidth: 520 }}>
          <label>{t("name")}<input value={f.name} onChange={set("name")} required minLength={2} /></label>
          <label>{t("username")}<input value={f.username} onChange={set("username")} placeholder="ali.valiyev" /></label>
          <label>{t("position")}<input value={f.position} onChange={set("position")} /></label>
          <label>{t("bio")}<textarea rows={3} value={f.bio} onChange={set("bio")} maxLength={300} /></label>
          <label>{t("skills")}<input value={f.skills} onChange={set("skills")} /></label>
          <button className="btn">{t("save")}</button>
        </form>
      </Card>
      <Card title={t("account")}>
        <p className="mu">{t("email")}: <b style={{ color: "var(--tx)" }}>{user.email}</b></p>
        <p className="mu">{t("myId")}: <b style={{ color: "var(--tx)" }}>#{user.uid}</b> <button className="chip" onClick={() => { navigator.clipboard?.writeText(user.uid); toast(t("copied")); }}>{t("copy")}</button></p>
        <form onSubmit={changePass} style={{ maxWidth: 420 }}>
          <label>{t("curPass")}<input type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} autoComplete="current-password" required /></label>
          <label>{t("newPass")}<input type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} autoComplete="new-password" required /></label>
          <label>{t("confirmPass")}<input type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" required /></label>
          <button className="btn">{t("changePass")}</button>
        </form>
      </Card>
      <Card title={t("privacy")}>
        <Switch on={user.settings.showOnline} onChange={savePrivacy("showOnline")} label={t("showOnline")} />
        <Switch on={user.settings.showLastSeen} onChange={savePrivacy("showLastSeen")} label={t("showSeen")} />
        <Switch on={user.settings.discoverable} onChange={savePrivacy("discoverable")} label={t("discoverable")} />
      </Card>
      <Card title={t("appearance")}>
        <div className="row"><span className="mu">{t("theme")}:</span>
          {["dark", "light"].map((v) => <button key={v} className={`btn ${theme === v ? "" : "g"}`} onClick={() => setTheme(v)}>{t(v)}</button>)}</div>
        <div className="row"><span className="mu">{t("accent")}:</span>
          {ACCENTS.map(([a, b]) => <button key={a} aria-label={a} onClick={() => setAccent(`${a}|${b}`)} style={{ width: 30, height: 30, borderRadius: "50%", border: accent === `${a}|${b}` ? "3px solid var(--tx)" : "2px solid var(--line)", background: `linear-gradient(135deg,${a},${b})`, cursor: "pointer" }} />)}</div>
        <div className="row"><span className="mu">{t("language")}:</span>
          {[["uz", "O'zbekcha"], ["ru", "Русский"], ["en", "English"]].map(([l, n]) => <button key={l} className={`btn ${lang === l ? "" : "g"}`} onClick={() => setLang(l)}>{n}</button>)}</div>
      </Card>
    </Page>
  );
}
