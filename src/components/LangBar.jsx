import { useApp } from "../ctx.jsx";
export default function LangBar() {
  const { lang, setLang } = useApp();
  return (
    <div className="lang">
      {["uz", "ru", "en"].map((l) => <button key={l} className={l === lang ? "on" : ""} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}
    </div>
  );
}
