import { useEffect } from "react";
import { X } from "lucide-react";
import { useWeather } from "../hooks/useWeather";
import { clock, temp, upcomingPrecipitation } from "../utils/weather";
import { WeatherArt } from "./WeatherArt";

export function CityCard({ city, unit, now, choose, remove, onWeatherAlert }) {
  const { data, status } = useWeather(city);
  useEffect(() => {
    if (!onWeatherAlert || status !== "live") return;
    const precipitation = upcomingPrecipitation(data, now);
    if (precipitation) onWeatherAlert(city, precipitation);
  }, [city, data, now, onWeatherAlert, status]);
  return (
    <div className={`relative ${remove ? "overflow-hidden rounded-sm border border-white/10 bg-[#252a32] pr-9" : ""}`}>
      <button className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-white/5" onClick={choose}>
        <span className="min-w-0 break-words">
          <b className="text-sm font-semibold">{city.name}</b>
          <small className="block text-xs text-zinc-300">
            {clock(now, data?.timezone || city.timezone || "UTC")}
            {data && status === "saved"
              ? " · Снимок " +
                data.current.time.slice(5, 10).split("-").reverse().join(".")
              : ""}
          </small>
        </span>
        <span className="flex shrink-0 items-center gap-2.5">
          {data && (
            <WeatherArt
              code={data.current.weather_code}
              day={!!data.current.is_day}
            />
          )}
          <strong className="text-xl font-medium tabular-nums">
            {data ? temp(data.current.temperature_2m, unit) : "—"}
          </strong>
        </span>
      </button>
      {remove && (
        <button
          className="absolute right-1.5 top-2 grid size-8 place-items-center rounded-sm hover:bg-white/10"
          aria-label={"Удалить " + city.name + " из избранного"}
          onClick={remove}
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}
