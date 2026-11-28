import { useEffect } from "react";
import { api } from "../api.js";
import { useApp } from "../ctx.jsx";
import { useAuth } from "../store/authStore.js";
import { useLive } from "../store/liveStore.js";
import { connectSocket } from "../socket.js";

/** Socket.IO ulanishi: "в сети" holati va bildirishnomalar (ko'rinmas komponent) */
export default function Realtime() {
  const { toast } = useApp();
  const token = useAuth((s) => s.token);
  useEffect(() => {
    if (!token) return undefined;
    const s = connectSocket(token), live = useLive.getState();
    const onP = (p) => live.setPresence(p.userId, { online: p.online, lastSeenAt: p.lastSeenAt });
    const onN = (n) => { useLive.getState().bump(); toast(n.message); };
    s.on("presence:update", onP); s.on("notification:new", onN);
    api("/notifications?limit=1").then((d) => live.setUnread(d.unreadCount)).catch(() => {});
    return () => { s.off("presence:update", onP); s.off("notification:new", onN); };
  }, [token, toast]);
  return null;
}
