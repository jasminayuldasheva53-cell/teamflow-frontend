import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useApp } from "../ctx.jsx";
import { useLoad } from "../hooks.js";
import { Page } from "../components/Page.jsx";
import Avatar from "../components/Avatar.jsx";
import Presence from "../components/Presence.jsx";

function People({ onChanged }) {
  const { t, toast } = useApp();
  const [q, setQ] = useState(""), [qs, setQs] = useState(""), [page, setPage] = useState(1), [list, setList] = useState([]), [meta, setMeta] = useState(null), [busy, setBusy] = useState(false);
  useEffect(() => { const h = setTimeout(() => { setQs(q); setPage(1); }, 300); return () => clearTimeout(h); }, [q]);
  const load = (p, replace) => { setBusy(true); api(`/users/directory?page=${p}&limit=18&q=${encodeURIComponent(qs)}`).then((d) => { setList((l) => (replace ? d.users : [...l, ...d.users])); setMeta(d.meta); }).catch((e) => toast(e.message)).finally(() => setBusy(false)); };
  useEffect(() => { load(page, page === 1); }, [qs, page]); // eslint-disable-line
  const act = (fn) => async () => { try { await fn(); load(1, true); setPage(1); onChanged(); } catch (e) { toast(e.message); } };
  return (
    <>
      <div className="row"><input style={{ maxWidth: 420 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder={`🔍 ${t("searchPeople")}`} />{meta && <span className="mu">{meta.total}</span>}</div>
      <div className="cards" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,290px),1fr))" }}>
        {list.map((u) => (
          <div className="card" key={u.id} style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <Avatar user={u} size={56} dot />
            <div style={{ flex: 1, minWidth: 0 }}>
              <Link to={`/app/u/${u.id}`}><b className="ellipsis" style={{ fontSize: 17 }}>{u.name}</b></Link>
              <div className="mu ellipsis" style={{ fontSize: 13 }}>{u.username ? `@${u.username} · ` : ""}#{u.uid}</div>
              <Presence user={u} />
              <div style={{ marginTop: 8 }}>
                {!u.friendship && <button className="btn" style={{ padding: "7px 14px", fontSize: 13 }} onClick={act(() => api("/friends/requests", "POST", { identifier: `#${u.uid}` }))}>+ {t("addFriend")}</button>}
                {u.friendship?.status === "pending" && u.friendship.direction === "outgoing" && <span className="tag" style={{ margin: 0 }}>⏳ {t("pendingShort")}</span>}
                {u.friendship?.status === "pending" && u.friendship.direction === "incoming" && <button className="btn" style={{ padding: "7px 14px", fontSize: 13 }} onClick={act(() => api(`/friends/requests/${u.friendship.id}/accept`, "POST"))}>{t("accept")}</button>}
                {u.friendship?.status === "accepted" && <span className="tag low" style={{ margin: 0 }}>✓ {t("friends")}</span>}
              </div>
            </div>
          </div>))}
      </div>
      {!list.length && !busy && <p className="mu">{t("empty")}</p>}
      {meta && meta.page < meta.pages && <div className="row" style={{ marginTop: 18 }}><button className="btn g" disabled={busy} onClick={() => setPage(page + 1)}>{t("loadMore")}</button></div>}
    </>
  );
}

