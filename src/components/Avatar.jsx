import { assetUrl } from "../api.js";
import { usePresenceOf } from "../store/liveStore.js";

const initials = (n = "?") => n.split(/\s+/).slice(0, 2).map((x) => x[0]?.toUpperCase()).join("") || "?";

/** Rasm yoki bosh harflar; dot=true bo'lsa "в сети" bo'lganda yashil nuqta */
export default function Avatar({ user, size = 36, dot = false }) {
  const p = usePresenceOf(user);
  const st = { width: size, height: size, fontSize: size * 0.4, background: user?.avatarColor || "#6366f1" };
  return (
    <span className="ava" style={{ ...st, display: "inline-block", position: "relative" }}>
      {user?.avatarUrl ? <img src={assetUrl(user.avatarUrl)} alt="" className="ava" style={{ width: size, height: size }} /> : <span className="ava" style={{ ...st, display: "grid" }}>{initials(user?.name)}</span>}
      {dot && p.online && <i className="dot" />}
    </span>
  );
}
