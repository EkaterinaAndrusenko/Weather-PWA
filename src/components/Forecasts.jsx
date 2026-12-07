import { useRef } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Droplet,
} from "lucide-react";
import { condition, hourIndex, temp } from "../utils/weather";
import { WeatherArt } from "./WeatherArt";

export function Hours({ w, u }) {
  const ref = useRef(null),
    h = w.hourly,
    start = hourIndex(w),
    values = h.temperature_2m.slice(start, start + 24),
    lo = Math.min(...values),
    hi = Math.max(...values);

  const ys = values.map((n) => 29 - ((n - lo) / Math.max(1, hi - lo)) * 20);
  let path = "M 0 " + ys[0] + " L 50 " + ys[0];
  ys.slice(1).forEach((y, i) => {
    const mid = (i + 1) * 100;
    path +=
      " C " +
      mid +
      " " +
      ys[i] +
      " " +
      mid +
      " " +
      y +
      " " +
      (mid + 50) +
      " " +
      y;
  });
  path += " L " + values.length * 100 + " " + ys.at(-1);
  return (
    <section id="hours" className="min-w-0 border-t border-white/10 p-1">
      <div className="flex items-center justify-between gap-2 px-5 py-4 max-[700px]:px-3 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2_svg]:hidden">
        <h2>
          <Clock3 />
          Почасовой прогноз
        </h2>
        <div className="flex gap-1.5">
          {[-1, 1].map((n) => (
            <button className="grid size-8 place-items-center rounded-sm bg-zinc-800 hover:bg-zinc-700 [&_svg]:size-4"
              key={n}
              aria-label={n < 0 ? "Предыдущие часы" : "Следующие часы"}
              onClick={() =>
                ref.current?.scrollBy({
                  left: n * ref.current.clientWidth * 0.8,
                  behavior: matchMedia("(prefers-reduced-motion: reduce)")
                    .matches
                    ? "instant"
                    : "smooth",
                })
              }
            >
              {n < 0 ? <ChevronLeft /> : <ChevronRight />}
            </button>
          ))}
        </div>
      </div>
      <div
        className="mx-3 mb-3 overflow-x-auto pb-1 [scrollbar-width:thin] [scrollbar-color:#555_transparent] max-[700px]:mx-2"
        ref={ref}
        tabIndex={0}
        aria-label="Прогноз на 24 часа"
      >
        <div
          className="relative flex min-w-[1344px]"
          style={{ width: values.length * 12.5 + "%" }}
        >
          {values.map((n, j) => {
            const i = start + j;
            return (
              <div className={`flex flex-1 flex-col items-center gap-2 border-r border-white/5 py-2.5 ${j === 0 ? "bg-[#2d2d30]" : ""}`} key={i}>
                <small className="text-xs text-zinc-300">{j ? h.time[i].slice(11, 16) : "Сейчас"}</small>
                <WeatherArt code={h.weather_code[i]} day={!!h.is_day[i]} />
                <strong className="text-lg font-semibold">{temp(n, u)}</strong>
                <span className="mt-8 flex items-center gap-1 text-xs text-blue-200 [&_svg]:size-3">
                  <Droplet />
                  {h.precipitation_probability[i]}%
                </span>
              </div>
            );
          })}
          <svg
            className="pointer-events-none absolute bottom-6 h-[34px] w-full"
            viewBox={"0 0 " + values.length * 100 + " 40"}
            preserveAspectRatio="none"
          >
            <path
              d={path}
              fill="none"
              stroke="#8eadce"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
            {ys.map((y, i) => (
              <circle cx={50 + 100 * i} cy={y} r="2.5" fill="#b9cde3" key={i} />
            ))}
          </svg>
        </div>
      </div>
    </section>
  );
}
export function Week({ w, u }) {
  const d = w.daily,
    lo = Math.min(...d.temperature_2m_min),
    hi = Math.max(...d.temperature_2m_max),
    width = Math.max(1, hi - lo);
  return (
    <section id="week" className="overflow-hidden rounded-sm border border-white/10 bg-surface pb-2 max-[700px]:order-first">
      <div className="flex items-center justify-between gap-2 px-5 py-4 max-[700px]:px-3 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2_svg]:hidden">
        <h2>
          <CalendarDays />
          Прогноз на 7 дней
        </h2>
      </div>
      {d.time.slice(0, 7).map((date, i) => {
        const dt = new Date(date + "T12:00:00"),
          min = d.temperature_2m_min[i],
          max = d.temperature_2m_max[i];
        return (
          <div className="mx-3.5 grid grid-cols-[minmax(53px,1fr)_24px_27px_24px_minmax(18px,.8fr)_26px] items-center gap-1 border-t border-white/10 py-[7px] text-sm leading-tight [&_b]:font-semibold" key={date}>
            <div>
              <b>
                {i === 0
                  ? "Сегодня"
                  : dt.toLocaleDateString("ru", { weekday: "short" })}
              </b>
              <small className="block text-[11px] text-zinc-400">
                {dt.toLocaleDateString("ru", {
                  day: "numeric",
                  month: "short",
                })}
              </small>
            </div>
            <span className="inline-flex items-center" title={condition(d.weather_code[i])}>
              <WeatherArt code={d.weather_code[i]} size={23} />
              <span className="sr-only">{condition(d.weather_code[i])}</span>
            </span>
            <small className="text-[11px] text-blue-200">
              {d.precipitation_probability_max[i]}%
            </small>
            <span className="text-right text-zinc-400">{temp(min, u)}</span>
            <div className="relative h-1 overflow-hidden bg-white/5">
              <i className="absolute h-full bg-[#8eadce]"
                style={{
                  left: ((min - lo) / width) * 100 + "%",
                  width: ((max - min) / width) * 100 + "%",
                }}
              />
            </div>
            <b className="text-right">{temp(max, u)}</b>
          </div>
        );
      })}
    </section>
  );
}
