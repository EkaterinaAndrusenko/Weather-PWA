import { Sunrise, Sunset } from "lucide-react";
export function SunCard({ w }) {
  const rise = w.daily.sunrise[0],
    set = w.daily.sunset[0],
    minutes = Math.round(
      (Date.parse(set + "Z") - Date.parse(rise + "Z")) / 60000,
    );
  return (
    <section className="overflow-hidden rounded-[21px] bg-[radial-gradient(ellipse_at_55%_83%,#4a362c,#29252a_70%)] px-[18px] py-4">
      <h2 className="text-lg font-semibold tracking-tight">Солнце сегодня</h2>
      <p className="mb-1.5 mt-0.5 text-xs text-stone-300">
        {Number.isFinite(minutes)
          ? Math.floor(minutes / 60) +
            " ч " +
            (minutes % 60) +
            " мин светового дня"
          : "Световой день"}
      </p>
      <svg className="h-[65px] w-full" viewBox="0 0 300 110" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="sunshine" x2="0" y2="1">
            <stop stopColor="#ffbe56" stopOpacity=".5" />
            <stop offset="1" stopColor="#ffab46" stopOpacity=".04" />
          </linearGradient>
        </defs>
        <path d="M8 96 Q150 -63 292 96Z" fill="url(#sunshine)" />
        <path
          d="M8 96 Q150 -63 292 96"
          stroke="#f4ba62"
          strokeWidth="2"
          fill="none"
          strokeDasharray="4 4"
        />
        <circle cx="150" cy="17" r="11" fill="#ffd57c" />
        <path d="M0 96h300" stroke="#e9b46b" opacity=".55" />
      </svg>
      <div className="flex justify-between text-xs text-stone-300 [&_span:last-child]:text-right [&_svg]:mr-1 [&_svg]:inline [&_svg]:size-4 [&_svg]:text-amber-300">
        <span>
          <Sunrise />
          Восход<b className="block text-base text-white">{rise?.slice(11, 16) || "—"}</b>
        </span>
        <span>
          <Sunset />
          Закат<b className="block text-base text-white">{set?.slice(11, 16) || "—"}</b>
        </span>
      </div>
    </section>
  );
}
