import { ExternalLink, MapPin } from "lucide-react";

export function LocationMap({ city }) {
  const zoom = 10,
    count = 2 ** zoom;
  const lat = (Math.max(-85, Math.min(85, city.latitude)) * Math.PI) / 180;
  const x = ((city.longitude + 180) / 360) * count,
    y = ((1 - Math.asinh(Math.tan(lat)) / Math.PI) / 2) * count;
  const tiles = [];
  for (let dx = -3; dx <= 3; dx++)
    for (let dy = -1; dy <= 1; dy++) {
      const col = Math.floor(x) + dx,
        row = Math.floor(y) + dy;
      if (row < 0 || row >= count) continue;
      tiles.push(
        <img className="absolute size-64 max-w-none"
          alt=""
          key={col + ":" + row}
          src={`https://tile.openstreetmap.org/${zoom}/${(col + count) % count}/${row}.png`}
          style={{
            left: `calc(50% + ${(col - x) * 256}px)`,
            top: `calc(50% + ${(row - y) * 256}px)`,
          }}
          onError={(e) => {
            e.currentTarget.style.visibility = "hidden";
          }}
        />,
      );
    }
  return (
    <div className="relative h-[152px] overflow-hidden bg-[#223347] max-[700px]:h-[122px]">
      <div aria-hidden className="absolute inset-0 opacity-95 mix-blend-screen [filter:invert(.94)_hue-rotate(174deg)_saturate(.68)_brightness(.77)]">
        {tiles}
      </div>
      <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-white [&_circle]:fill-white">
        <MapPin size={32} strokeWidth={1.6} fill="#59799a" />
        <b className="rounded-sm bg-slate-900/80 px-1.5 text-xs">{city.name}</b>
      </div>
      <a
        className="absolute right-3 top-3 flex items-center gap-2 rounded-sm bg-black/80 px-3 py-2 text-xs font-semibold"
        href={`https://www.openstreetmap.org/?mlat=${city.latitude}&mlon=${city.longitude}#map=11/${city.latitude}/${city.longitude}`}
        target="_blank"
        rel="noreferrer"
      >
        Карта города <ExternalLink size={13} />
      </a>
      <a
        className="absolute bottom-1 right-2 rounded bg-black/70 px-1 text-[10px] text-zinc-200"
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noreferrer"
      >
        © OpenStreetMap
      </a>
    </div>
  );
}
