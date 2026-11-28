import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { FaGithub, FaGoogle } from "react-icons/fa";
import { api, apiForm, API_ORIGIN, R } from "../api.js";
import { useApp } from "../ctx.jsx";
import { useAuth } from "../store/authStore.js";
import LangBar from "../components/LangBar.jsx";

export default function Auth() {
  const { t, login, toast } = useApp();
  const [params] = useSearchParams(), nav = useNavigate();
  const [reg, setReg] = useState(params.get("mode") === "register");
  const [f, setF] = useState({ name: "", username: "", email: "", password: "", confirm: "" });
  const [busy, setBusy] = useState(false), [prov, setProv] = useState({ google: false, github: false });
  const file = useRef(null);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  useEffect(() => { api("/auth/oauth/providers").then(setProv).catch(() => {}); if (params.get("error")) toast(params.get("error")); }, []); // eslint-disable-line

  const submit = async (e) => {
    e.preventDefault();
    if (reg && f.password !== f.confirm) return toast(t("passMismatch"));
    setBusy(true);
    try {
      const body = reg ? { name: f.name.trim(), username: f.username.trim() || undefined, email: f.email.trim(), password: f.password } : { email: f.email.trim(), password: f.password };
      const d = await api(reg ? R.register : R.login, "POST", body);
      login(d);
      const photo = file.current?.files?.[0];
      if (reg && photo) { const fd = new FormData(); fd.append("avatar", photo); apiForm("/users/me/avatar", fd).then((r) => useAuth.getState().setUser(r.user)).catch((x) => toast(x.message)); }
      nav(params.get("next") || "/app", { replace: true });
    } catch (x) { toast(x.message); setBusy(false); }
  };
  const oauth = (p) => <a className="btn g" style={{ flex: 1, textAlign: "center" }} href={`${API_ORIGIN}/api/auth/oauth/${p}/start`}>{p === "google" ? <FaGoogle style={{ verticalAlign: -2 }} /> : <FaGithub style={{ verticalAlign: -2 }} />} {p === "google" ? "Google" : "GitHub"}</a>;

  return (
    <div className="auth">
      <LangBar />
      <video className="vid" src="/intro.mp4" muted loop autoPlay playsInline />
      <motion.form className="box" onSubmit={submit} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
        <Link to="/" className="logo"><i />FlowTeam</Link>
        <p className="mu">{t("tag")}</p>
        {(prov.google || prov.github) && <><p className="mu" style={{ margin: "0 0 6px" }}>{t("continueWith")}</p><div className="row">{prov.google && oauth("google")}{prov.github && oauth("github")}</div></>}
        {reg && <label>{t("name")}<input value={f.name} onChange={set("name")} autoComplete="name" required minLength={2} /></label>}
        {reg && <label>{t("username2")}<input value={f.username} onChange={set("username")} autoComplete="username" placeholder="ali.valiyev" /></label>}
        <label>{t("email")}<input type="email" value={f.email} onChange={set("email")} autoComplete="email" required /></label>
        <label>{t("pass")}<input type="password" value={f.password} onChange={set("password")} autoComplete={reg ? "new-password" : "current-password"} required /></label>
        {reg && <label>{t("confirmPass")}<input type="password" value={f.confirm} onChange={set("confirm")} autoComplete="new-password" required /></label>}
        {reg && <label>{t("photoOpt")}<input ref={file} type="file" accept="image/png,image/jpeg,image/gif,image/webp" /></label>}
        <button className="btn" style={{ width: "100%" }} disabled={busy}>{reg ? t("reg") : t("login")}</button>
        {!reg && <p style={{ textAlign: "center", margin: "10px 0 0" }}><Link to="/forgot" style={{ color: "var(--a)", fontSize: 13 }}>{t("forgot")}</Link></p>}
        <p className="mu" style={{ textAlign: "center" }}>
          {reg ? t("have") : t("noacc")}{" "}
          <a href="#" style={{ color: "var(--a)" }} onClick={(e) => { e.preventDefault(); setReg(!reg); }}>{reg ? t("login") : t("reg")}</a>
        </p>
      </motion.form>
    </div>
  );
}
