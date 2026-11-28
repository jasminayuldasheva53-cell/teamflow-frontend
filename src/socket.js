import { io } from "socket.io-client";
import { API_ORIGIN } from "./api.js";

let s = null, tok = null;
export function connectSocket(token) {
  if (s && tok === token) return s;
  s?.disconnect();
  tok = token;
  s = io(API_ORIGIN || undefined, { auth: { token }, transports: ["websocket", "polling"] });
  return s;
}
export const getSocket = () => s;
export function disconnectSocket() { s?.disconnect(); s = null; tok = null; }
/** Javobni kutadigan emit */
export const emitAck = (ev, payload) => new Promise((res) => (s ? s.emit(ev, payload, res) : res({ ok: false, error: "offline" })));