export default function Friends() {
  const { t, user, toast } = useApp(), nav = useNavigate();
  const { data, err, loading, reload } = useLoad(() => api("/friends"), []);
  const [tab, setTab] = useState("friends"), [q, setQ] = useState(""), [found, setFound] = useState(null);
  const run = (fn) => async () => { try { await fn(); reload(); } catch (e) { toast(e.message); } };
  const find = async (e) => {
    e.preventDefault(); setFound(null);
    try { const d = await api(`/users/lookup?identifier=${encodeURIComponent(q.trim())}`); setFound(d.exists ? d : { missing: true }); } catch (x) { toast(x.message); }
  };
  const chat = async (id) => { try { nav("/app/chat", { state: { dm: (await api("/dm", "POST", { userId: id })).conversation.id } }); } catch (e) { toast(e.message); } };
  const d = data || { friends: [], incoming: [], outgoing: [] };
  const isFriend = (id) => d.friends.some((f) => f.id === id), isPending = (id) => d.outgoing.some((r) => r.to.id === id);
  return (
    <Page title={t("friends")} err={err} loading={loading && !data}>
      <div className="row" style={{ gap: 8 }}>
        <button className={`btn ${tab === "friends" ? "" : "g"}`} onClick={() => setTab("friends")}>{t("friends")} · {d.friends.length}{d.incoming.length ? ` (+${d.incoming.length})` : ""}</button>
        <button className={`btn ${tab === "people" ? "" : "g"}`} onClick={() => setTab("people")}>{t("people")}</button>
      </div>
      {tab === "people" ? <People onChanged={reload} /> : (
        <>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="mu">{t("myId")}</div>
            <div className="row"><b style={{ fontSize: 28, letterSpacing: 1, fontFamily: "var(--display)" }}>#{user.uid}</b>
              <button className="chip" onClick={() => { navigator.clipboard?.writeText(user.uid); toast(t("copied")); }}>{t("copy")}</button></div>
            <form className="row" onSubmit={find} style={{ marginTop: 10 }}>
              <input style={{ maxWidth: 380 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="email · @username · #1234567" required />
              <button className="btn">{t("find")}</button>
            </form>
            {found?.missing && <p className="mu">{t("notFound")}</p>}
            {found?.user && (
              <div className="list-item" style={{ cursor: "default" }}><Avatar user={found.user} size={46} dot />
                <div style={{ flex: 1 }}><Link to={`/app/u/${found.user.id}`}><b>{found.user.name}</b></Link> <span className="mu">#{found.user.uid}</span><br /><Presence user={found.user} /></div>
                {!found.isSelf && !isFriend(found.user.id) && !isPending(found.user.id) && <button className="btn" onClick={async () => { try { await api("/friends/requests", "POST", { identifier: `#${found.user.uid}` }); toast(t("inviteSent")); setFound(null); reload(); } catch (e) { toast(e.message); } }}>{t("sendReq")}</button>}
                {isPending(found.user.id) && <span className="tag">⏳ {t("pendingShort")}</span>}{isFriend(found.user.id) && <span className="tag low">✓ {t("friends")}</span>}
              </div>
            )}
          </div>
          {!!d.incoming.length && <><h2>{t("incoming")}</h2><div className="card">{d.incoming.map((r) => (
            <div className="list-item" key={r.id} style={{ cursor: "default" }}><Avatar user={r.from} size={42} /><Link to={`/app/u/${r.from.id}`} style={{ flex: 1 }}><b>{r.from.name}</b> <span className="mu">#{r.from.uid}</span></Link>
              <button className="btn" onClick={run(() => api(`/friends/requests/${r.id}/accept`, "POST"))}>{t("accept")}</button>
              <button className="btn g" onClick={run(() => api(`/friends/requests/${r.id}/decline`, "POST"))}>{t("decline")}</button></div>))}</div></>}
          {!!d.outgoing.length && <><h2>{t("outgoing")}</h2><div className="card">{d.outgoing.map((r) => (
            <div className="list-item" key={r.id} style={{ cursor: "default" }}><Avatar user={r.to} size={42} /><span style={{ flex: 1 }}><b>{r.to.name}</b> <span className="mu">#{r.to.uid}</span></span>
              <button className="btn g" onClick={run(() => api(`/friends/requests/${r.id}`, "DELETE"))}>{t("cancel")}</button></div>))}</div></>}
          <h2>{t("friends")} · {d.friends.length}</h2>
          <div className="card">{d.friends.map((f) => (
            <div className="list-item" key={f.id} style={{ cursor: "default" }}><Avatar user={f} size={48} dot />
              <Link to={`/app/u/${f.id}`} style={{ flex: 1 }}><b style={{ fontSize: 16 }}>{f.name}</b> <span className="mu">#{f.uid}</span><br /><Presence user={f} /></Link>
              <button className="btn" onClick={() => chat(f.id)}>{t("message")}</button>
              <button className="btn g" onClick={() => window.confirm(t("sure")) && run(() => api(`/friends/${f.id}`, "DELETE"))()}>{t("unfriend")}</button></div>))}
            {!d.friends.length && <span className="mu">{t("noFriends")}</span>}</div>
        </>
      )}
    </Page>
  );
}
