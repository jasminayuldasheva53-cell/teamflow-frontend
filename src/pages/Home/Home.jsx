import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Accordion from "../../components/common/Accordion.jsx";
import { useApp } from "../../ctx.jsx";
import { C, ICONS } from "./content.js";

const fade = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.6 } };
const Title = ({ children }) => <h2 className="mb-10 text-center text-3xl font-bold sm:text-4xl">{children}</h2>;

const PREVIEW = [["To do", ["SEO", "Docs"]], ["In progress", ["Pricing page", "Login"]], ["Review", ["Contact form"]], ["Done", ["Home design"]]];

export default function Home() {
  const { lang, user } = useApp();
  const c = C[lang];
  const cta = user ? "/app" : "/login?mode=register";
  return (
    <main>
      <section className="relative overflow-hidden px-4 pb-24 pt-20 text-center sm:pt-28">
        <div className="absolute -top-32 left-1/2 h-96 w-[40rem] -translate-x-1/2 rounded-full bg-brand/25 blur-[130px]" />
        <div className="absolute right-0 top-40 h-72 w-72 rounded-full bg-violet/20 blur-[120px]" />
        <motion.div className="relative mx-auto max-w-3xl" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <span className="inline-block rounded-full border border-brand/40 bg-brand/10 px-4 py-1 text-sm text-indigo-200">{c.hero.badge}</span>
          <h1 className="mt-6 text-4xl font-black leading-tight sm:text-6xl">{c.hero.title}</h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">{c.hero.sub}</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link to={cta} className="rounded-xl bg-gradient-to-r from-brand to-violet px-7 py-3 font-semibold shadow-lg shadow-brand/30 transition hover:scale-105">{c.hero.cta}</Link>
            <Link to="/features" className="rounded-xl border border-white/15 px-7 py-3 font-semibold transition hover:bg-white/5">{c.hero.cta2}</Link>
          </div>
        </motion.div>
        <div className="relative mx-auto mt-16 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
          {c.stats.map(([v, l]) => <div key={l} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur"><div className="bg-gradient-to-r from-brand to-cyan bg-clip-text text-3xl font-black text-transparent">{v}</div><div className="mt-1 text-xs text-slate-400">{l}</div></div>)}
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20">
        <Title>{c.featTitle}</Title>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {c.features.map(([ic, t, d], i) => { const I = ICONS[ic]; return (
            <motion.div key={t} {...fade} transition={{ duration: 0.5, delay: i * 0.06 }} className="rounded-2xl border border-white/10 bg-surface/70 p-6 transition hover:-translate-y-1 hover:border-brand/50">
              <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand to-violet"><I size={20} /></div>
              <h3 className="mb-1 text-lg font-semibold">{t}</h3><p className="text-sm text-slate-400">{d}</p>
            </motion.div>); })}
        </div>
        <h3 className="mb-4 mt-14 text-center text-xl font-semibold text-slate-300">{c.soonTitle}</h3>
        <div className="flex flex-wrap justify-center gap-3">
          {c.soon.map(([ic, t]) => { const I = ICONS[ic]; return <span key={t} className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-300"><I />{t}<em className="rounded bg-cyan/15 px-1.5 text-[10px] not-italic text-cyan">{c.soonTag}</em></span>; })}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16">
        <Title>{c.prevTitle}</Title>
        <motion.div {...fade} aria-hidden className="rounded-3xl border border-white/10 bg-surface/60 p-4 shadow-2xl shadow-brand/10 backdrop-blur">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {PREVIEW.map(([h, ts]) => <div key={h} className="rounded-xl bg-ink/60 p-3"><div className="mb-2 text-[11px] uppercase tracking-wider text-slate-500">{h}</div>{ts.map((x) => <div key={x} className="mb-2 rounded-lg border border-white/10 bg-surface p-3 text-sm">{x}</div>)}</div>)}
          </div>
        </motion.div>
        <p className="mt-3 text-center text-xs text-slate-500">{c.prevNote}</p>
      </section>

      <section id="how" className="mx-auto max-w-5xl scroll-mt-20 px-4 py-16">
        <Title>{c.howTitle}</Title>
        <div className="grid gap-5 md:grid-cols-3">
          {c.how.map(([t, d], i) => <motion.div key={t} {...fade} transition={{ duration: 0.5, delay: i * 0.1 }} className="rounded-2xl border border-white/10 bg-surface/70 p-6"><div className="mb-3 text-4xl font-black text-brand/60">0{i + 1}</div><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-slate-400">{d}</p></motion.div>)}
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-16">
        <Title>{c.faqTitle}</Title>
        <div className="space-y-3">{c.faq.map(([q, a]) => <Accordion key={q} q={q} a={a} />)}</div>
      </section>

      <section className="px-4 pb-24 pt-10">
        <div className="mx-auto max-w-4xl rounded-3xl bg-gradient-to-br from-brand to-violet p-10 text-center shadow-2xl shadow-brand/30">
          <h2 className="text-2xl font-bold sm:text-3xl">{c.ctaTitle}</h2>
          <Link to={cta} className="mt-6 inline-block rounded-xl bg-white px-7 py-3 font-semibold text-ink transition hover:scale-105">{c.hero.cta}</Link>
        </div>
      </section>
    </main>
  );
}
