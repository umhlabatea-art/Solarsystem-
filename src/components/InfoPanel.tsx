import type { CelestialBody } from "../data/bodies";
import { ALL_BODIES, bodyIndex, formatKm } from "../data/bodies";

interface Props {
  body: CelestialBody;
  onClose: () => void;
  onNavigate: (id: string) => void;
}

const MAX_DIAMETER = 1392700;
const MAX_DISTANCE = 4498;
const MAX_PERIOD = 60190;

function diaWidth(km: number): number {
  const w = (Math.log10(km) - Math.log10(4000)) / (Math.log10(MAX_DIAMETER) - Math.log10(4000));
  return Math.max(4, Math.min(100, w * 100));
}
function distWidth(au: number): number {
  const w = Math.sqrt(au / MAX_DISTANCE);
  return Math.max(4, Math.min(100, w * 100));
}
function periodWidth(days: number): number {
  const w = Math.sqrt(days / MAX_PERIOD);
  return Math.max(4, Math.min(100, w * 100));
}

const KIND_LABEL: Record<CelestialBody["kind"], string> = {
  star: "G-type Star",
  terrestrial: "Terrestrial World",
  "gas giant": "Gas Giant",
  "ice giant": "Ice Giant",
};

function Row({
  label,
  value,
  display,
  width,
  accent,
  delay,
}: {
  label: string;
  value: string;
  display?: string;
  width: number;
  accent: string;
  delay: number;
}) {
  return (
    <div className="py-2.5">
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-mist-500">
          {label}
        </span>
        <span className="text-right font-mono text-[12.5px] text-mist-100">{value}</span>
      </div>
      <div className="h-[5px] overflow-hidden rounded-full bg-white/8">
        <div
          className="anim-bar h-full rounded-full"
          style={{
            width: `${width}%`,
            background: `linear-gradient(90deg, ${accent}, ${accent}66)`,
            boxShadow: `0 0 12px ${accent}66`,
            animationDelay: `${delay}ms`,
          }}
        />
      </div>
      {display && (
        <div className="mt-1 text-right font-mono text-[9.5px] tracking-wide text-mist-500">
          {display}
        </div>
      )}
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-2 mt-5 font-mono text-[10px] uppercase tracking-[0.24em] text-mist-500">
      {children}
    </h3>
  );
}

