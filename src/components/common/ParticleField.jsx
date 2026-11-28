import { useEffect, useRef } from "react";

/** Harakatlanuvchi zarrachalar va ular orasidagi "tarmoq" chiziqlari */
export default function ParticleField({ count = 70 }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext("2d");
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let w, h, raf, ps;
    const size = () => { w = cv.width = cv.offsetWidth; h = cv.height = cv.offsetHeight; };
    size();
    ps = Array.from({ length: count }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, r: Math.random() * 1.8 + 0.6, c: Math.random() > 0.5 ? "99,102,241" : "34,211,238" }));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        if (!still) { p.x += p.vx; p.y += p.vy; }
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fillStyle = `rgba(${p.c},.9)`; ctx.shadowBlur = 12; ctx.shadowColor = `rgb(${p.c})`; ctx.fill();
      }
      ctx.shadowBlur = 0;
      for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
        const d = Math.hypot(ps[i].x - ps[j].x, ps[i].y - ps[j].y);
        if (d < 130) { ctx.strokeStyle = `rgba(139,92,246,${0.25 * (1 - d / 130)})`; ctx.beginPath(); ctx.moveTo(ps[i].x, ps[i].y); ctx.lineTo(ps[j].x, ps[j].y); ctx.stroke(); }
      }
      if (!still) raf = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("resize", size);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }, [count]);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}
