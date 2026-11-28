import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { FiMenu, FiX } from "react-icons/fi";
import { useApp } from "../ctx.jsx";
import { C } from "../pages/Home/content.js";

const Logo = () => <Link to="/" className="flex items-center gap-2 text-lg font-extrabold text-snow"><span className="h-7 w-7 rounded-lg bg-gradient-to-br from-brand to-violet" />FlowTeam</Link>;

export default function PublicLayout() {
  const { lang, setLang, user } = useApp();
  const n = C[lang].nav;
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const links = [["/features", n.features], ["/how-it-works", n.how], ["/about", n.about], ["/faq", n.faq]];
  const langs = (
    <div className="flex gap-0.5 rounded-lg border border-white/10 bg-surface p-0.5">
      {["uz", "ru", "en"].map((l) => <button key={l} onClick={() => setLang(l)} className={`rounded-md px-2.5 py-1 text-xs font-semibold ${l === lang ? "bg-brand text-white" : "text-slate-400 hover:text-white"}`}>{l.toUpperCase()}</button>)}
    </div>
  );
  return (
    <div className="min-h-screen bg-ink text-snow">
      <header className="sticky top-0 z-40 border-b border-white/5 bg-ink/70 backdrop-blur-xl">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Logo />
          <div className="hidden items-center gap-7 md:flex">
            {links.map(([h, l]) => <Link key={h} to={h} className="text-sm text-slate-300 transition hover:text-white">{l}</Link>)}
          </div>
          <div className="hidden items-center gap-3 md:flex">
            {langs}
            {user ? <Link to="/app" className="rounded-lg bg-gradient-to-r from-brand to-violet px-4 py-2 text-sm font-semibold">{n.open}</Link> : <>
              <Link to="/login" className="text-sm text-slate-300 hover:text-white">{n.login}</Link>
              <Link to="/login?mode=register" className="rounded-lg bg-gradient-to-r from-brand to-violet px-4 py-2 text-sm font-semibold">{n.start}</Link></>}
          </div>
          <button className="md:hidden" aria-label="menu" onClick={() => setOpen(!open)}>{open ? <FiX size={24} /> : <FiMenu size={24} />}</button>
        </nav>
        {open && (
          <div className="flex flex-col gap-4 border-t border-white/5 px-4 py-4 md:hidden">
            {links.map(([h, l]) => <Link key={h} to={h} onClick={() => setOpen(false)} className="text-slate-200">{l}</Link>)}
            {langs}
            {user ? <Link to="/app" className="rounded-lg bg-brand px-4 py-2 text-center font-semibold">{n.open}</Link> : <>
              <Link to="/login" className="text-slate-200">{n.login}</Link>
              <Link to="/login?mode=register" className="rounded-lg bg-brand px-4 py-2 text-center font-semibold">{n.start}</Link></>}
          </div>
        )}
      </header>
      <Outlet />
      <footer className="border-t border-white/5 py-8 text-center text-sm text-slate-500"><div className="mb-3 flex flex-wrap justify-center gap-5">{links.map(([h, l]) => <Link key={h} to={h} className="hover:text-white">{l}</Link>)}</div>© {new Date().getFullYear()} FlowTeam. {C[lang].footer}</footer>
    </div>
  );
}
