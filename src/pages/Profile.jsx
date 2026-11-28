import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import { useApp } from "../ctx.jsx";
import { useLoad } from "../hooks.js";
import { Page } from "../components/Page.jsx";
import Avatar from "../components/Avatar.jsx";
import Presence from "../components/Presence.jsx";

export const Stars = ({ v }) => <span className="rating">{v == null ? "—" : `${"★".repeat(Math.round(v))}${"☆".repeat(5 - Math.round(v))} ${v}`}</span>;

export default function Profile() {
  const { id } = useParams(), nav = useNavigate();
  const { t, user: me, toast } = useApp();
  const { data, err, loading, reload } = useLoad(() => api(`/users/${id}`), [id]);
  const u = data?.user, self = u && u.id === me.id;
  const act = (fn) => async () => { try { await fn(); reload(); } catch (e) { toast(e.message); } };
  const chat = async () => { try { const d = await api("/dm", "POST", { userId: u.id }); nav("/app/chat", { state: { dm: d.conversation.id } }); } catch (e) { toast(e.message); } };
  const f = u?.friendship;
  return (
    <Page loading={loading && !data} err={err}>
      {u && (
        <div className="card" style={{ maxWidth: 760 }}>
          <div className="row" style={{ alignItems: "flex-start", gap: 18 }}>
            <Avatar user={u} size={96} dot />
            <div style={{ flex: 1, minWidth: 200 }}>
              <h1 style={{ margin: 0 }}>{u.name}</h1>
              <div className="mu">{u.username && `@${u.username} · `}#{u.uid}{u.position && ` · ${u.position}`}</div>
              <div style={{ margin: "6px 0 12px" }}><Presence user={u} /></div>
              {!self && (
                <div className="row">
                  {f?.status === "accepted" && <button className="btn" onClick={chat}>{t("message")}</button>}
                  {!f && <button className="btn g" onClick={act(() => api("/friends/requests", "POST", { identifier: `#${u.uid}` }))}>{t("addFriend")}</button>}
                  {f?.status === "pending" && f.direction === "outgoing" && <span className="mu">⏳ {t("sendReq")} ✓</span>}
                  {f?.status === "pending" && f.direction === "incoming" && <button className="btn g" onClick={act(() => api(`/friends/requests/${f.id}/accept`, "POST"))}>{t("accept")}</button>}
                  {f?.status === "accepted" && <button className="btn g" onClick={act(() => api(`/friends/${u.id}`, "DELETE"))}>{t("unfriend")}</button>}
                </div>
              )}
            </div>
          </div>
          {u.bio && <p>{u.bio}</p>}
          {!!u.skills?.length && <div style={{ marginBottom: 12 }}>{u.skills.map((s) => <span className="tag" key={s}>{s}</span>)}</div>}
          <div className="cards" style={{ marginTop: 12 }}>
            <div className="card stat"><b>{u.stats.completedTasks}</b><span className="mu">{t("completedTasks")}</span></div>
            <div className="card stat"><b>{u.stats.openTasks}</b><span className="mu">{t("openTasks")}</span></div>
            <div className="card stat"><b>{u.stats.projects}</b><span className="mu">{t("projects")}</span></div>
            <div className="card"><div className="mu">{t("rating")} ({u.stats.rating.count})</div><Stars v={u.stats.rating.average} /></div>
          </div>
          {!!u.teams?.length && <p className="mu" style={{ marginTop: 14 }}>{t("sharedTeams")}: {u.teams.map((x) => x.name).join(", ")}</p>}
          <p className="mu">{t("memberSince")}: {String(u.createdAt).slice(0, 10)}{u.email && ` · ${u.email}`}</p>
        </div>
      )}
    </Page>
  );
}
