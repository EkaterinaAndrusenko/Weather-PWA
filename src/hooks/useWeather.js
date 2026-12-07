import { useEffect, useState } from "react";
import { forecast } from "../services/weather";
import { id, cities, read, save } from "../utils/weather";
export function useWeather(city, refresh, onRefreshComplete) {
  const key = id(city),
    [state, set] = useState({ key, status: "loading", fetching: true });
  useEffect(() => {
    const ctrl = new AbortController();
    let active = true;
    async function load(manual = false) {
      let cached = read("weather:" + key, null);
      if (!cached) {
        const idx = cities.findIndex((c) => id(c) === key);
        if (idx >= 0)
          try {
            const r = await fetch(
              import.meta.env.BASE_URL + ["sochi", "moscow", "petersburg"][idx] + ".json",
              { signal: ctrl.signal },
            );
            if (r.ok) cached = await r.json();
          } catch {}
      }
      if (!active) return;
      set({
        key,
        data: cached ?? undefined,
        status: cached ? "saved" : "loading",
        fetching: true,
      });
      try {
        const data = await forecast(
          city,
          AbortSignal.any([ctrl.signal, AbortSignal.timeout(10000)]),
        );
        if (active) {
          save("weather:" + key, data);
          set({ key, data, status: "live", fetching: false });
          if (manual) onRefreshComplete(city.name, "live");
        }
      } catch {
        if (active) {
          set({
            key,
            data: cached ?? undefined,
            status: cached ? "saved" : "error",
            fetching: false,
          });
          if (manual) onRefreshComplete(city.name, cached ? "saved" : "error");
        }
      }
    }
    void load(refresh?.key === key);
    const timer = setInterval(load, 900000);
    return () => {
      active = false;
      ctrl.abort();
      clearInterval(timer);
    };
  }, [key, refresh, onRefreshComplete]);
  return state.key === key
    ? state
    : { key, status: "loading", data: undefined, fetching: true };
}
