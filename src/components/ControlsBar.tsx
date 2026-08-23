import { formatClock } from "../data/bodies";

interface Props {
  playing: boolean;
  daysPerSecond: number;
  elapsedDays: number;
  labelsOn: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  onSpeed: (dps: number) => void;
  onToggleLabels: () => void;
}

const BASE = 10; // 1× = 10 simulated days per real second
const CHIPS = [0.5, 1, 2, 5, 10];

// logarithmic slider mapping: v ∈ [0,100] → dps ∈ [0.5, 100]
const vToDps = (v: number) => 0.5 * Math.pow(200, v / 100);
const dpsToV = (dps: number) => (100 * Math.log(dps / 0.5)) / Math.log(200);

function IconPlay() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 translate-x-[1px]" fill="currentColor" aria-hidden>
      <path d="M8 5.5v13a1 1 0 0 0 1.53.85l10.2-6.5a1 1 0 0 0 0-1.7L9.53 4.65A1 1 0 0 0 8 5.5Z" />
    </svg>
  );
}
function IconPause() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
      <rect x="6" y="5" width="4" height="14" rx="1.2" />
      <rect x="14" y="5" width="4" height="14" rx="1.2" />
    </svg>
  );
}
function IconReset() {
  return (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </svg>
  );
}

export default function ControlsBar({
  playing,
  daysPerSecond,
  elapsedDays,
  labelsOn,
  onTogglePlay,
  onReset,
  onSpeed,
  onToggleLabels,
}: Props) {
  const v = dpsToV(daysPerSecond);
  const activeChip = CHIPS.find((m) => Math.abs(m * BASE - daysPerSecond) < 0.01);
  const speedText =
    daysPerSecond < 10
      ? daysPerSecond.toFixed(1).replace(/\.0$/, "")
      : Math.round(daysPerSecond).toString();

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-3">
      <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-2xl border border-white/10 bg-space-800/85 px-4 py-3 shadow-[0_18px_50px_rgba(0,0,0,0.55)] backdrop-blur-md md:rounded-full md:px-5">
        {/* transport */}
        <div className="flex items-center gap-2">
          <button
            onClick={onTogglePlay}
            aria-label={playing ? "Pause simulation" : "Play simulation"}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-ion-400 text-space-900 shadow-[0_0_22px_rgba(63,211,236,0.45)] transition-all duration-200 hover:scale-105 hover:bg-ion-300 active:scale-95"
          >
            {playing ? <IconPause /> : <IconPlay />}
          </button>
          <button
            onClick={onReset}
            aria-label="Reset simulation clock"
            title="Reset clock"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 text-mist-300 transition-all duration-200 hover:rotate-[-40deg] hover:border-white/25 hover:text-white active:scale-90"
          >
            <IconReset />
          </button>
        </div>

        <span className="hidden h-7 w-px bg-white/10 sm:block" />

        {/* speed */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1" role="group" aria-label="Speed presets">
            {CHIPS.map((m) => (
              <button
                key={m}
                onClick={() => onSpeed(m * BASE)}
                className={`rounded-full px-2.5 py-1 font-mono text-[11px] transition-all duration-150 ${
                  activeChip === m
                    ? "bg-mist-100 font-semibold text-space-900"
                    : "text-mist-300 hover:bg-white/8 hover:text-white"
                }`}
              >
                {m}×
              </button>
            ))}
          </div>
          <div className="w-28 sm:w-40">
            <input
              type="range"
              className="speed-slider"
              min={0}
              max={100}
              step={0.5}
              value={v}
              style={{ ["--fill" as string]: `${v}%` }}
              onChange={(e) => onSpeed(Math.round(vToDps(Number(e.target.value)) * 10) / 10)}
              aria-label="Simulation speed"
            />
          </div>
          <span className="w-[74px] font-mono text-[11px] text-ion-300">
            ≈{speedText} d/s
          </span>
        </div>

        <span className="hidden h-7 w-px bg-white/10 sm:block" />

        {/* clock + labels */}
        <div className="flex items-center gap-4">
          <div className="leading-tight">
            <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-mist-500">
              Elapsed
            </div>
            <div className="font-mono text-[13px] font-medium text-solar-300 tabular-nums">
              T+ {formatClock(elapsedDays)}
            </div>
          </div>
          <button
            onClick={onToggleLabels}
            aria-pressed={labelsOn}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-all duration-150 ${
              labelsOn
                ? "border-ion-400/50 bg-ion-400/10 text-ion-300"
                : "border-white/12 text-mist-500 hover:text-mist-300"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full transition-colors ${
                labelsOn ? "bg-ion-300 shadow-[0_0_6px_rgba(124,231,249,0.9)]" : "bg-mist-500"
              }`}
            />
            Labels
          </button>
        </div>

        <div className="hidden font-mono text-[9px] uppercase tracking-[0.18em] text-mist-500 lg:block">
          space&nbsp;pause&nbsp;·&nbsp;esc&nbsp;close
        </div>
      </div>
    </div>
  );
}
