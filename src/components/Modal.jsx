import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "../ctx.jsx";

export function Modal({ onClose, children }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <motion.div className="ov" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div className="dlg" initial={{ y: 24, scale: 0.97 }} animate={{ y: 0, scale: 1 }}>{children}</motion.div>
    </motion.div>
  );
}

/** fields: [{k,l,v,type:'text'|'area'|'select'|'date'|..., o:[[value,label]]}] */
export function Form({ title, fields, onSubmit, onClose, children }) {
  const { t, toast } = useApp();
  const [v, setV] = useState(() => Object.fromEntries(fields.map((f) => [f.k, f.v ?? ""])));
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await onSubmit(v); onClose(); } catch (x) { toast(x.message); setBusy(false); }
  };
  return (
    <Modal onClose={onClose}>
      <form onSubmit={submit}>
        <h2 style={{ marginTop: 0 }}>{title}</h2>
        {fields.map((f) => (
          <label key={f.k}>{f.l}
            {f.type === "select" ? (
              <select value={v[f.k]} onChange={set(f.k)}>{f.o.map(([val, n]) => <option key={val} value={val}>{n}</option>)}</select>
            ) : f.type === "area" ? (
              <textarea rows={3} value={v[f.k]} onChange={set(f.k)} />
            ) : (
              <input type={f.type || "text"} value={v[f.k]} onChange={set(f.k)} required={f.required} />
            )}
          </label>
        ))}
        <div className="row">
          <button className="btn" disabled={busy}>{t("save")}</button>
          <button type="button" className="btn g" onClick={onClose}>{t("cancel")}</button>
        </div>
      </form>
      {children}
    </Modal>
  );
}
