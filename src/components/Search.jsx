import { useEffect, useRef, useState } from "react";
import { Search as Lens, MapPin, X } from "lucide-react";
import { search } from "../services/weather";
import { read, save } from "../utils/weather";
export function Search({ choose }) {
  const [value, setValue] = useState(""),
    [open, setOpen] = useState(false),
    [items, setItems] = useState([]),
    [message, setMessage] = useState(""),
    [index, setIndex] = useState(-1);
  const input = useRef(null);
  const [history, setHistory] = useState(() => {
    const saved = read("search-history", []);
    return Array.isArray(saved) ? saved.filter(q => typeof q === "string" && q.trim().length >= 2) : [];
  });
  const showHistory = !value.trim() && history.length > 0;
  const options = showHistory ? history : items;
  useEffect(() => {
    save("search-history", history);
  }, [history]);
  useEffect(() => {
    const key = (e) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    setItems([]);
    setIndex(-1);
    const query = value.trim();
    if (query.length < 2) {
      setMessage("Введите хотя бы две буквы");
      return;
    }
    const ctrl = new AbortController();
    setMessage("Ищем города…");
    const t = setTimeout(async () => {
      try {
        const result = await search(
          query,
          AbortSignal.any([ctrl.signal, AbortSignal.timeout(9000)]),
        );
        if (!ctrl.signal.aborted) {
          setItems(result);
          setMessage(result.length ? "" : "Город не найден");
          if (result.length) {
            setHistory(previous => [
              query,
              ...previous.filter(q => q.toLowerCase() !== query.toLowerCase()),
            ]);
          }
        }
      } catch {
        if (!ctrl.signal.aborted)
          setMessage("Не удалось загрузить подсказки. Проверьте сеть.");
      }
    }, 280);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [value]);
  const select = (c) => {
    choose(c);
    setValue("");
    setOpen(false);
    input.current?.blur();
  };
  const removeFromHistory = (query) => {
    input.current?.focus();
    setIndex(-1);
    setHistory((previous) =>
      query === undefined ? [] : previous.filter((item) => item !== query),
    );
  };
  return (
    <div
      className="relative order-first flex h-11 min-w-0 flex-1 items-center gap-2 rounded-sm bg-control px-4 text-zinc-400 focus-within:ring-1 focus-within:ring-zinc-500 max-[700px]:h-9"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <Lens size={17} />
      <input id="city-search" className="min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none"
        ref={input}
        value={value}
        aria-label="Поиск города"
        placeholder="Найти город"
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setValue(e.target.value);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setOpen(false);
            input.current?.blur();
          }
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setIndex(Math.min(index + 1, options.length - 1));
          }
          if (e.key === "ArrowUp") {
            e.preventDefault();
            setIndex(Math.max(0, index - 1));
          }
          if (e.key === "Enter" && open && options.length) {
            const option = options[Math.max(0, index)];
            if (showHistory) setValue(option);
            else select(option);
          }
        }}
      />
      {value && (
        <button
          aria-label="Очистить поиск"
          onClick={() => {
            setValue("");
            input.current?.focus();
          }}
        >
          <X size={15} />
        </button>
      )}
      {open && (
        <div className="absolute left-0 top-full z-30 mt-2 max-h-80 w-full min-w-[min(290px,85vw)] overflow-y-auto rounded-sm border border-white/10 bg-[#27272a] p-2 text-sm text-white">
          {showHistory && (
            <div className="flex flex-wrap items-center justify-between gap-x-2 px-2">
              <p className="py-2 text-zinc-300">История поиска</p>
              <button
                type="button"
                className="rounded px-1 py-2 text-xs text-zinc-300 hover:text-white hover:underline"
                onClick={() => removeFromHistory()}
              >
                Очистить всё
              </button>
            </div>
          )}
          {!showHistory && message && <p className="p-2 text-zinc-300" role="status">{message}</p>}
          {showHistory && history.map((query, i) => (
            <div key={query} className="flex items-center gap-1">
              <button
                type="button"
                className={`min-w-0 flex-1 truncate rounded-sm p-2 text-left hover:bg-zinc-700 ${index === i ? "bg-zinc-700" : ""}`}
                onClick={() => {
                  setValue(query);
                  input.current?.focus();
                }}
              >
                {query}
              </button>
              <button
                type="button"
                aria-label={`Удалить запрос «${query}» из истории`}
                className="grid size-9 shrink-0 place-items-center rounded-sm text-zinc-300 hover:bg-zinc-700 hover:text-white"
                onClick={() => removeFromHistory(query)}
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          ))}
          {!showHistory && items.map((c, i) => (
            <button
              className={`flex w-full items-center gap-2 rounded-sm p-2 text-left hover:bg-zinc-700 ${index === i ? "bg-zinc-700" : ""}`}
              key={c.latitude + "," + c.longitude}
              onClick={() => select(c)}
            >
              <MapPin size={16} />
              <span>
                {c.name}
                <small className="block text-zinc-400">{c.country}</small>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
