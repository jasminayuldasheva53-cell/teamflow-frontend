import { useApp } from "../ctx.jsx";
import { usePresenceOf } from "../store/liveStore.js";

/** "в сети" yoki "12:34 da kirgan edi" */
export function presenceText(t, p) {
  if (p.online) return t("online");
  if (!p.lastSeenAt) return t("offline");
  const d = new Date(p.lastSeenAt), now = new Date(), hm = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  const same = d.toDateString() === now.toDateString();
  return t("seen").replace("{time}", same ? hm : `${d.toLocaleDateString([], { day: "2-digit", month: "2-digit" })} ${hm}`);
}
export default function Presence({ user }) {
  const { t } = useApp();
  const p = usePresenceOf(user);
  return <span className={p.online ? "on-txt" : "mu"} style={{ fontSize: 12 }}>{p.online && "● "}{presenceText(t, p)}</span>;
}
