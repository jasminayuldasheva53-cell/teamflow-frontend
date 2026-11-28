import { useState } from "react";
import { FiChevronDown } from "react-icons/fi";

export default function Accordion({ q, a }) {
  const [o, setO] = useState(false);
  return (
    <div className="rounded-xl border border-white/10 bg-surface/70">
      <button onClick={() => setO(!o)} aria-expanded={o} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium">
        {q}<FiChevronDown className={`shrink-0 transition ${o ? "rotate-180" : ""}`} />
      </button>
      {o && <p className="px-5 pb-4 text-slate-400">{a}</p>}
    </div>
  );
}
