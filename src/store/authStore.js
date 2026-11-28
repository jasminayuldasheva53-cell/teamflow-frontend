import { create } from "zustand";

const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* ignore */ } };

export const useAuth = create((set) => ({
  token: read("tf_token"),
  user: JSON.parse(read("tf_user") || "null"),
  login: ({ token, user }) => { write("tf_token", token); write("tf_user", JSON.stringify(user)); set({ token, user }); },
  setUser: (user) => { write("tf_user", JSON.stringify(user)); set({ user }); },
  setToken: (token) => { write("tf_token", token); set({ token }); },
  logout: () => { write("tf_token"); write("tf_user"); set({ token: null, user: null }); }
}));
