import {
  bodyIndex,
  formatKm,
  PLANETS,
  SUN,
  type CelestialBody,
} from "../data/bodies";

interface Props {
  body: CelestialBody | null;
  onClose: () => void;
}

/* bar scales: sqrt for size/distance, log for period */
const maxDiameter = SUN.diameterKm;
const maxAU = PLANETS[PLANETS.length - 1].distanceAU;
const maxPeriod = PLANETS[PLANETS.length - 1].periodDays;

function Bar({ label, value, frac, color }: { label: string; value: string; frac: number; color: string }) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-mist-500">{label}</span>
        <span className="text-right font-mono text-[11.5px] text-mist-100">{value}</span>
      </div>
      <div className="h-[3px] overflow-hidden rounded-full bg-white/8">
        <div
          className="anim-bar h-full rounded-full"
          style={{
            width: `${Math.max(2.5, Math.min(100, frac * 100))}%`,
            background: `linear-gradient(90deg, ${color}88, ${color})`,
            boxShadow: `0 0 8px ${color}66`,
          }}
        />
      </div>
    </div>
  );
}

export default function InfoPanel({ body, onClose }: Props) {
  if (!body) return null;
  const idx = bodyIndex(body.id);
  const isPlanet = body.kind !== "star";

  return (
    <aside
      key={body.id}
      aria-label={`${body.name} details`}
      className="anim-card nice-scroll pointer-events-auto absolute inset-x-3 bottom-[172px] z-30 max-h-[42vh] overflow-y-auto rounded-xl border border-white/10 bg-space-900/92 p-5 shadow-[0_-14px_50px_rgba(0,0,0,0.5)] backdrop-blur-md md:inset-x-auto md:bottom-auto md:left-auto md:right-6 md:top-1/2 md:max-h-[calc(100vh-170px)] md:w-[352px] md:-translate-y-1/2 md:rounded-lg md:p-6"
    >
      {/* header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="anim-rise font-mono text-[10px] uppercase tracking-[0.26em]" style={{ color: body.color, animationDelay: "0.03s" }}>
            {String(idx).padStart(2, "0")} · {body.kind}
          </div>
          <h2 className="anim-rise mt-1 font-display text-[26px] font-bold leading-tight text-white md:text-3xl" style={{ animationDelay: "0.07s" }}>
            {body.name}
          </h2>
          <div className="anim-rise mt-2 h-[3px] w-12 rounded-full" style={{ background: body.color, boxShadow: `0 0 10px ${body.color}` , animationDelay: "0.1s" }} />
        </div>
        <button
          onClick={onClose}
          aria-label="Close details"
          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/12 text-mist-300 transition-all duration-150 hover:rotate-90 hover:border-white/30 hover:text-white"
        >
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
      </div>

      {/* headline figures */}
      <div className="anim-rise mt-5 space-y-3.5" style={{ animationDelay: "0.14s" }}>
        <Bar
          label="Diameter (size)"
          value={formatKm(body.diameterKm)}
          frac={Math.sqrt(body.diameterKm / maxDiameter)}
          color={body.color}
        />
        {isPlanet && (
          <>
            <Bar
              label="Distance from Sun"
              value={body.distanceLabel}
              frac={Math.sqrt(body.distanceAU / maxAU)}
              color={body.color}
            />
            <Bar
              label="Orbital period (year)"
              value={body.periodLabel}
              frac={Math.log(body.periodDays) / Math.log(maxPeriod)}
              color={body.color}
            />
          </>
        )}
      </div>

      {/* telemetry grid */}
      <div className="anim-rise mt-6 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-white/8 pt-4" style={{ animationDelay: "0.2s" }}>
        {body.stats.map(([k, v]) => (
          <div key={k} className={body.stats.length % 2 === 1 && k === body.stats[body.stats.length - 1][0] ? "col-span-2" : ""}>
            <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-mist-500">{k}</div>
            <div className="mt-0.5 text-[13px] font-semibold text-mist-100">{v}</div>
          </div>
        ))}
      </div>

      {/* field note */}
      <div className="anim-rise mt-5 rounded-r-md border-l-2 py-2.5 pl-3.5 pr-2" style={{ borderColor: body.color, background: `linear-gradient(90deg, ${body.color}14, transparent)`, animationDelay: "0.26s" }}>
        <div className="font-mono text-[9px] uppercase tracking-[0.24em]" style={{ color: body.color }}>
          Field note
        </div>
        <p className="mt-1.5 text-[13px] leading-relaxed text-mist-300">{body.note}</p>
      </div>

      <div className="mt-4 text-right font-mono text-[9px] uppercase tracking-[0.2em] text-mist-500">
        figures: NASA planetary fact sheet
      </div>
    </aside>
  );
}
