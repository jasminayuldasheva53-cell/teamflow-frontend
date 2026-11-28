import { motion } from "framer-motion";
export default function PageHero({ title, sub }) {
  return (
    <section className="relative overflow-hidden px-4 pb-10 pt-16 text-center sm:pt-24">
      <div className="absolute -top-32 left-1/2 h-80 w-[36rem] -translate-x-1/2 rounded-full bg-brand/20 blur-[120px]" />
      <motion.div className="relative mx-auto max-w-3xl" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <h1 className="text-4xl font-black sm:text-5xl">{title}</h1>
        {sub && <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-400">{sub}</p>}
      </motion.div>
    </section>
  );
}
