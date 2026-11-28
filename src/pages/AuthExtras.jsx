import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import { useApp } from "../ctx.jsx";
import { useAuth } from "../store/authStore.js";
import LangBar from "../components/LangBar.jsx";

const Shell = ({ title, children }) => {
  return (
    <div className="auth"><LangBar />
      <form className="box" onSubmit={(e) => e.preventDefault()}>
        <Link to="/" className="logo"><i />FlowTeam</Link><h2 style={{ margin: "14px 0 8px" }}>{title}</h2>{children}
      </form>
    </div>
  );
};

export function Forgot() {
  const { t, toast } = useApp();
  const [email, setEmail] = useState(""), [sent, setSent] = useState(false);
  const go = async () => { try { await api("/auth/forgot", "POST", { email }); setSent(true); } catch (e) { toast(e.message); } };
  return (
    <Shell title={t("resetPass")}>
      {sent ? <p className="mu">{t("linkSent")}</p> : <><label>{t("email")}<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label><button className="btn" style={{ width: "100%" }} onClick={go}>{t("sendLink")}</button></>}
      <p style={{ textAlign: "center" }}><Link to="/login" style={{ color: "var(--a)" }}>← {t("login")}</Link></p>
    </Shell>
  );
}
export function ResetPassword() {
  const { t, toast } = useApp(), nav = useNavigate();
  const [params] = useSearchParams(), [p, setP] = useState(""), [c, setC] = useState("");
  const go = async () => {
    if (p !== c) return toast(t("passMismatch"));
    try { await api("/auth/reset", "POST", { token: params.get("token"), password: p }); toast(t("saved")); nav("/login"); } catch (e) { toast(e.message); }
  };
  return (
    <Shell title={t("resetPass")}>
      <label>{t("newPass")}<input type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete="new-password" /></label>
      <label>{t("confirmPass")}<input type="password" value={c} onChange={(e) => setC(e.target.value)} autoComplete="new-password" /></label>
      <button className="btn" style={{ width: "100%" }} onClick={go}>{t("save")}</button>
    </Shell>
  );
}
/** Google/GitHub'dan qaytgach: token # dan keyin keladi */
export function OAuthCallback() {
  const { login, toast } = useApp(), nav = useNavigate();
  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
    window.history.replaceState(null, "", window.location.pathname);
    if (!token) return nav("/login", { replace: true });
    login({ token, user: null });
    api("/auth/me").then((d) => { useAuth.getState().setUser(d.user); nav("/app", { replace: true }); }).catch((e) => { toast(e.message); useAuth.getState().logout(); nav("/login", { replace: true }); });
  }, []); // eslint-disable-line
  return <div className="load">…</div>;
}
/** Taklif havolasi: /join/KOD */
export function JoinTeam() {
  const { code } = useParams(), loc = useLocation(), nav = useNavigate();
  const { t, user, toast, loadTeams, pickTeam } = useApp();
  const [info, setInfo] = useState(null);
  useEffect(() => { if (user) api(`/teams/by-code/${code}`).then((d) => setInfo(d.team)).catch((e) => setInfo({ error: e.message })); }, [code, user]);
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname)}`} replace />;
  const join = async () => { try { const d = await api("/teams/join", "POST", { inviteCode: code }); await loadTeams(); pickTeam(d.team.id); nav("/app/team", { replace: true }); } catch (e) { toast(e.message); } };
  return (
    <Shell title={t("joinTeamTitle")}>
      {!info && <p className="mu">…</p>}
      {info?.error && <p className="late">{info.error}</p>}
      {info?.name && <><h3 style={{ margin: 0 }}>{info.name}</h3><p className="mu">{info.description}</p><p className="mu">{info.memberCount} {t("members")} · {info.owner}</p>
        {info.alreadyMember ? <p className="on-txt">{t("already")}</p> : <button className="btn" style={{ width: "100%" }} onClick={join}>{t("joinNow")}</button>}
        <p style={{ textAlign: "center" }}><Link to="/app" style={{ color: "var(--a)" }}>{t("dash")}</Link></p></>}
    </Shell>
  );
}

/** Taklif havolasi: /invite/TOKEN (email yoki havola orqali yuborilgan taklif, ixtiyoriy ravishda loyihaga ulangan) */
export function InviteAccept() {
  const { token } = useParams(), loc = useLocation(), nav = useNavigate();
  const { t, user, toast, loadTeams, pickTeam } = useApp();
  const [inv, setInv] = useState(null), [busy, setBusy] = useState(false);
  useEffect(() => { if (user) api(`/invitations/token/${token}`).then((d) => setInv(d.invitation)).catch((e) => setInv({ error: e.message })); }, [token, user]);
  if (!user) return <Navigate to={`/login?mode=register&next=${encodeURIComponent(loc.pathname)}`} replace />;
  const ok = inv?.status === "pending";
  const accept = async () => { setBusy(true); try { const d = await api(`/invitations/token/${token}/accept`, "POST"); await loadTeams(); pickTeam(d.team.id); nav(d.project ? `/app/projects/${d.project.id}` : "/app/team", { replace: true }); } catch (e) { toast(e.message); setBusy(false); } };
  const decline = async () => { try { await api(`/invitations/token/${token}/decline`, "POST"); nav("/app", { replace: true }); } catch (e) { toast(e.message); } };
  return (
    <Shell title={t("inviteTitle2")}>
      {!inv && <p className="mu">…</p>}
      {inv?.error && <p className="late">{inv.error}</p>}
      {inv?.team && <>
        <h3 style={{ margin: 0 }}>{inv.team.name}</h3>
        {inv.project && <p style={{ margin: "6px 0" }}>📁 <b>{inv.project.name}</b></p>}
        <p className="mu">{inv.team.description}</p><p className="mu">{inv.inviter} · {inv.team.memberCount} {t("members")} · {inv.role}</p>
        {inv.alreadyMember ? <p className="on-txt">{t("already")}</p> : !ok ? <p className="late">{t("invBad")}</p> : (
          <div className="row"><button className="btn" disabled={busy} onClick={accept} style={{ flex: 1 }}>{t("acceptInvite")}</button><button className="btn g" onClick={decline}>{t("declineInvite")}</button></div>)}
        <p style={{ textAlign: "center" }}><Link to="/app" style={{ color: "var(--a)" }}>{t("dash")}</Link></p>
      </>}
    </Shell>
  );
}
