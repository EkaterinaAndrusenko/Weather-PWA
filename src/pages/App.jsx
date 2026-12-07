import { useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  Star,
  ArrowUp,
  ArrowDown,
  Clock3,
  RefreshCw,
  Plus,
  Check,
  X,
} from "lucide-react";
import {
  cities,
  clock,
  condition,
  id,
  read,
  save,
  temp,
} from "../utils/weather";
import { useWeather } from "../hooks/useWeather";
import { Week, Hours } from "../components/Forecasts";
import { Metrics } from "../components/Metrics";
import { LocationMap } from "../components/LocationMap";
import { House, Wind, Droplets, Gauge } from "lucide-react";
import { Search } from "../components/Search";
import { CityCard } from "../components/CityCard";
const weatherLogo = import.meta.env.BASE_URL + "weather.svg";
const navButton = "flex min-w-0 flex-col items-center justify-center gap-1 rounded-sm px-0.5 text-center text-xs font-medium leading-tight hover:bg-surface wide:flex-row wide:justify-start wide:gap-2.5 wide:px-4 wide:py-3 wide:text-left wide:text-sm [&_svg]:size-[17px] aria-[current=page]:bg-control aria-[current=page]:text-white aria-[current=page]:[&_svg]:text-blue-200";
export default function App() {
  const mainRef = useRef(null);
  const footerRef = useRef(null);
  const [weatherAlerts, setWeatherAlerts] = useState(() => read("weather-alerts", true));
  const [weatherNotices, setWeatherNotices] = useState([]);
  const lastAlertByCity = useRef(new Map());
  const currentWeatherNotice = weatherNotices[0];
  const dismissWeatherNotice = useCallback(() => {
    setWeatherNotices((pending) => pending.slice(1));
  }, []);
  const queueWeatherNotice = useCallback((city, precipitation) => {
    const key = id(city);
    const lastAlert = lastAlertByCity.current.get(key);
    if (lastAlert && lastAlert >= precipitation.timestamp) return;

    lastAlertByCity.current.set(key, precipitation.timestamp);
    setWeatherNotices((pending) => [...pending, { city: city.name, ...precipitation }]);
  }, []);
  const [city, setCity] = useState(() => read("city", cities[0])),
    [favorites, setFavorites] = useState(() =>
      read("favorites", cities.slice(1)),
    ),
    [unit, setUnit] = useState(() => read("unit", "C"));
  const [page, setPage] = useState("overview"),
    [now, setNow] = useState(new Date()),
    [refresh, retry] = useState(0),
    [notice, setNotice] = useState("");
  const reduced = useReducedMotion(),
    { data: w, status } = useWeather(city, refresh),
    timezone = w?.timezone || city.timezone || "UTC",
    saved = favorites.some((c) => id(c) === id(city));
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 6500);
    return () => clearTimeout(t);
  }, [notice]);
  useEffect(() => {
    if (!currentWeatherNotice) return;
    const timer = setTimeout(dismissWeatherNotice, 10000);
    return () => clearTimeout(timer);
  }, [currentWeatherNotice, dismissWeatherNotice]);
  function choose(c) {
    setCity(c);
    save("city", c);
    setPage("overview");
  }
  function units(v) {
    setUnit(v);
    save("unit", v);
  }
  function toggle(c) {
    setFavorites((prev) => {
      const exists = prev.some((f) => id(f) === id(c));
      const next = exists ? prev.filter((f) => id(f) !== id(c)) : [...prev, c];
      save("favorites", next);
      return next;
    });
  }
  function focusSearch() {
    document.querySelector("#city-search")?.focus();
    window.scrollTo({ top: 0 });
  }
  const cards = (edit) =>
    favorites.map((c) => (
      <CityCard
        key={id(c)}
        city={c}
        unit={unit}
        now={now}
        onWeatherAlert={weatherAlerts ? queueWeatherNotice : undefined}
        choose={() => choose(c)}
        remove={edit ? () => toggle(c) : undefined}
      />
    ));
  const alertSetting = (
    <label className="flex items-center gap-2 text-sm text-zinc-300">
      <input
        type="checkbox"
        className="size-4 shrink-0 accent-blue-300"
        checked={weatherAlerts}
        onChange={(event) => {
          const enabled = event.target.checked;
          setWeatherAlerts(enabled);
          save("weather-alerts", enabled);
          if (!enabled) {
            setWeatherNotices([]);
            lastAlertByCity.current.clear();
          }
        }}
      />
      Предупреждать об осадках
    </label>
  );
  function jump(section = null) {
    setPage("overview");
    requestAnimationFrame(() => {
      const target = section ? document.querySelector(section) : null;
      if (section && !target) return;

      const top = target ? window.scrollY + target.getBoundingClientRect().top : 0;
      const main = mainRef.current;
      const footer = footerRef.current;
      if (main && footer) {
        // Keep any extra scroll room below the footer so it stays beside the content.
        const footerBottom = footer.getBoundingClientRect().bottom + window.scrollY;
        const extraSpace = section === "#hours"
          ? Math.max(0, top + window.innerHeight - footerBottom)
          : 0;
        main.style.paddingBottom = extraSpace ? `${Math.ceil(extraSpace)}px` : "";
      }

      window.scrollTo({
        top,
        behavior: reduced ? "instant" : "smooth",
      });
    });
  }
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen pb-[calc(3.5rem+env(safe-area-inset-bottom))] wide:pb-0">
        <header className="relative z-10">
          <div className="mx-auto max-w-[1760px] px-[clamp(16px,1.7vw,32px)] wide:grid wide:grid-cols-[clamp(166px,13vw,230px)_minmax(0,1fr)] wide:gap-[22px] flex min-h-[69px] items-center gap-4 wide:h-[78px] max-[700px]:flex-wrap max-[700px]:gap-2.5 max-[700px]:py-3">
            <a
              className="inline-flex items-center text-[clamp(20px,1.65vw,29px)] font-bold leading-none tracking-tight"
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setPage("overview");
              }}
            >
              <img src={weatherLogo} alt="" className="mr-2 size-9" />
              Погода
            </a>
            <div className="flex min-w-0 flex-1 items-center gap-2 max-[700px]:w-full max-[700px]:flex-auto max-[700px]:gap-1">
              <Search choose={choose} />

              <button
                className="order-2 flex h-11 items-center justify-center gap-2 rounded-sm bg-control px-4 text-sm font-semibold hover:bg-zinc-700 aria-pressed:text-amber-200 max-[700px]:size-9 max-[700px]:px-0 max-wide:[&_span]:hidden"
                aria-label={
                  saved
                    ? "Удалить город из избранного"
                    : "Добавить город в избранное"
                }
                aria-pressed={saved}
                onClick={() => toggle(city)}
              >
                <Star size={16} fill={saved ? "currentColor" : "none"} />
                <span>{saved ? "В избранном" : "В избранное"}</span>
              </button>
              <div className="order-3 ml-auto flex h-11 items-center rounded-sm bg-control p-1 max-[700px]:h-9">
                {["C", "F"].map((u) => (
                  <button
                    aria-pressed={u === unit}
                    className="rounded-sm px-2 py-1 text-sm font-semibold text-zinc-400 hover:bg-zinc-700 aria-pressed:bg-zinc-600 aria-pressed:text-white max-[700px]:px-1.5"
                    key={u}
                    onClick={() => units(u)}
                  >
                    °{u}
                  </button>
                ))}
              </div>

            </div>
          </div>
        </header>
        <div className="mx-auto max-w-[1760px] px-[clamp(16px,1.7vw,32px)] wide:grid wide:grid-cols-[clamp(166px,13vw,230px)_minmax(0,1fr)] wide:gap-[22px]">
          <nav className="fixed inset-x-0 bottom-0 z-30 grid h-[calc(3.5rem+env(safe-area-inset-bottom))] grid-cols-4 gap-1 border-t border-white/10 bg-[#0e0e0f] px-[max(0.25rem,env(safe-area-inset-left),env(safe-area-inset-right))] pb-[env(safe-area-inset-bottom)] wide:sticky wide:top-4 wide:z-auto wide:flex wide:h-auto wide:flex-col wide:self-start wide:border-0 wide:bg-transparent wide:p-0" aria-label="Разделы погоды">
            <button
              className={navButton} aria-current={page === "overview" ? "page" : undefined}
              onClick={() => jump()}
            >
              <House />
              Главная
            </button>
            <button className={navButton} onClick={() => jump("#hours")}>
              <Clock3 />
              По часам
            </button>
            <button className={navButton} onClick={() => jump("#details")}>
              <Gauge />
              Показатели
            </button>
            <button
              className={navButton} aria-current={page === "favorites" ? "page" : undefined}
              onClick={() => setPage("favorites")}
            >
              <Star />
              Избранное
            </button>
          </nav>
          <main key={page} ref={mainRef} className="min-w-0">
            {page === "favorites" && (
              <div className="mb-5 space-y-3">
                <h1 className="text-3xl font-semibold tracking-tight">Избранные города</h1>
                {alertSetting}
              </div>
            )}
            {page === "favorites" ? (
              <section className="grid grid-cols-[repeat(auto-fit,minmax(min(230px,100%),1fr))] gap-4">
                {cards(true)}
                <button className="flex min-h-24 items-center justify-center gap-2 rounded-sm border border-dashed border-zinc-600 text-zinc-300 hover:bg-surface" onClick={focusSearch}>
                  <Plus />
                  Найти город
                </button>
              </section>
            ) : (
              <>
                <div className="grid items-start gap-4 min-[701px]:grid-cols-[minmax(0,2.55fr)_minmax(235px,1fr)] wide:gap-x-[18px] wide:gap-y-0">
                  <div className="min-w-0 overflow-clip rounded-sm border border-white/10 bg-surface">
                    <section id="current" className="relative isolate">
                      <LocationMap city={city} />
                      <div
                        className="px-6 pb-5 pt-6 max-[700px]:px-4 max-[700px]:py-5"
                      >
                        <div className="flex flex-wrap items-baseline gap-3 [&_h1]:break-words [&_h1]:text-[clamp(25px,2.35vw,37px)] [&_h1]:font-bold [&_h1]:leading-tight [&_h1]:tracking-tight [&_span]:text-sm [&_span]:text-zinc-400">
                          <h1>{city.name}</h1>
                          <span>{city.country}</span>
                        </div>
                        <div className="mt-1 text-[13px] text-zinc-400 max-[700px]:text-xs">
                          {now.toLocaleDateString("ru", {
                            timeZone: timezone,
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                          })}{" "}
                          · {clock(now, timezone)}
                          {status === "saved" && w && (
                            <small>
                              {" "}
                              · Снимок {w.current.time.replace("T", " ")}
                            </small>
                          )}
                        </div>
                        {w ? (
                          <>
                            <div className="mt-3 flex items-center gap-4 max-[700px]:gap-2">
                              <motion.strong className="shrink-0 text-[clamp(65px,5.6vw,92px)] font-semibold leading-none tracking-[-.065em] max-[700px]:text-[63px]"
                                key={id(city) + unit}
                                initial={
                                  !reduced
                                    ? { opacity: 0.5 }
                                    : false
                                }
                                animate={{ opacity: 1 }}
                              >
                                {temp(w.current.temperature_2m, unit)}
                              </motion.strong>
                              <div>
                                <span className="block text-[clamp(15px,1.2vw,20px)] font-semibold leading-tight">
                                  {condition(w.current.weather_code)}
                                </span>
                                <small className="mt-1 block text-sm text-zinc-400 max-[700px]:text-xs">
                                  Ощущается как{" "}
                                  {temp(w.current.apparent_temperature, unit)}
                                </small>
                              </div>
                            </div>
                            <div className="mt-2 flex gap-3 text-[13px] text-zinc-300 [&_span]:flex [&_span]:items-center [&_span]:gap-1 [&_svg]:size-4 [&_b]:text-white">
                              <span>
                                <ArrowUp />
                                Макс.{" "}
                                <b>
                                  {temp(w.daily.temperature_2m_max[0], unit)}
                                </b>
                              </span>
                              <span>
                                <ArrowDown />
                                Мин.{" "}
                                <b>
                                  {temp(w.daily.temperature_2m_min[0], unit)}
                                </b>
                              </span>
                            </div>
                          </>
                        ) : status === "error" ? (
                          <div className="my-5 [&_button]:rounded-sm [&_button]:border [&_button]:px-2">
                            Не удалось загрузить прогноз{" "}
                            <button onClick={() => retry(refresh + 1)}>
                              Повторить
                            </button>
                          </div>
                        ) : (
                          <div
                            className="my-3 h-12 w-full max-w-64 animate-pulse rounded-sm bg-white/10 motion-reduce:animate-none"
                            aria-label="Загрузка прогноза"
                          />
                        )}
                      </div>
                    </section>
                    {w && (
                      <div className="mx-6 grid grid-cols-3 gap-x-2 border-t border-white/10 py-4 max-[700px]:mx-4">
                        {[
                          [
                            Wind,
                            "Ветер",
                            (
                              Math.round(w.current.wind_speed_10m * 10) / 10
                            ).toLocaleString("ru") + " м/с",
                          ],
                          [
                            Droplets,
                            "Влажность",
                            w.current.relative_humidity_2m + "%",
                          ],
                          [
                            Gauge,
                            "Давление",
                            Math.round(w.current.pressure_msl * 0.75006) +
                              " мм рт. ст.",
                          ],
                        ].map(([Icon, label, value]) => (
                          <div key={label} className="flex items-center gap-2 text-xs text-zinc-400 [&_b]:block [&_b]:text-sm [&_b]:text-white">
                            <Icon size={17} className="shrink-0 max-[700px]:hidden" aria-hidden="true" />
                            <span>
                              {label}
                              <b>{value}</b>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                    {w ? (
                      <Hours key={id(city)} w={w} u={unit} />
                    ) : status === "loading" ? (
                      <div
                        className="p-5"
                        aria-label="Загружаем почасовой прогноз"
                      >
                        <div className="my-3 h-12 w-full max-w-64 animate-pulse rounded-sm bg-white/10 motion-reduce:animate-none" />
                        <div className="my-3 h-12 w-full max-w-64 animate-pulse rounded-sm bg-white/10 motion-reduce:animate-none" />
                      </div>
                    ) : null}
                  </div>
                  <aside className="grid min-w-0 gap-3.5 wide:col-start-2 wide:row-span-2">
                    {w && <Week w={w} u={unit} />}
                    <section className="overflow-hidden rounded-sm border border-white/10 bg-surface">
                      <div className="flex items-center justify-between gap-2 px-5 pb-3 pt-4 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2_svg]:hidden">
                        <h2>
                          <Star />
                          Избранные города
                        </h2>
                        <button
                          className="text-sm text-blue-200 hover:underline"
                          onClick={() => setPage("favorites")}
                        >
                          Открыть все
                        </button>
                      </div>
                      <div className="px-5 pb-3">{alertSetting}</div>
                      <div className="divide-y divide-white/10 border-t border-white/10 bg-[#252a32]">
                        {cards(false)}
                        {!favorites.length && (
                          <p className="px-3 py-2 text-sm text-zinc-300">Нажмите звезду рядом с поиском, чтобы добавить город.</p>
                        )}
                      </div>
                    </section>
                  </aside>

                  {w && <Metrics w={w} />}
                </div>
              </>
            )}
            <footer ref={footerRef} className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 py-4 text-xs text-zinc-400 [&_span]:flex [&_span]:flex-wrap [&_span]:items-center [&_span]:gap-1 max-[700px]:flex-col max-[700px]:items-start">
              <span>
                <img src={weatherLogo} alt="" className="size-4" /> Погода
              </span>
              <span>
                Данные{" "}
                <a
                  href="https://open-meteo.com/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Open-Meteo
                </a>
                {w && (
                  <>
                    {" · "}
                    {status === "saved"
                      ? "Сохранённый прогноз"
                      : "Обновлено"}{" "}
                    {w.current.time.replace("T", " ")}
                  </>
                )}
                <button
                  aria-label="Обновить прогноз"
                  onClick={() => {
                    retry(refresh + 1);
                    setNotice("Запрошено обновление прогноза");
                  }}
                >
                  <RefreshCw size={14} />
                </button>
              </span>
            </footer>
          </main>
        </div>
        <div className="pointer-events-none fixed inset-x-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-40 flex flex-col items-end gap-2 wide:bottom-[max(0.75rem,env(safe-area-inset-bottom))]">
          {notice && (
            <div className="flex items-center gap-2 rounded-sm border border-white/15 bg-control px-4 py-3 text-sm" role="status">
              <Check size={16} aria-hidden="true" />
              {notice}
            </div>
          )}
          <div className="w-full max-w-sm" role="status">
            {currentWeatherNotice && (
              <div className="pointer-events-auto flex items-start gap-2 rounded-sm border border-zinc-600 bg-control py-2 pl-3 pr-1 text-sm">
                <div className="min-w-0 flex-1 break-words py-1">
                  <p className="font-semibold">{currentWeatherNotice.city}</p>
                  <p className="text-zinc-300">
                    К {currentWeatherNotice.time} вероятность осадков {currentWeatherNotice.probability}%
                  </p>
                </div>
                <button
                  type="button"
                  className="grid size-10 shrink-0 place-items-center rounded-sm hover:bg-white/10"
                  aria-label="Закрыть уведомление о погоде"
                  onClick={dismissWeatherNotice}
                >
                  <X size={17} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