export default function InfoPanel({ body, onClose, onNavigate }: Props) {
  const i = bodyIndex(body.id);
  const prev = ALL_BODIES[(i + ALL_BODIES.length - 1) % ALL_BODIES.length];
  const next = ALL_BODIES[(i + 1) % ALL_BODIES.length];
  const accent = body.color;
  const atmSum = body.atmosphere.reduce((s, g) => s + g.pct, 0);

  return (
    <aside
      key={body.id}
      role="dialog"
      aria-label={`${body.name} details`}
      className="anim-card nice-scroll pointer-events-auto absolute inset-x-3 bottom-[188px] z-30 max-h-[46vh] overflow-y-auto rounded-xl border border-white/10 bg-space-900/92 p-5 shadow-[0_-14px_50px_rgba(0,0,0,0.5)] backdrop-blur-md md:inset-x-auto md:bottom-auto md:left-auto md:right-6 md:top-1/2 md:max-h-[calc(100vh-170px)] md:w-[362px] md:-translate-y-1/2 md:rounded-lg md:p-6"
    >
      {/* header */}
      <div className="mb-4 flex items-start gap-3.5">
        <span
          className="mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full"
          style={{ background: accent, boxShadow: `0 0 16px ${accent}` }}
        />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-[21px] font-bold leading-none text-white">
            {body.name}
          </h2>
          <p
            className="mt-1.5 font-mono text-[10.5px] uppercase tracking-[0.2em]"
            style={{ color: accent }}
          >
            {KIND_LABEL[body.kind]}
          </p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close panel"
          className="rounded-md p-1.5 text-mist-500 transition-colors hover:bg-white/5 hover:text-white"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      {/* orbital telemetry */}
      <SectionTitle>Orbital Telemetry</SectionTitle>
      <div className="divide-y divide-white/6 rounded-lg border border-white/8 bg-white/[0.03] px-4 py-1">
        <Row
          label="Diameter"
          value={formatKm(body.diameterKm)}
          display={`${Math.max(1, Math.round(body.diameterKm / 12742))}× Earth`}
          width={diaWidth(body.diameterKm)}
          accent={accent}
          delay={60}
        />
        <Row
          label="Distance from Sun"
          value={body.distanceLabel}
          display={
            body.distanceAU > 0
              ? `light-travel ${body.distanceAU < 2 ? Math.round(body.distanceAU * 8.3) + " min" : (body.distanceAU * 8.3 / 60).toFixed(1) + " h"}`
              : "all planets orbit this body"
          }
          width={body.distanceAU > 0 ? distWidth(body.distanceAU) : 100}
          accent={accent}
          delay={130}
        />
        <Row
          label="Orbital period"
          value={body.periodLabel}
          display={body.periodDays > 0 ? `${body.periodDays.toLocaleString("en-US")} Earth days` : "one galactic year"}
          width={body.periodDays > 0 ? periodWidth(body.periodDays) : 100}
          accent={accent}
          delay={200}
        />
      </div>

      {/* surface dossier */}
      <SectionTitle>Surface · Close-Proximity Scan</SectionTitle>
      <div className="rounded-lg border border-white/8 bg-white/[0.03] p-4">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-[12.5px] font-semibold text-mist-100">{body.surfaceType}</span>
          <span
            className="shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9px] tracking-wide"
            style={{ borderColor: `${accent}55`, color: accent }}
          >
            {body.pressure}
          </span>
        </div>
        <p className="text-[12.5px] leading-relaxed text-mist-300">{body.surface}</p>
      </div>

      {/* atmosphere */}
      <SectionTitle>Atmospheric Composition</SectionTitle>
      <div className="rounded-lg border border-white/8 bg-white/[0.03] p-4">
        <div className="flex h-[10px] w-full overflow-hidden rounded-full">
          {body.atmosphere.map((g, gi) => (
            <div
              key={g.gas}
              className="anim-bar h-full"
              title={`${g.gas} ${g.pct}%`}
              style={{
                width: `${Math.max(2.2, (g.pct / atmSum) * 100)}%`,
                background: g.color,
                opacity: 0.55 + 0.45 * (1 - gi / body.atmosphere.length),
                animationDelay: `${gi * 70 + 120}ms`,
                borderRight: gi < body.atmosphere.length - 1 ? "1px solid rgba(7,11,23,0.9)" : "none",
              }}
            />
          ))}
        </div>
        <ul className="mt-2.5 space-y-1">
          {body.atmosphere.map((g) => (
            <li key={g.gas} className="flex items-center gap-2 font-mono text-[10.5px] text-mist-300">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: g.color }} />
              <span className="flex-1">{g.gas}</span>
              <span className="text-mist-100">{g.pct < 0.1 ? "tr." : `${g.pct}%`}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* stats */}
      <SectionTitle>Mission Data</SectionTitle>
      <dl className="grid grid-cols-1 gap-x-4 gap-y-1.5 rounded-lg border border-white/8 bg-white/[0.03] p-4">
        {body.stats.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-3">
            <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-mist-500">{k}</dt>
            <dd className="text-right font-mono text-[11px] text-mist-100">{v}</dd>
          </div>
        ))}
      </dl>

      {/* note */}
      <p className="mt-4 border-l-2 py-0.5 pl-3 text-[12px] italic leading-relaxed text-mist-300" style={{ borderColor: accent }}>
        {body.note}
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3">
        <button
          onClick={() => onNavigate(prev.id)}
          className="group flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-wider text-mist-500 transition-colors hover:text-white"
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:-translate-x-0.5">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          {prev.name.replace("The ", "")}
        </button>
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-mist-500/70">
          esc releases focus
        </span>
        <button
          onClick={() => onNavigate(next.id)}
          className="group flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-wider text-mist-500 transition-colors hover:text-white"
        >
          {next.name.replace("The ", "")}
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-0.5">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </div>
    </aside>
  );
}
