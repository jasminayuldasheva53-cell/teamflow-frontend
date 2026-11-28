import { useEffect } from "react";
import { api } from "../api.js";
import { useApp } from "../ctx.jsx";
import { useLoad } from "../hooks.js";
import { useLive } from "../store/liveStore.js";
import { getSocket } from "../socket.js";
import { Page } from "../components/Page.jsx";

export default function Notifications() {
  const { t, toast, loadTeams } = useApp();
  const { data, err, loading, reload } = useLoad(() => api("/notifications?limit=50"), []);
  useEffect(() => { useLive.getState().setUnread(data?.unreadCount ?? 0); }, [data]);
  useEffect(() => { const s = getSocket(); s?.on("notification:new", reload); return () => s?.off("notification:new", reload); }, [reload]);
  const act = (fn) => async () => { try { await fn(); reload(); } catch (e) { toast(e.message); } };
  const respond = (n, yes) => act(async () => { await api(`/invitations/${n.entityId}/${yes ? "accept" : "decline"}`, "POST"); if (yes) await loadTeams(); await api(`/notifications/${n.id}/read`, "POST"); });
  const list = data?.notifications || [];
  return (
    <Page title={t("notifications")} err={err} loading={loading && !data}
      actions={<><button className="btn g" onClick={act(() => api("/notifications/read-all", "POST"))}>{t("markAll")}</button><button className="btn g" onClick={act(() => api("/notifications", "DELETE"))}>{t("clearRead")}</button></>}>
      <div className="card">{list.map((n) => (
        <div className="li" key={n.id} style={{ opacity: n.read ? 0.6 : 1, alignItems: "center" }}>
          <span onClick={act(() => api(`/notifications/${n.id}/read`, "POST"))} style={{ cursor: "pointer", flex: 1 }}>{!n.read && <b style={{ color: "var(--a)" }}>● </b>}{n.message}<br /><span className="mu">{String(n.createdAt).slice(0, 16).replace("T", " ")}</span></span>
          {n.type === "team_invitation" && !n.read && <><button className="btn" onClick={respond(n, true)}>{t("accept")}</button> <button className="btn g" onClick={respond(n, false)}>{t("decline")}</button></>}
          <button className="btn g" aria-label="x" onClick={act(() => api(`/notifications/${n.id}`, "DELETE"))}>×</button>
        </div>))}
        {!list.length && <span className="mu">{t("noNotes")}</span>}</div>
    </Page>
  );
}
