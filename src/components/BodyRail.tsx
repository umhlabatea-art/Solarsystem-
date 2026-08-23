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
      {/* desktop: vertical rail on the left edge */}
      <nav
        aria-label="Celestial bodies"
        className="pointer-events-auto absolute left-4 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-0.5 md:flex"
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
              className={`anim-rise group flex w-[168px] items-center gap-2.5 rounded-lg border px-3 py-[7px] text-left transition-all duration-200 ${
                active
                  ? "border-white/20 bg-white/8"
                  : hovered
                    ? "border-white/10 bg-white/5"
                    : "border-transparent hover:bg-white/4"
              }`}
              style={{ animationDelay: `${0.05 * i + 0.2}s` }}
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full transition-transform duration-200 group-hover:scale-125"
                style={{
                  background: b.color,
                  boxShadow: active || hovered ? `0 0 10px ${b.color}` : `0 0 5px ${b.color}88`,
                }}
              />
              <span
                className={`flex-1 text-[12.5px] font-medium tracking-wide transition-colors ${
                  active ? "text-white" : "text-mist-300 group-hover:text-white"
                }`}
              >
                {b.name}
              </span>
              <span className="font-mono text-[9.5px] text-mist-500">
                {b.kind === "star" ? "STAR" : `${b.distanceAU.toFixed(2)} AU`}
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
