import { useEffect, useState } from "react";

/** fn() natijasini yuklaydi; reload() qayta yuklaydi, eski ma'lumot ko'rinib turadi */
export function useLoad(fn, deps = []) {
  const [s, set] = useState({ data: null, err: null, loading: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    let ok = true;
    set((x) => ({ ...x, loading: true, err: null }));
    fn().then(
      (data) => ok && set({ data, err: null, loading: false }),
      (e) => ok && set({ data: null, err: e.message, loading: false })
    );
    return () => { ok = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, n]);
  return { ...s, reload: () => setN((x) => x + 1) };
}
