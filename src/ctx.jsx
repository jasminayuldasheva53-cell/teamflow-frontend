import { createContext, useCallback, useContext, useEffect, useState } from "react";
import hot from "react-hot-toast";
import { T } from "./i18n.js";
import { api, R, setAuthFail } from "./api.js";
import { useAuth } from "./store/authStore.js";
import { disconnectSocket } from "./socket.js";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
export const ACCENTS = [["#6366F1", "#8B5CF6"], ["#0ea5e9", "#22d3ee"], ["#10b981", "#14b8a6"], ["#f59e0b", "#ef4444"], ["#ec4899", "#8b5cf6"]];

const ls = {
  g: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  s: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* ignore */ } }
};

export function AppProvider({ children }) {
  const { user, login, logout: clear, setUser } = useAuth();
  const [lang, setL] = useState(ls.g("tf_lang") || "uz");
  const [theme, setT] = useState(ls.g("tf_theme") || "dark");
  const [accent, setA] = useState(ls.g("tf_accent") || ACCENTS[0].join("|"));
  const [teams, setTeams] = useState([]);
  const [tid, setTid] = useState(ls.g("tf_team"));

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { const [a, b] = accent.split("|"), st = document.documentElement.style; st.setProperty("--a", a); st.setProperty("--b", b); }, [accent]);

  const t = (k) => T[lang][k] ?? T.en[k] ?? k;
  const toast = useCallback((m) => hot(m, { style: { background: "var(--bg2)", color: "var(--tx)", border: "1px solid var(--line)" } }), []);
  const logout = useCallback(() => { disconnectSocket(); clear(); setTeams([]); }, [clear]);
  useEffect(() => setAuthFail(() => { logout(); toast(T[lang].sessionEnded); }), [logout, toast, lang]);

  const setLang = (l) => { ls.s("tf_lang", l); setL(l); document.documentElement.lang = l; };
  const setTheme = (v) => { ls.s("tf_theme", v); setT(v); };
  const setAccent = (v) => { ls.s("tf_accent", v); setA(v); };
  const pickTeam = (id) => { ls.s("tf_team", id || ""); setTid(id); };
  const loadTeams = useCallback(async () => {
    const list = (await api(R.teams)).teams || [];
    setTeams(list);
    setTid((cur) => { const n = list.find((x) => x.id === cur) ? cur : list[0]?.id || null; ls.s("tf_team", n || ""); return n; });
    return list;
  }, []);

  return <Ctx.Provider value={{ lang, setLang, theme, setTheme, accent, setAccent, t, user, setUser, login, logout, teams, tid, pickTeam, loadTeams, toast }}>{children}</Ctx.Provider>;
}
