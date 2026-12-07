import {
  Wind,
  Droplets,
  Gauge,
  Eye,
  Sun,
  CloudRain,
} from "lucide-react";
import { hourIndex } from "../utils/weather";
export function Metrics({ w }) {
  const c = w.current,
    h = w.hourly,
    i = hourIndex(w),
    wind = c.wind_direction_10m,
    uv = h.uv_index[i],
    rain = h.precipitation_probability[i];

  const entries = [
    {
      Icon: Wind,
      title: "Ветер",
      value: Math.round(c.wind_speed_10m * 10) / 10,
      unit: "м/с",
      detail: [
        "Северный",
        "Северо-восточный",
        "Восточный",
        "Юго-восточный",
        "Южный",
        "Юго-западный",
        "Западный",
        "Северо-западный",
      ][Math.round(wind / 45) % 8],
    },
    {
      Icon: Droplets,
      title: "Влажность",
      value: c.relative_humidity_2m,
      unit: "%",
      detail: "Относительная влажность",
    },
    {
      Icon: Gauge,
      title: "Давление",
      value: Math.round(c.pressure_msl * 0.75006),
      unit: "мм рт. ст.",
      detail: "На уровне моря",
    },
    {
      Icon: Eye,
      title: "Видимость",
      value: Math.round(h.visibility[i] / 1000),
      unit: "км",
      detail: "Дальность видимости",
    },
    {
      Icon: Sun,
      title: "УФ-индекс",
      value: uv,
      unit: "",
      detail:
        uv < 3
          ? "Низкий"
          : uv < 6
            ? "Умеренный"
            : uv < 8
              ? "Высокий"
              : "Очень высокий",
    },
    {
      Icon: CloudRain,
      title: "Осадки",
      value: rain,
      unit: "%",
      detail: "Вероятность в этот час",
    },
  ];
  return (
    <section id="details" className="mt-5 min-w-0 wide:col-start-1 max-wide:min-[701px]:col-span-2">
      <h2 className="mb-3 text-lg font-semibold">Подробности погоды</h2>
      <div className="grid grid-cols-3 gap-px border border-white/10 bg-white/10 max-[700px]:grid-cols-2">
        {entries.map(({ Icon, title, value, unit, detail }) => (
          <article className="bg-surface px-4 py-3 max-[700px]:px-3" key={title}>
            <h3 className="flex items-center gap-2 text-sm text-zinc-300">
              <Icon size={17} />
              {title}
            </h3>
            <strong className="my-1 block text-2xl font-medium tabular-nums">
              {value.toLocaleString("ru")}
              <em className="ml-1 text-sm font-normal not-italic text-zinc-400">{unit}</em>
            </strong>
            <small className="text-xs text-zinc-400">{detail}</small>
          </article>
        ))}
      </div>
    </section>
  );
}
