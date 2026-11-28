import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { api } from "../api.js";
import { useApp } from "../ctx.jsx";
import { emitAck, getSocket } from "../socket.js";
import { Form } from "../components/Modal.jsx";
import Avatar from "../components/Avatar.jsx";
import Presence from "../components/Presence.jsx";

const hm = (iso) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
const EMOJI = ["👍", "❤️", "😂", "🔥", "🎉", "👀"];

export default function Chat() {
  const { t, user, toast } = useApp(), loc = useLocation();
  const [tab, setTab] = useState("dm");
  const [dms, setDms] = useState([]), [servers, setServers] = useState([]), [server, setServer] = useState(null);
  const [active, setActive] = useState(null); // { id, title, peer?, serverId? }
  const [msgs, setMsgs] = useState([]), [more, setMore] = useState(false), [text, setText] = useState(""), [reply, setReply] = useState(null);
  const [typing, setTyping] = useState({}), [q, setQ] = useState(""), [friends, setFriends] = useState([]), [dlg, setDlg] = useState(null), [pickFor, setPickFor] = useState(null);
  const end = useRef(null), lastTyping = useRef(0), activeRef = useRef(null);
  activeRef.current = active;

  const loadDms = useCallback(() => api("/dm").then((d) => setDms(d.conversations)).catch(() => {}), []);
  const loadServers = useCallback(() => api("/servers").then((d) => setServers(d.servers)).catch(() => {}), []);
  const loadServer = useCallback((id) => api(`/servers/${id}`).then((d) => setServer(d.server)).catch((e) => toast(e.message)), [toast]);
  useEffect(() => { loadDms(); loadServers(); }, [loadDms, loadServers]);

  const open = useCallback(async (c) => {
    const prev = activeRef.current; if (prev) emitAck("channel:leave", { channelId: prev.id });
    setActive(c); setMsgs([]); setReply(null); setPickFor(null);
    try {
      const d = await api(`/channels/${c.id}/messages?limit=50`); setMsgs(d.messages); setMore(d.hasMore);
      await emitAck("channel:join", { channelId: c.id }); api(`/channels/${c.id}/read`, "POST").then(() => { loadDms(); if (c.serverId) loadServer(c.serverId); });
    } catch (e) { toast(e.message); }
  }, [loadDms, loadServer, toast]);

  useEffect(() => { // boshqa sahifadan (profil, do'stlar) kelganda suhbatni ochish
    const id = loc.state?.dm; if (!id) return;
    api("/dm").then((d) => { const c = d.conversations.find((x) => x.id === id); if (c) { setDms(d.conversations); open({ id: c.id, title: c.user.name, peer: c.user, isFriend: c.isFriend }); } });
  }, [loc.state]); // eslint-disable-line

  useEffect(() => {
    const s = getSocket(); if (!s) return undefined;
    const onNew = (m) => { const a = activeRef.current; if (a && m.channelId === a.id) { setMsgs((l) => (l.some((x) => x.id === m.id) ? l : [...l, m])); if (m.userId !== user.id) api(`/channels/${a.id}/read`, "POST").catch(() => {}); } loadDms(); };
    const onUpd = (m) => setMsgs((l) => l.map((x) => (x.id === m.id ? m : x)));
    const onDel = ({ id }) => setMsgs((l) => l.filter((x) => x.id !== id));
    const onTyp = (p) => { if (activeRef.current?.id !== p.channelId) return; setTyping((x) => ({ ...x, [p.user.id]: p.user.name })); setTimeout(() => setTyping((x) => { const n = { ...x }; delete n[p.user.id]; return n; }), 3000); };
    const onAct = (p) => { if (p.serverId) { loadServers(); if (activeRef.current?.serverId === p.serverId || server?.id === p.serverId) loadServer(p.serverId); } else loadDms(); };
    s.on("message:new", onNew); s.on("message:update", onUpd); s.on("message:delete", onDel); s.on("typing", onTyp); s.on("channel:activity", onAct);
    return () => { s.off("message:new", onNew); s.off("message:update", onUpd); s.off("message:delete", onDel); s.off("typing", onTyp); s.off("channel:activity", onAct); };
  }, [user.id, loadDms, loadServers, loadServer, server?.id]);

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs.length, active?.id]);
  useEffect(() => { api("/friends").then((d) => setFriends(d.friends)).catch(() => {}); }, []); // suhbatni faqat do'stlar bilan boshlash mumkin

  const startDm = async (u) => { try { const d = await api("/dm", "POST", { userId: u.id }); setQ(""); await loadDms(); open({ id: d.conversation.id, title: u.name, peer: d.conversation.user, isFriend: true }); } catch (e) { toast(e.message); } };
  const send = async (e) => {
    e?.preventDefault(); const content = text.trim(); if (!content || !active) return;
    setText(""); const r = await emitAck("message:send", { channelId: active.id, content, replyTo: reply?.id });
    if (!r.ok) { try { await api(`/channels/${active.id}/messages`, "POST", { content, replyTo: reply?.id }); } catch (x) { toast(x.message); setText(content); } }
    setReply(null);
  };
  const onType = (v) => { setText(v); if (active && Date.now() - lastTyping.current > 2000) { lastTyping.current = Date.now(); emitAck("typing", { channelId: active.id }); } };
  const older = async () => { const d = await api(`/channels/${active.id}/messages?limit=50&before=${msgs[0].id}`); setMsgs((l) => [...d.messages, ...l]); setMore(d.hasMore); };
  const react = (m, emoji) => { setPickFor(null); api(`/messages/${m.id}/reactions`, "POST", { emoji }).catch((e) => toast(e.message)); };
  const edit = (m) => { const v = window.prompt(t("edit"), m.content); if (v?.trim()) api(`/messages/${m.id}`, "PATCH", { content: v }).catch((e) => toast(e.message)); };
  const del = (m) => { if (window.confirm(t("sure"))) api(`/messages/${m.id}`, "DELETE").catch((e) => toast(e.message)); };
  const typers = Object.values(typing);

  const sidebar = (
    <section className="card" style={{ padding: 8, overflowY: "auto", minHeight: 0 }}>
      <div className="row" style={{ margin: "4px 4px 8px" }}>
        {["dm", "servers"].map((k) => <button key={k} className={`btn ${tab === k ? "" : "g"}`} onClick={() => setTab(k)}>{t(k === "dm" ? "direct" : "servers")}</button>)}
      </div>
      {tab === "dm" ? (
        <>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`🔍 ${t("find")}`} style={{ margin: "0 4px 8px", width: "calc(100% - 8px)" }} />
          {dms.filter((c) => !q || c.user.name.toLowerCase().includes(q.toLowerCase())).map((c) => (
            <div key={c.id} className={`list-item ${active?.id === c.id ? "on" : ""}`} onClick={() => open({ id: c.id, title: c.user.name, peer: c.user, isFriend: c.isFriend })}>
              <Avatar user={c.user} size={44} dot />
              <div style={{ flex: 1, minWidth: 0 }}><b>{c.user.name}</b><div className="mu" style={{ fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.lastMessage?.content || "…"}</div></div>
              {c.unread > 0 && <span className="badge">{c.unread}</span>}
            </div>))}
          {friends.filter((f) => !dms.some((c) => c.user.id === f.id) && (!q || f.name.toLowerCase().includes(q.toLowerCase()))).length > 0 && <div className="mu" style={{ padding: "10px 12px 4px", fontSize: 12, textTransform: "uppercase", letterSpacing: ".08em" }}>{t("startChat")}</div>}
          {friends.filter((f) => !dms.some((c) => c.user.id === f.id) && (!q || f.name.toLowerCase().includes(q.toLowerCase()))).map((f) => (
            <div key={f.id} className="list-item" onClick={() => startDm(f)}><Avatar user={f} size={40} dot /><div><b>{f.name}</b><br /><span className="mu" style={{ fontSize: 12 }}>#{f.uid}</span></div></div>))}
          {!dms.length && !friends.length && <p className="mu" style={{ padding: 10 }}>{t("noFriendsChat")}</p>}
        </>
      ) : (
        <>
          <div className="row" style={{ margin: "0 4px 8px" }}><button className="btn" onClick={() => setDlg("new")}>+ {t("newServer")}</button><button className="btn g" onClick={() => setDlg("join")}>{t("joinServer")}</button></div>
          {servers.map((s) => (
            <div key={s.id}>
              <div className={`list-item ${server?.id === s.id ? "on" : ""}`} onClick={() => loadServer(s.id)}>
                <span className="ava" style={{ width: 36, height: 36, background: s.color, borderRadius: 10 }}>{s.name[0]}</span><b style={{ flex: 1 }}>{s.name}</b>{s.unread > 0 && <span className="badge">{s.unread}</span>}
              </div>
              {server?.id === s.id && server.channels.map((c) => (
                c.type === "text"
                  ? <div key={c.id} className={`list-item ${active?.id === c.id ? "on" : ""}`} style={{ paddingLeft: 30 }} onClick={() => open({ id: c.id, title: `# ${c.name}`, serverId: s.id })}># {c.name}{c.unread > 0 && <span className="badge" style={{ marginLeft: "auto" }}>{c.unread}</span>}</div>
                  : <div key={c.id} className="mu" style={{ padding: "6px 30px", fontSize: 13 }} title={t("voiceSoon")}>🔊 {c.name}{c.participants?.length ? ` (${c.participants.length})` : ""}</div>))}
              {server?.id === s.id && server.inviteLink && <div className="mu" style={{ padding: "4px 30px", fontSize: 12 }}>{t("code")}: <b>{server.inviteCode}</b> <button className="chip" onClick={() => { navigator.clipboard?.writeText(server.inviteLink); toast(t("copied")); }}>{t("copy")}</button></div>}
            </div>))}
        </>
      )}
    </section>
  );

  return (
    <div className="chat-grid" style={{ display: "grid", gridTemplateColumns: "minmax(260px,320px) 1fr", gap: 14, height: "calc(100vh - 90px)", minHeight: 460 }}>
      {sidebar}
      <section className="card" style={{ padding: 0, display: "flex", flexDirection: "column", minHeight: 0 }}>
        {!active ? <div className="load" style={{ margin: "auto" }}>{t("noChats")}</div> : (
          <>
            <div className="row" style={{ padding: "10px 14px", margin: 0, borderBottom: "1px solid var(--line)" }}>
              {active.peer && <Avatar user={active.peer} size={38} dot />}
              <div><b>{active.title}</b>{active.peer && <div><Presence user={active.peer} /></div>}</div>
            </div>
            <div className="msgs">
              {more && <button className="btn g" style={{ alignSelf: "center" }} onClick={older}>{t("loadOlder")}</button>}
              {msgs.map((m) => {
                const me = m.userId === user.id;
                return (
                  <div key={m.id} className={`msg ${me ? "me" : ""}`}>
                    {!me && <Avatar user={m.user} size={32} />}
                    <div>
                      <div className="bub">
                        {!me && !active.peer && <div style={{ fontWeight: 700, fontSize: 12, color: "var(--a)" }}>{m.user.name}</div>}
                        {m.reply && <div style={{ borderLeft: "3px solid var(--a)", paddingLeft: 8, marginBottom: 4, fontSize: 12, opacity: 0.85 }}><b>{m.reply.userName}</b><br />{m.reply.content}</div>}
                        {m.content}{m.editedAt && <span style={{ fontSize: 10, opacity: 0.7 }}> ✎</span>}
                      </div>
                      <div className="mu" style={{ fontSize: 11, display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", justifyContent: me ? "flex-end" : "flex-start" }}>
                        {hm(m.createdAt)}
                        {m.reactions.map((r) => <button key={r.emoji} className="chip" style={r.userIds.includes(user.id) ? { borderColor: "var(--a)" } : {}} onClick={() => react(m, r.emoji)}>{r.emoji} {r.count}</button>)}
                        <button className="chip" onClick={() => setPickFor(pickFor === m.id ? null : m.id)}>☺</button>
                        <button className="chip" onClick={() => setReply(m)}>↩</button>
                        {me && <><button className="chip" onClick={() => edit(m)}>✎</button><button className="chip" onClick={() => del(m)}>🗑</button></>}
                      </div>
                      {pickFor === m.id && <div className="row" style={{ margin: "4px 0" }}>{EMOJI.map((e) => <button key={e} className="chip" onClick={() => react(m, e)}>{e}</button>)}</div>}
                    </div>
                  </div>);
              })}
              <div ref={end} />
            </div>
            <div className="mu" style={{ padding: "0 14px", minHeight: 18, fontSize: 12 }}>{typers.length > 0 && `${typers.join(", ")} ${t("typing")}`}</div>
            {reply && <div className="row" style={{ margin: 0, padding: "4px 14px" }}><span className="mu" style={{ flex: 1 }}>↩ <b>{reply.user.name}</b>: {reply.content.slice(0, 60)}</span><button className="chip" onClick={() => setReply(null)}>×</button></div>}
            {active.peer && active.isFriend === false ? <div className="mu" style={{ padding: 16, textAlign: "center", borderTop: "1px solid var(--line)" }}>🔒 {t("notFriendsAnymore")}</div> : <form className="row" style={{ margin: 0, padding: 12, borderTop: "1px solid var(--line)" }} onSubmit={send}>
              <textarea rows={1} style={{ flex: 1, margin: 0, resize: "none" }} value={text} placeholder={t("writeMsg")} onChange={(e) => onType(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) send(e); }} />
              <button className="btn" disabled={!text.trim()}>{t("send")}</button>
            </form>}
          </>
        )}
      </section>
      {dlg === "new" && <Form title={t("newServer")} fields={[{ k: "name", l: t("title"), required: true }]} onClose={() => setDlg(null)} onSubmit={async (v) => { const d = await api("/servers", "POST", v); await loadServers(); setTab("servers"); setServer(d.server); }} />}
      {dlg === "join" && <Form title={t("joinServer")} fields={[{ k: "inviteCode", l: t("code"), required: true }]} onClose={() => setDlg(null)} onSubmit={async (v) => { const d = await api("/servers/join", "POST", v); await loadServers(); setTab("servers"); setServer(d.server); }} />}
    </div>
  );
}
