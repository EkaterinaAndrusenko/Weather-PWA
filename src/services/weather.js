export async function forecast(c, signal) {
  const q = new URLSearchParams({
    latitude: String(c.latitude),
    longitude: String(c.longitude),
    timezone: "auto",
    wind_speed_unit: "ms",
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m",
    hourly:
      "temperature_2m,weather_code,precipitation_probability,visibility,uv_index,is_day",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max",
  });
  const r = await fetch("https://api.open-meteo.com/v1/forecast?" + q, {
    signal,
  });
  if (!r.ok) throw Error();
  return r.json();
}
export async function search(query, signal) {
  const q = new URLSearchParams({ name: query, language: "ru", count: "7" });
  const r = await fetch("https://geocoding-api.open-meteo.com/v1/search?" + q, {
    signal,
  });
  if (!r.ok) throw Error();
  return (await r.json()).results ?? [];
}
