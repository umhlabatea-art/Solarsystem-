import { ALL_BODIES } from "../data/bodies";

interface Props {
  selectedId: string | null;
  hoveredId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

export default function BodyRail({ selectedId, hoveredId, onSelect, onHover }: Props) {
  return (
    <>
      {/* desktop: slim dot ladder on the left edge */}
      <nav
        aria-label="Celestial bodies"
        className="pointer-events-auto absolute left-4 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-center gap-1.5 md:flex"
      >
        {ALL_BODIES.map((b, i) => {
          const active = selectedId === b.id;
          const hovered = hoveredId === b.id;
          return (
            <button
              key={b.id}
              onClick={() => onSelect(b.id)}
              onMouseEnter={() => onHover(b.id)}
              onMouseLeave={() => onHover(null)}
              aria-label={b.name}
              className={`anim-rise group relative flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-200 ${
                active
                  ? "border-white/25 bg-white/8"
                  : hovered
                    ? "border-white/15 bg-white/5"
                    : "border-transparent hover:border-white/12 hover:bg-white/4"
              }`}
              style={{ animationDelay: `${0.04 * i + 0.2}s` }}
            >
              <span
                className="rounded-full transition-transform duration-200 group-hover:scale-125"
                style={{
                  width: b.kind === "star" ? 13 : 9,
                  height: b.kind === "star" ? 13 : 9,
                  background: b.color,
                  boxShadow: active || hovered ? `0 0 12px ${b.color}` : `0 0 6px ${b.color}88`,
                }}
              />
              <span className="pointer-events-none absolute left-10 top-1/2 flex -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-md border border-white/10 bg-space-900/95 px-2.5 py-1 opacity-0 shadow-lg backdrop-blur-sm transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 -translate-x-1">
                <span className="text-[11.5px] font-medium text-white">{b.name}</span>
                <span className="font-mono text-[9px] text-mist-500">
                  {b.kind === "star" ? "STAR" : `${b.distanceAU.toFixed(2)} AU`}
                </span>
              </span>
            </button>
          );
        })}
      </nav>

      {/* mobile: horizontal chip strip */}
      <nav
        aria-label="Celestial bodies"
        className="pointer-events-auto absolute inset-x-0 top-[104px] z-10 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden"
      >
        {ALL_BODIES.map((b) => {
          const active = selectedId === b.id;
          return (
            <button
              key={b.id}
              onClick={() => onSelect(b.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-all duration-150 ${
                active
                  ? "border-white/25 bg-white/10 text-white"
                  : "border-white/10 bg-space-800/70 text-mist-300 backdrop-blur-sm"
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: b.color, boxShadow: `0 0 6px ${b.color}` }} />
              {b.name.replace("The ", "")}
            </button>
          );
        })}
      </nav>
    </>
  );
}
