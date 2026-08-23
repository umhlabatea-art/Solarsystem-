import { memo, useEffect, useRef, useState } from "react";
import { MOON_SYNODIC, moonPhase, phaseName } from "../data/bodies";

const TAU = Math.PI * 2;

/* ---------- procedural phase disc (canvas) ---------- */

export const PhaseDisc = memo(function PhaseDisc({
  phase,
  size,
  className,
}: {
  phase: number;
  size: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(size * dpr);
    c.height = Math.round(size * dpr);
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2 - 0.75;

    /* dark base */
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fillStyle = "#151b2e";
    ctx.fill();

    /* lit region: half disc ± terminator ellipse */
    const k = Math.cos(TAU * phase);
    const waxing = phase < 0.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2, !waxing);
    ctx.ellipse(
      cx,
      cy,
      Math.max(0.01, Math.abs(k) * r),
      r,
      0,
      Math.PI / 2,
      -Math.PI / 2,
      k > 0 ? waxing : !waxing,
    );
    ctx.closePath();
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.15, cx, cy, r);
    g.addColorStop(0, "#f6f2e2");
    g.addColorStop(1, "#c6c1ad");
    ctx.fillStyle = g;
    ctx.fill();

    /* rim */
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.strokeStyle = "rgba(148,163,214,0.28)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }, [phase, size]);
  return <canvas ref={ref} style={{ width: size, height: size }} className={className} />;
});

/* ---------- calendar card ---------- */

interface Props {
  days: number;
  onJump: (day: number) => void;
}

export default function MoonCalendar({ days, onJump }: Props) {
  const [open, setOpen] = useState<boolean>(() =>
    typeof window === "undefined" ? true : window.innerWidth >= 768,
  );

  const p = moonPhase(days);
  const illum = Math.round(((1 - Math.cos(TAU * p)) / 2) * 100);
  const age = (p * MOON_SYNODIC).toFixed(1);
  const toFull = ((0.5 - p + 1) % 1) * MOON_SYNODIC;
  const toNew = ((1 - p) % 1) * MOON_SYNODIC;

  const baseDay = Math.floor(days);
  const cells = Array.from({ length: 30 }, (_, i) => {
    const d = baseDay + i;
    const ph = moonPhase(d);
    const isFull = Math.round(ph * 8) % 8 === 4;
    const isNew = Math.round(ph * 8) % 8 === 0;
    return { d, ph, isFull, isNew };
  });

  return (
    <div className="pointer-events-auto absolute bottom-[116px] left-3 z-20 md:left-[72px]">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          title="Open lunar cycle calendar"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-white/12 bg-space-800/85 shadow-[0_6px_24px_rgba(0,0,0,0.45)] backdrop-blur-md transition-transform duration-200 hover:scale-110 hover:border-white/25"
        >
          <PhaseDisc phase={p} size={26} />
        </button>
      ) : (
        <div className="w-[268px] rounded-lg border border-white/10 bg-space-900/88 p-4 shadow-[0_10px_40px_rgba(0,0,0,0.5)] backdrop-blur-md">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[10px] tracking-[0.24em] text-mist-500">
              LUNAR CYCLE
            </span>
            <button
              onClick={() => setOpen(false)}
              aria-label="Collapse lunar calendar"
              className="rounded p-1 text-mist-500 transition-colors hover:bg-white/5 hover:text-white"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
          </div>

          <div className="mb-3 flex items-center gap-3.5">
            <div className="shrink-0 rounded-full shadow-[0_0_18px_rgba(230,225,200,0.15)]">
              <PhaseDisc phase={p} size={64} />
            </div>
            <div className="min-w-0">
              <div className="truncate text-[14.5px] font-semibold leading-tight text-white">
                {phaseName(p)}
              </div>
              <div className="mt-0.5 font-mono text-[10.5px] leading-relaxed text-mist-300">
                {illum}% lit · age {age}d
              </div>
              <div className="font-mono text-[10.5px] leading-relaxed text-mist-500">
                full in {toFull.toFixed(1)}d · new in {toNew.toFixed(1)}d
              </div>
            </div>
          </div>

          <div className="mb-1.5 flex items-baseline justify-between">
            <span className="font-mono text-[9.5px] tracking-[0.18em] text-mist-500">
              PROJECTION · 30 DAYS
            </span>
            <span className="font-mono text-[9.5px] text-mist-500">click to jump</span>
          </div>
          <div className="grid grid-cols-10 gap-[3px]">
            {cells.map((cell, i) => (
              <button
                key={cell.d}
                onClick={() => onJump(cell.d)}
                title={`T+${i}d — ${phaseName(cell.ph)}`}
                className={`group flex flex-col items-center rounded-[5px] border py-[3px] transition-all duration-150 ${
                  i === 0
                    ? "border-ion-400/60 bg-ion-400/8"
                    : cell.isFull || cell.isNew
                      ? "border-white/10 bg-white/4 hover:border-solar-400/50"
                      : "border-transparent hover:border-white/15 hover:bg-white/5"
                }`}
              >
                <PhaseDisc phase={cell.ph} size={15} />
                <span
                  className={`mt-[2px] font-mono text-[7.5px] leading-none ${
                    i === 0 ? "text-ion-300" : i % 5 === 0 ? "text-mist-300" : "text-transparent group-hover:text-mist-500"
                  }`}
                >
                  {i === 0 ? "now" : i}
                </span>
              </button>
            ))}
          </div>

          <p className="mt-2.5 border-t border-white/6 pt-2 font-mono text-[9px] leading-relaxed text-mist-500">
            1 cell = 1 Earth day · the 3D Moon orbits Earth in lockstep
          </p>
        </div>
      )}
    </div>
  );
}
