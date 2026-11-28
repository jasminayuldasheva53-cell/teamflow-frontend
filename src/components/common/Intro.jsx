import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ParticleField from "./ParticleField.jsx";

const LETTERS = "FLOWTEAM".split("");
const SHAPES = [["12%", "20%", 46, 0], ["82%", "16%", 34, 1], ["20%", "78%", 40, 2], ["88%", "70%", 52, 3], ["50%", "10%", 26, 4], ["70%", "86%", 30, 5]];

export default function Intro({ onDone }) {
  const nav = useNavigate();
  return (
    <motion.div className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-ink px-4 text-center"
      exit={{ opacity: 0, scale: 1.05 }} transition={{ duration: 0.7 }}>
      <div className="absolute inset-0 bg-gradient-to-br from-ink via-[#0d1230] to-[#160f33]" />
      <motion.div className="absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-brand/30 blur-[120px]" animate={{ x: [0, 90, 0], y: [0, 50, 0] }} transition={{ duration: 14, repeat: Infinity }} />
      <motion.div className="absolute -bottom-40 -right-32 h-[32rem] w-[32rem] rounded-full bg-violet/30 blur-[120px]" animate={{ x: [0, -70, 0], y: [0, -40, 0] }} transition={{ duration: 16, repeat: Infinity }} />
      <motion.div className="absolute left-1/3 top-1/3 h-72 w-72 rounded-full bg-cyan/15 blur-[110px]" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 10, repeat: Infinity }} />
      <ParticleField />

      {SHAPES.map(([l, t, s, i]) => (
        <motion.div key={i} aria-hidden className="absolute border border-white/15 bg-white/[0.03] backdrop-blur-sm"
          style={{ left: l, top: t, width: s, height: s, borderRadius: i % 2 ? "50%" : 10 }}
          animate={{ y: [0, -18, 0], rotate: [0, 90, 180] }} transition={{ duration: 9 + i, repeat: Infinity, ease: "easeInOut" }} />
      ))}

      <h1 className="relative z-10 flex text-6xl font-black tracking-tight sm:text-8xl md:text-9xl" style={{ perspective: 900, filter: "drop-shadow(0 6px 0 rgba(99,102,241,.35)) drop-shadow(0 0 32px rgba(139,92,246,.55))" }}>
        {LETTERS.map((c, i) => (
          <motion.span key={i} className="bg-gradient-to-b from-white via-indigo-200 to-violet bg-clip-text text-transparent"
            initial={{ opacity: 0, y: 70, rotateX: -90, filter: "blur(14px)" }} animate={{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.4 + i * 0.12, duration: 0.7, ease: "easeOut" }}>{c}</motion.span>
        ))}
        <motion.span aria-hidden className="pointer-events-none absolute inset-y-0 -skew-x-12 bg-gradient-to-r from-transparent via-white/50 to-transparent blur-md"
          style={{ width: "22%" }} initial={{ left: "-30%" }} animate={{ left: "125%" }} transition={{ delay: 1.7, duration: 1.4, repeat: Infinity, repeatDelay: 3.5 }} />
      </h1>

      <motion.p className="relative z-10 mt-8 max-w-xl text-lg text-snow/80 sm:text-xl" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.7, duration: 0.8 }}>
        One Team. One Vision. Infinite Possibilities.
      </motion.p>

      <motion.div className="relative z-10 mt-10 flex flex-wrap justify-center gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.3 }}>
        <button onClick={() => { onDone(); nav("/login?mode=register"); }} className="rounded-xl bg-gradient-to-r from-brand to-violet px-7 py-3 font-semibold text-white shadow-lg shadow-brand/30 transition hover:scale-105">Get Started</button>
        <button onClick={onDone} className="rounded-xl border border-white/20 px-7 py-3 font-semibold text-snow/90 transition hover:bg-white/10">Skip Intro</button>
      </motion.div>
    </motion.div>
  );
}
