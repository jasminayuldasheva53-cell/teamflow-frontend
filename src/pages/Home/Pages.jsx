import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useApp } from "../../ctx.jsx";
import { C, ICONS } from "./content.js";
import { P } from "./content2.js";
import PageHero from "../../components/common/PageHero.jsx";
import Accordion from "../../components/common/Accordion.jsx";

const fade = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-40px" }, transition: { duration: 0.5 } };
const Card = ({ icon, title, text }) => { const I = ICONS[icon]; return (
  <motion.div {...fade} className="rounded-2xl border border-white/10 bg-surface/70 p-6 transition hover:-translate-y-1 hover:border-brand/50">
    {I && <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand to-violet"><I size={20} /></div>}
    <h3 className="mb-1 text-lg font-semibold">{title}</h3><p className="text-sm text-slate-400">{text}</p>
  </motion.div>); };
const Cta = ({ text }) => { const { lang, user } = useApp(); return (
  <section className="px-4 pb-24 pt-6"><div className="mx-auto max-w-4xl rounded-3xl bg-gradient-to-br from-brand to-violet p-10 text-center shadow-2xl shadow-brand/30">
    <h2 className="text-2xl font-bold sm:text-3xl">{text}</h2>
    <Link to={user ? "/app" : "/login?mode=register"} className="mt-6 inline-block rounded-xl bg-white px-7 py-3 font-semibold text-ink transition hover:scale-105">{C[lang].hero.cta}</Link>
  </div></section>); };

export function About() {
  const { lang } = useApp(); const p = P[lang].about;
  return (<main><PageHero title={p.t} sub={p.s} />
    <section className="mx-auto max-w-3xl px-4 py-10"><h2 className="mb-3 text-2xl font-bold">{p.missionT}</h2><p className="text-lg leading-relaxed text-slate-300">{p.mission}</p></section>
    <section className="mx-auto max-w-5xl px-4 py-10"><h2 className="mb-6 text-center text-2xl font-bold">{p.pillarsT}</h2>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{p.pillars.map(([t, d]) => <Card key={t} title={t} text={d} />)}</div></section>
    <section className="mx-auto max-w-4xl px-4 py-10"><div className="rounded-3xl border border-brand/30 bg-brand/10 p-8"><h2 className="mb-3 text-2xl font-bold">✦ {p.aiT}</h2><p className="text-slate-300">{p.ai}</p></div></section>
    <Cta text={p.cta} /></main>);
}

export function Features() {
  const { lang } = useApp(); const p = P[lang].features;
  return (<main><PageHero title={p.t} sub={p.s} />
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10">
      {p.groups.map(([g, items]) => (<section key={g}><h2 className="mb-5 text-xl font-bold text-slate-200">{g}</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map(([ic, t, d]) => <Card key={t} icon={ic} title={t} text={d} />)}</div></section>))}
      <section><h2 className="mb-5 text-xl font-bold text-slate-200">{p.soonT}</h2>
        <div className="flex flex-wrap gap-3">{p.soon.map(([ic, t]) => { const I = ICONS[ic]; return <span key={t} className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-300"><I />{t}</span>; })}</div></section>
    </div><Cta text={C[lang].ctaTitle} /></main>);
}

export function HowItWorks() {
  const { lang } = useApp(); const p = P[lang].how;
  return (<main><PageHero title={p.t} sub={p.s} />
    <ol className="mx-auto max-w-3xl space-y-4 px-4 py-10">{p.steps.map(([t, d], i) => (
      <motion.li key={t} {...fade} className="flex gap-5 rounded-2xl border border-white/10 bg-surface/70 p-6">
        <span className="bg-gradient-to-b from-brand to-violet bg-clip-text text-4xl font-black text-transparent">0{i + 1}</span>
        <div><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-slate-400">{d}</p></div>
      </motion.li>))}</ol>
    <Cta text={C[lang].ctaTitle} /></main>);
}

export function Faq() {
  const { lang } = useApp(); const p = P[lang].faq;
  return (<main><PageHero title={p.t} />
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">{p.items.map(([q, a]) => <Accordion key={q} q={q} a={a} />)}</div>
    <Cta text={C[lang].ctaTitle} /></main>);
}
