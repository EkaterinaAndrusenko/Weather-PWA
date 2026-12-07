import { useId } from "react";

export function WeatherArt({ code = 0, day = true, face = false, size = 32 }) {
  const id = useId(),
    moon = !day,
    snowy = (code >= 71 && code <= 77) || code === 85 || code === 86,
    wet = code >= 51 && !snowy,
    cloudy = code >= 2 || (!face && code === 1);
  const body = cloudy ? "cloud" : moon ? "moon" : "sun";
  return (
    <svg
      className={face ? "shrink-0 motion-safe:animate-float" : "shrink-0"}
      width={size}
      height={size}
      viewBox="0 0 128 128"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id + "cloud"} x2=".6" y2="1">
          <stop stopColor="#f4f8ff" />
          <stop offset="1" stopColor="#80b7ff" />
        </linearGradient>
        <linearGradient id={id + "sun"} x2=".4" y2="1">
          <stop stopColor="#fff09a" />
          <stop offset="1" stopColor="#ffbd37" />
        </linearGradient>
      </defs>
      {face && (
        <g fill="#f3d16b">
          <path d="m11 31 2-6 2 6 6 2-6 2-2 6-2-6-6-2z" />
          <path d="m106 17 2-5 2 5 5 2-5 2-2 5-2-5-5-2z" />
        </g>
      )}
      {(!cloudy || code < 3) && (
        <g transform={cloudy ? "translate(33,0) scale(.71)" : undefined}>
          {moon ? (
            <path
              d="M92 12C63 30 63 72 88 90c8 6 18 9 29 9-19 25-58 30-84 10C7 89 4 54 22 29 39 7 67 1 92 12Z"
              fill={"url(#" + id + "sun)"}
            />
          ) : (
            <>
              <g stroke="#ffc53d" strokeWidth="6" strokeLinecap="round">
                {Array.from({ length: 8 }, (_, i) => (
                  <path
                    key={i}
                    d="M64 5v9"
                    transform={`rotate(${i * 45} 64 64)`}
                  />
                ))}
              </g>
              <circle cx="64" cy="64" r="41" fill={"url(#" + id + "sun)"} />
            </>
          )}
        </g>
      )}
      {cloudy && (
        <path
          d="M28 94C1 93 1 59 23 54c4-26 39-35 56-13 22-4 38 11 36 29 11 16-1 25-18 25Z"
          fill={"url(#" + id + "cloud)"}
        />
      )}
      {face && (
        <g transform={body === "moon" ? "translate(-18,10)" : undefined}>
          <g fill="#fff">
            <ellipse cx="52" cy="61" rx="8" ry="9" />
            <ellipse cx="70" cy="61" rx="8" ry="9" />
          </g>
          <g fill="#2b2838">
            <circle cx="54" cy="63" r="3.6" />
            <circle cx="72" cy="63" r="3.6" />
          </g>
          <path
            d="M56 77q6 5 12-1"
            fill="none"
            stroke="#514052"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      )}
      {wet &&
        (code >= 95 ? (
          <path d="m62 87-10 21h12l-4 14 24-29H70l6-6z" fill="#ffd54b" />
        ) : (
          <g stroke="#65aaff" strokeWidth="6" strokeLinecap="round">
            <path d="m38 101-5 10m27-10-5 10m27-10-5 10" />
          </g>
        ))}
      {snowy && (
        <g fill="white">
          {[38, 58, 78].map((x, i) => (
            <circle key={x} cx={x} cy={105 + (i % 2) * 4} r="4" />
          ))}
        </g>
      )}
    </svg>
  );
}
