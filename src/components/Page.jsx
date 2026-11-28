import { motion } from "framer-motion";
import { useApp } from "../ctx.jsx";

export function Page({ title, actions, loading, err, children }) {
  const { t } = useApp();
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      {(title || actions) && <div className="row"><h1 style={{ margin: 0 }}>{title}</h1><span className="sp" />{actions}</div>}
      {err && <p className="late">{err}</p>}
      {loading ? <div className="load">{t("load")}</div> : children}
    </motion.div>
  );
}
