import { useEffect, useRef, useState } from "react";
import {
  CYCLES,
  EVENTS,
  EVENT_TYPE_META,
  HUMAN_LIFETIME_YEARS,
  SIGNS,
  YEAR_POINTS,
} from "../data/almanac";

/* ---------------- scroll reveal ---------------- */

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={`reveal ${inView ? "is-in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function SectionHead({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <Reveal className="mb-6 md:mb-8">
      <div className="font-mono text-[10px] uppercase tracking-[0.32em] text-ion-400">{kicker}</div>
      <h2 className="mt-2 font-display text-[22px] font-bold leading-tight text-white md:text-[30px]">
        {title}
      </h2>
      {sub && (
        <p className="mt-3 max-w-[62ch] text-[13.5px] leading-relaxed text-mist-300">{sub}</p>
      )}
    </Reveal>
  );
}

/* ---------------- zodiac wheel ---------------- */

const polar = (deg: number, r: number) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: 180 + r * Math.cos(rad), y: 180 + r * Math.sin(rad) };
};
const theta = (signIndex: number, degree: number) => signIndex * 30 + degree;

function CycleWheel() {
  const marked = EVENTS.filter((e) => e.signIndex !== undefined);
  return (
    <div className="relative mx-auto w-full max-w-[400px]">
      <svg viewBox="0 0 360 360" className="w-full" role="img" aria-label="Zodiac wheel with the 2026 events placed by sign and degree">
        {/* rotating degree ticks */}
        <g className="wheel-ticks" stroke="rgba(148,163,214,0.3)">
          {Array.from({ length: 72 }, (_, i) => {
            const a = i * 5;
            const p1 = polar(a, 156);
            const p2 = polar(a, a % 30 === 0 ? 166 : 161);
            return <line key={a} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} strokeWidth={a % 30 === 0 ? 1.2 : 0.5} />;
          })}
        </g>

        {/* outer ring */}
        <circle cx="180" cy="180" r="156" fill="none" stroke="rgba(148,163,214,0.22)" strokeWidth="1" />
        <circle cx="180" cy="180" r="112" fill="none" stroke="rgba(148,163,214,0.16)" strokeWidth="1" />

        {/* sign boundaries + glyphs */}
        {SIGNS.map((s, i) => {
          const p1 = polar(i * 30, 112);
          const p2 = polar(i * 30, 156);
          const g = polar(i * 30 + 15, 134);
          return (
            <g key={s.name}>
              <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="rgba(148,163,214,0.18)" strokeWidth="0.8" />
              <text
                x={g.x}
                y={g.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="13.5"
                fill="rgba(190,202,232,0.66)"
              >
                {s.glyph}
              </text>
            </g>
          );
        })}

        {/* Uranus–Pluto air trine */}
        {(() => {
          const a = polar(theta(2, 4), 96);
          const b = polar(theta(10, 3), 96);
          return (
            <line
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="rgba(63,211,236,0.45)"
              strokeWidth="1"
              strokeDasharray="3 5"
            />
          );
        })()}

        {/* event markers (Neptune ingress offset slightly so the 0° Aries pair reads) */}
        {marked.map((e, i) => {
          const deg =
            e.title === "Neptune enters Aries"
              ? 358
              : e.title === "Saturn conjunct Neptune at 0° Aries"
                ? 3
                : theta(e.signIndex!, e.degree ?? 0);
          const p = polar(deg, 96);
          const meta = EVENT_TYPE_META[e.type];
          const hollow = e.type === "ongoing";
          return (
            <circle
              key={i}
              className="wheel-dot"
              cx={p.x}
              cy={p.y}
              r={e.type === "conjunction" ? 6 : 4.6}
              fill={hollow ? "rgba(6,10,22,0.9)" : meta.color}
              stroke={meta.color}
              strokeWidth={hollow ? 1.6 : 1}
            >
              <title>{`${e.date} — ${e.title} (${SIGNS[e.signIndex!].name} ${e.degree ?? 0}°)`}</title>
            </circle>
          );
        })}

        {/* hub */}
        <circle cx="180" cy="180" r="52" fill="rgba(6,10,22,0.88)" stroke="rgba(148,163,214,0.25)" strokeWidth="1" />
        <text x="180" y="177" textAnchor="middle" fontFamily="Unbounded, sans-serif" fontWeight="700" fontSize="23" fill="#f4f7ff">
          2026
        </text>
        <text x="180" y="196" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="6.5" letterSpacing="2.4" fill="rgba(148,163,214,0.85)">
          CYCLE WHEEL
        </text>
      </svg>

      {/* legend */}
      <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1.5">
        {(["conjunction", "ingress", "solar", "lunar", "ongoing"] as const).map((t) => (
          <span key={t} className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-mist-500">
            <span
              className="h-2 w-2 rounded-full"
              style={
                t === "ongoing"
                  ? { border: `1.5px solid ${EVENT_TYPE_META[t].color}` }
                  : { background: EVENT_TYPE_META[t].color, boxShadow: `0 0 6px ${EVENT_TYPE_META[t].color}` }
              }
            />
            {EVENT_TYPE_META[t].label}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------------- cycle ladder ---------------- */

const LIFE_DAYS = HUMAN_LIFETIME_YEARS * 365.25;
const MAX_DAYS = CYCLES[CYCLES.length - 1].days;
const logPos = (d: number) => Math.log10(d) / Math.log10(MAX_DAYS);
const LIFE_PCT = logPos(LIFE_DAYS) * 100;

function ratioChip(days: number): string {
  if (days <= LIFE_DAYS) {
    const n = Math.round(LIFE_DAYS / days);
    return n >= 1000 ? `~${(n / 1000).toFixed(0)}k× per life` : `~${n}× per life`;
  }
  const n = days / LIFE_DAYS;
  if (n < 1.5) return "≈ one long life";
  return `1 = ${Math.round(n)} lifetimes`;
}

function CycleLadder() {
  return (
    <div>
      {CYCLES.map((c, i) => {
        const hue = 197 - (i / (CYCLES.length - 1)) * 157; // cyan → amber
        const col = `hsl(${hue} 85% 62%)`;
        const width = Math.max(2.4, logPos(c.days) * 100);
        return (
          <Reveal key={c.name} delay={i * 30}>
            <div className="group rounded-md px-2 py-2.5 transition-colors hover:bg-white/[0.025]">
              <div className="grid grid-cols-[128px_1fr] items-center gap-3 md:grid-cols-[200px_1fr]">
                <div className="min-w-0">
                  <div className="truncate text-[13.5px] font-semibold text-mist-100">{c.name}</div>
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-mist-500">{c.tag}</div>
                </div>
                <div className="relative h-6">
                  {/* human-lifetime reference line */}
                  <div className="absolute bottom-[-6px] top-[-6px] w-px bg-white/14" style={{ left: `${LIFE_PCT}%` }} />
                  <div
                    className="absolute top-1/2 h-[7px] -translate-y-1/2 rounded-full transition-all duration-300 group-hover:brightness-125"
                    style={{
                      left: 0,
                      width: `${width}%`,
                      background: `linear-gradient(90deg, ${col}33, ${col})`,
                      boxShadow: `0 0 12px ${col}44`,
                    }}
                  />
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 font-mono text-[9px] text-mist-500 transition-colors group-hover:text-mist-300">
                    {ratioChip(c.days)}
                  </div>
                </div>
              </div>
              <div className="mt-1.5 pl-2 text-[12.5px] leading-relaxed text-mist-500 transition-colors group-hover:text-mist-300 md:pl-[212px]">
                {c.human}
              </div>
            </div>
          </Reveal>
        );
      })}
      <Reveal delay={100}>
        <div className="mt-3 flex items-center gap-2 px-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-mist-500">
          <span className="inline-block h-3 w-px bg-white/40" />
          one human life ≈ {HUMAN_LIFETIME_YEARS} years — the bars are a logarithmic ruler
        </div>
      </Reveal>
    </div>
  );
}

/* ---------------- main drawer ---------------- */

export default function Almanac({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Celestial almanac of 2026">
      <div className="absolute inset-0 bg-space-950/78 backdrop-blur-[3px]" onClick={onClose} />
      <aside className="almanac-bg nice-scroll anim-drawer absolute inset-y-0 right-0 w-full overflow-y-auto border-l border-white/10 bg-space-900/96 shadow-[-24px_0_80px_rgba(0,0,0,0.6)] md:w-[min(880px,94vw)]">
        {/* header */}
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-white/8 bg-space-900/90 px-5 py-3.5 backdrop-blur-md md:px-10">
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-solar-300">
            Celestial Almanac · 2026
          </span>
          <button
            onClick={onClose}
            aria-label="Close almanac"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 text-mist-300 transition-all hover:border-white/30 hover:text-white"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </header>

        <div className="px-5 py-8 md:px-10 md:py-12">
          {/* intro */}
          <Reveal>
            <h1 className="font-display text-[30px] font-black leading-[1.08] text-white md:text-[44px]">
              The year the sky
              <br />
              <span className="text-outline">changed its mind</span>
            </h1>
            <p className="mt-5 max-w-[66ch] text-[14px] leading-relaxed text-mist-300">
              Every culture read the sky as a clock long before it was a map. Astronomy keeps the
              clock — the dates below are real orbital mechanics. Astrology keeps the stories
              people told while watching it — the meanings below are that tradition, offered as
              mythology, not meteorology. Both agree on one thing:{" "}
              <span className="text-solar-300">2026 was a hinge</span>.
            </p>
          </Reveal>

          {/* wheel */}
          <section className="mt-12">
            <SectionHead
              kicker="At a glance"
              title="Where the year landed on the wheel"
              sub="Each dot is an event, placed at the zodiac sign and degree where it occurred. The dashed line is the Uranus–Pluto trine — an air-sign alliance running 2026 to 2028. Hover any dot for its date."
            />
            <Reveal delay={80}>
              <CycleWheel />
            </Reveal>
          </section>

          {/* timeline */}
          <section className="mt-16">
            <SectionHead
              kicker="Chronology"
              title="The events, in order"
              sub="Thirteen dated events and one long undercurrent — from the outer planets changing houses to three windows of Mercury retrograde."
            />
            <div className="relative ml-2">
              <div className="absolute bottom-2 left-0 top-1 w-px bg-gradient-to-b from-ion-400/50 via-white/12 to-transparent" />
              {EVENTS.map((e, i) => {
                const meta = EVENT_TYPE_META[e.type];
                return (
                  <Reveal key={e.title} delay={Math.min(i * 35, 240)}>
                    <div className="group relative pb-7 pl-7 md:pl-9">
                      <span
                        className="absolute left-0 top-1.5 h-2.5 w-2.5 -translate-x-1/2 rounded-full border transition-all duration-200 group-hover:scale-150"
                        style={{
                          background: e.type === "ongoing" ? "#0a1122" : meta.color,
                          borderColor: meta.color,
                          boxShadow: `0 0 10px ${meta.color}66`,
                        }}
                      />
                      <div className="font-mono text-[10px] uppercase tracking-[0.22em]" style={{ color: meta.color }}>
                        {e.date} · {meta.label}
                      </div>
                      <h3 className="mt-1 text-[16px] font-semibold text-white transition-colors group-hover:text-ion-300">
                        {e.title}
                      </h3>
                      <p className="mt-1.5 max-w-[64ch] text-[13px] leading-relaxed text-mist-300">
                        {e.text}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </section>

          {/* significance */}
          <section className="mt-16">
            <SectionHead
              kicker="Alignment & meaning"
              title="What the year meant"
              sub="Read as a whole, the four threads above weave into a single argument about 2026."
            />
            <div className="space-y-2">
              {YEAR_POINTS.map((p, i) => (
                <Reveal key={p.num} delay={i * 60}>
                  <div className="group grid grid-cols-[64px_1fr] gap-4 border-t border-white/8 py-6 transition-colors hover:border-solar-400/40 md:grid-cols-[96px_1fr] md:gap-6">
                    <div className="font-display text-[34px] font-black leading-none text-white/12 transition-colors duration-300 group-hover:text-solar-400/45 md:text-[48px]">
                      {p.num}
                    </div>
                    <div>
                      <h3 className="font-display text-[16px] font-bold text-white md:text-[19px]">
                        {p.title}
                      </h3>
                      <p className="mt-2 max-w-[68ch] text-[13.5px] leading-relaxed text-mist-300">
                        {p.body}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          {/* nested cycles */}
          <section className="mt-16">
            <SectionHead
              kicker="Nested scales"
              title="The ladder of cycles, down to human size"
              sub="Every rhythm contains the one above it: days build months, months build years, years build returns, returns build eras. Here is the whole staircase, drawn on a logarithmic ruler so a day and the Great Year fit on one page. The pale vertical line is one human life."
            />
            <CycleLadder />
          </section>

          {/* closing */}
          <section className="mt-16 border-t border-white/8 pt-8">
            <Reveal>
              <h2 className="font-display text-[20px] font-bold text-white md:text-[26px]">
                Down to one human's comprehension
              </h2>
              <div className="mt-4 max-w-[68ch] space-y-4 text-[13.5px] leading-relaxed text-mist-300">
                <p>
                  A day is a breath. A month is a mood. A year is a promise you can keep. Jupiter is
                  a chapter; Saturn is adulthood itself — you meet it at thirty and again at sixty,
                  and both times it asks what you built. Beyond that the cycles outlive you, but
                  they do not outlive your ability to <em className="not-italic text-mist-100">know they are turning</em>:
                  your grandparents' world was one Uranus ago; the United States is one Neptune old;
                  every empire you can name fits inside a single Pluto-year.
                </p>
                <p>
                  That is the whole trick of the cyclic view: not prophecy, but scale. The sky hands
                  you a set of nested clocks, and each one teaches you what the next-smaller one is
                  for. 2026 mattered because three of those clocks — the 36-year, the 84-year and
                  the 165-year — chimed at once, at the very first degree of the wheel.
                </p>
                <p className="border-l-2 border-solar-400/50 pl-4 font-mono text-[11.5px] text-mist-500">
                  An honest note: the dates are astronomy. The meanings are the oldest stories we
                  told about the clock — read them the way you read poetry, not weather reports.
                  The orrery behind this page shows the mechanism; the almanac keeps the myth.
                </p>
              </div>
              <div className="mt-8 flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-mist-500">
                <span className="rounded border border-white/12 px-1.5 py-0.5">A</span> toggle almanac
                <span className="rounded border border-white/12 px-1.5 py-0.5">Esc</span> close
              </div>
            </Reveal>
          </section>
        </div>
      </aside>
    </div>
  );
}
