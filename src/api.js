import axios from "axios";
import { useAuth } from "./store/authStore.js";

const http = axios.create({ baseURL: import.meta.env.VITE_API_URL || "/api", timeout: 30000 });
// Faol foydalanuvchining sessiyasi hech qachon "tugab" qolmasligi uchun: server yangi token bersa, almashtiramiz
http.interceptors.response.use((r) => { const t = r.headers?.["x-new-token"]; if (t) useAuth.getState().setToken(t); return r; });
http.interceptors.request.use((c) => {
  const token = localStorage.getItem("tf_token");
  if (token) c.headers.Authorization = `Bearer ${token}`;
  return c;
});

/* Backend yo'llari: faqat shu yerda. Faqat controllerlarda ko'rilgan yo'llar kiritilgan. */
export const R = {
  login: "/auth/login", register: "/auth/register", dash: "/dashboard",
  teams: "/teams", join: "/teams/join",
  team: (i) => `/teams/${i}`, tprojects: (i) => `/teams/${i}/projects`,
  members: (i) => `/teams/${i}/members`, leave: (i) => `/teams/${i}/leave`,
  project: (i) => `/projects/${i}`, ptasks: (i) => `/projects/${i}/tasks`,
  board: (i) => `/projects/${i}/board`, task: (i) => `/tasks/${i}`, comments: (i) => `/tasks/${i}/comments`, comment: (i) => `/comments/${i}`
};
export const STATUSES = ["todo", "in_progress", "review", "done"];
export const PRIORITIES = ["low", "medium", "high", "urgent"];

let onAuthFail = () => {};
export const setAuthFail = (f) => (onAuthFail = f);

const fail = (e) => {
  if (!e.response) throw new Error("Serverga ulanib bo'lmadi / Server unreachable");
  const j = e.response.data || {};
  if (e.response.status === 401 && localStorage.getItem("tf_token")) onAuthFail();
  throw new Error(j.message || (typeof j.error === "string" ? j.error : j.error?.message) || `HTTP ${e.response.status}`);
};

export async function api(url, method = "GET", data) {
  try { return (await http.request({ url, method, data })).data; } catch (e) { return fail(e); }
}

/** AI uzoq javob berishi mumkin, shuning uchun alohida timeout */
export async function aiChat(messages, lang) {
  try { return (await http.post("/ai/chat", { messages, lang }, { timeout: 125000 })).data; } catch (e) { return fail(e); }
}

export const day = (s) => (s ? String(s).slice(0, 10) : "");
export const isLate = (k) => k.dueDate && k.status !== "done" && new Date(k.dueDate) < new Date();

/** Backend javobidan tekis vazifalar ro'yxatini chiqaradi (massiv, {tasks}, {board:{status:[]}} yoki ustunlar) */
export function flatTasks(d) {
  if (Array.isArray(d)) return d.flatMap((x) => (Array.isArray(x?.tasks) ? x.tasks.map((t) => ({ status: x.status || x.id, ...t })) : [x]));
  if (Array.isArray(d?.tasks)) return d.tasks;
  const src = d?.board || d?.columns || d?.data || d || {};
  if (Array.isArray(src)) return flatTasks(src);
  return STATUSES.flatMap((s) => { const v = src[s]; return (Array.isArray(v) ? v : v?.tasks || []).map((t) => ({ status: s, ...t })); });
}
/** Avval kanban endpointi, bo'lmasa oddiy vazifalar ro'yxati */
export async function loadTasks(pid) {
  try { return flatTasks(await api(R.board(pid))); } catch { return flatTasks(await api(R.ptasks(pid))); }
}

/** Backend manzili (rasm va socket uchun). Dev'da proxy orqali "" bo'ladi */
export const API_ORIGIN = (() => { try { const u = import.meta.env.VITE_API_URL; return u && /^https?:/.test(u) ? new URL(u).origin : ""; } catch { return ""; } })();
export const assetUrl = (p) => (!p ? null : /^https?:/.test(p) ? p : API_ORIGIN + p);

/** Fayl yuklash (multipart) */
export async function apiForm(url, form, method = "POST") {
  try { return (await http.request({ url, method, data: form, timeout: 60000 })).data; } catch (e) { return fail(e); }
}

/** Fayl (ZIP va h.k.) yuklab olish: xato bo'lsa serverdagi xabarni ko'rsatadi */
export async function apiBlob(url) {
  try { return (await http.get(url, { responseType: "blob", timeout: 60000 })).data; }
  catch (e) {
    if (e.response?.data instanceof Blob) {
      let msg = `HTTP ${e.response.status}`;
      try { msg = JSON.parse(await e.response.data.text()).message || msg; } catch { /* ignore */ }
      throw new Error(msg);
    }
    return fail(e);
  }
}
