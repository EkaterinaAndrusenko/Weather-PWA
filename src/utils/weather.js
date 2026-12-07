export const cities = [
  {
    name: "Сочи",
    country: "Россия",
    latitude: 43.59,
    longitude: 39.72,
    timezone: "Europe/Moscow",
  },
  {
    name: "Москва",
    country: "Россия",
    latitude: 55.75,
    longitude: 37.62,
    timezone: "Europe/Moscow",
  },
  {
    name: "Санкт-Петербург",
    country: "Россия",
    latitude: 59.94,
    longitude: 30.31,
    timezone: "Europe/Moscow",
  },
];

export const id = (c) =>
  [c.latitude.toFixed(3), c.longitude.toFixed(3)].join(",");

export const temp = (n, u) =>
  Math.round(u === "F" ? (n * 9) / 5 + 32 : n) + "°";

export function condition(n) {
  if (n === 0) return "Ясно";
  if (n === 1) return "Преимущественно ясно";
  if (n === 2) return "Переменная облачность";
  if (n === 3) return "Пасмурно";
  if (n < 50) return "Туман";
  if (n < 60) return "Морось";
  if (n < 70) return "Дождь";
  if (n < 80) return "Снег";
  if (n < 83) return "Ливень";
  if (n < 90) return "Снегопад";
  return "Гроза";
}
export const hourIndex = (w) =>
  Math.max(
    0,
    w.hourly.time.findIndex(
      (t) => t.slice(0, 13) === w.current.time.slice(0, 13),
    ),
  );
export function forecastForTomorrow(weather, now, timezone) {
  const daily = weather?.daily;
  if (!daily) return null;

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const value = (type) => Number(parts.find((part) => part.type === type).value);
  const tomorrow = new Date(Date.UTC(value("year"), value("month") - 1, value("day") + 1));
  const index = daily.time.indexOf(tomorrow.toISOString().slice(0, 10));
  const code = daily.weather_code[index];
  const max = daily.temperature_2m_max[index];

  return Number.isFinite(code) && Number.isFinite(max) ? { code, max } : null;
}
export const clock = (date, timezone) =>
  date.toLocaleTimeString("ru-RU", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
  });
export function read(key, fallback) {
  try {
    return (
      JSON.parse(localStorage.getItem("atmo:" + key) || "null") ?? fallback
    );
  } catch {
    return fallback;
  }
}
export function save(key, value) {
  try {
    localStorage.setItem("atmo:" + key, JSON.stringify(value));
  } catch {
  }
}
