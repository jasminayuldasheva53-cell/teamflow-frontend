import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, R } from "../api.js";
import { useApp } from "../ctx.jsx";
import { useLoad } from "../hooks.js";
import { Form } from "../components/Modal.jsx";
import InviteDialog from "../components/InviteDialog.jsx";
import { Page } from "../components/Page.jsx";
import Avatar from "../components/Avatar.jsx";
import Presence from "../components/Presence.jsx";

const ASSIGN = ["admin", "leader", "member"];

export default function Team() {
  const { t, user, tid, pickTeam, loadTeams, toast } = useApp();
  const [dlg, setDlg] = useState(null);
  const { data, err, loading, reload } = useLoad(async () => {
    const mine = await api("/invitations");
    if (!tid) return { mine: mine.invitations };
    const tm = (await api(R.team(tid))).team;
    const pend = ["owner", "admin"].includes(tm.myRole) ? (await api(`/teams/${tid}/invitations`)).invitations : [];
    return { tm, pend, mine: mine.invitations };
  }, [tid]);
  const tm = data?.tm, adm = ["owner", "admin"].includes(tm?.myRole);
  const act = (fn) => async () => { try { await fn(); reload(); } catch (e) { toast(e.message); } };
  const created = async (d) => { await loadTeams(); pickTeam(d.team?.id); };
  const respond = (inv, yes) => act(async () => { const d = await api(`/invitations/${inv.id}/${yes ? "accept" : "decline"}`, "POST"); if (yes) { await loadTeams(); pickTeam(d.team.id); } });
  const leave = () => window.confirm(t("sure")) && act(async () => { await api(R.leave(tid), "POST"); pickTeam(null); await loadTeams(); })();

  return (
    <Page title={tm?.name || t("teams")} err={err} loading={loading && !data}
      actions={<>
        {adm && <button className="btn" onClick={() => setDlg("invite")}>+ {t("addm")}</button>}
        <button className="btn" onClick={() => setDlg("new")}>+ {t("nteam")}</button>
        <button className="btn g" onClick={() => setDlg("join")}>{t("join")}</button>
        {tm && tm.myRole !== "owner" && <button className="btn d" onClick={leave}>{t("leave")}</button>}
      </>}>
      {!!data?.mine?.length && (<><h2>{t("myInvites")}</h2><div className="card">{data.mine.map((i) => (
        <div className="list-item" key={i.id} style={{ cursor: "default" }}><Avatar user={i.inviter} size={36} /><span style={{ flex: 1 }}><b>{i.inviter.name}</b> {t("invitedYou")} <b>{i.team.name}</b>{i.project && <> · 📁 <b>{i.project.name}</b></>}</span>
          <button className="btn" onClick={respond(i, true)}>{t("accept")}</button><button className="btn g" onClick={respond(i, false)}>{t("decline")}</button></div>))}</div></>)}
      {!tid && <p className="mu">{t("noteam")}</p>}
      {tm && (
        <>
          <p className="mu">{tm.description} {tm.inviteCode && <>· {t("code")}: <b>{tm.inviteCode}</b> <button className="chip" onClick={act(async () => { await api(`/teams/${tid}/invite-code`, "POST"); })}>↻</button></>}</p>
          <h2>{t("members")} · {tm.members.length}</h2>
          <div className="card">{tm.members.map((m) => {
            const canRole = tm.myRole === "owner" && m.role !== "owner" && m.id !== user.id, canKick = adm && m.role !== "owner" && m.id !== user.id && (m.role !== "admin" || tm.myRole === "owner");
            return (
              <div className="list-item" key={m.id} style={{ cursor: "default" }}><Avatar user={m} size={40} dot />
                <Link to={`/app/u/${m.id}`} style={{ flex: 1 }}><b>{m.name}</b> <span className="mu">#{m.uid} · {m.email}</span><br /><Presence user={m} /></Link>
                {canRole ? <select style={{ width: "auto", margin: 0 }} value={m.role} onChange={(e) => api(`/teams/${tid}/members/${m.id}`, "PATCH", { role: e.target.value }).then(reload).catch((x) => toast(x.message))}>{ASSIGN.map((r) => <option key={r}>{r}</option>)}</select> : <span className="tag">{m.role}</span>}
                {canKick && <button className="btn g" aria-label="remove" onClick={() => window.confirm(t("sure")) && act(() => api(`/teams/${tid}/members/${m.id}`, "DELETE"))()}>×</button>}
              </div>);
          })}</div>
          {!!data.pend?.length && (<><h2>{t("pending")}</h2><div className="card">{data.pend.map((i) => (
            <div className="list-item" key={i.id} style={{ cursor: "default" }}>{i.invitee ? <Avatar user={i.invitee} size={32} /> : <span className="chip">{i.kind === "email" ? "✉" : "🔗"}</span>}<span style={{ flex: 1 }}>{i.invitee?.name || i.email || t("kindLink")} <span className="mu">· {i.role}{i.project ? ` · ${i.project.name}` : ""}</span></span>
              <button className="btn g" onClick={act(() => api(`/invitations/${i.id}`, "DELETE"))}>{t("cancel")}</button></div>))}</div></>)}
        </>
      )}
      {dlg === "invite" && <InviteDialog team={tm} onClose={() => setDlg(null)} onDone={reload} />}
      {dlg === "new" && <Form title={t("nteam")} onClose={() => setDlg(null)} fields={[{ k: "name", l: t("title"), required: true }, { k: "description", l: t("desc"), type: "area" }]} onSubmit={async (v) => created(await api(R.teams, "POST", v))} />}
      {dlg === "join" && <Form title={t("join")} onClose={() => setDlg(null)} fields={[{ k: "inviteCode", l: t("code"), required: true }]} onSubmit={async (v) => created(await api(R.join, "POST", v))} />}
    </Page>
  );
}
