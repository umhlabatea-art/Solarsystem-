import { formatClock } from "../data/bodies";

const SPEED_PRESETS = [0.5, 1, 2, 5, 10];
const SLIDER_MIN = -1; // 10^-1 = 0.1 days/s
const SLIDER_MAX = 2; // 10^2 = 100 days/s

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

interface Props {
  playing: boolean;
  daysPerSecond: number;
  labelsOn: boolean;
  orbitsOn: boolean;
  elapsedDays: number;
  onTogglePlay: () => void;
  onSpeedChange: (v: number) => void;
  onReset: () => void;
  onToggleLabels: () => void;
  onToggleOrbits: () => void;
  onResetView: () => void;
}

function IconBtn({
  label,
  onClick,
  children,
  active,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex h-8 w-8 items-center justify-center rounded-md border transition-all duration-200 ${
        active
          ? "border-ion-400/50 bg-ion-400/10 text-ion-300"
          : "border-white/10 text-mist-300 hover:border-white/25 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

export default function ControlsBar({
  playing,
  daysPerSecond,
  labelsOn,
  orbitsOn,
  elapsedDays,
  onTogglePlay,
  onSpeedChange,
  onReset,
  onToggleLabels,
  onToggleOrbits,
  onResetView,
}: Props) {
  const sliderVal = clamp(Math.log10(daysPerSecond), SLIDER_MIN, SLIDER_MAX);
  const fill = ((sliderVal - SLIDER_MIN) / (SLIDER_MAX - SLIDER_MIN)) * 100;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-4">
      <div className="anim-rise pointer-events-auto flex w-full max-w-[880px] flex-wrap items-center gap-x-5 gap-y-2.5 rounded-lg border border-white/10 bg-space-900/85 px-4 py-3 shadow-[0_10px_40px_rgba(0,0,0,0.45)] backdrop-blur-md [animation-delay:0.15s] md:flex-nowrap md:px-5">
        {/* transport */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onTogglePlay}
            aria-label={playing ? "Pause simulation" : "Play simulation"}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-ion-400 text-space-950 shadow-[0_0_24px_rgba(63,211,236,0.45)] transition-all duration-200 hover:bg-ion-300 hover:shadow-[0_0_32px_rgba(63,211,236,0.65)] active:scale-95"
          >
            {playing ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5.5v13a1 1 0 0 0 1.52.86l10.3-6.5a1 1 0 0 0 0-1.72L9.52 4.64A1 1 0 0 0 8 5.5z" />
              </svg>
            )}
          </button>
          <IconBtn label="Reset elapsed time" onClick={onReset}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 3-6.7" />
              <path d="M3 4v5h5" />
            </svg>
          </IconBtn>
          <IconBtn label="Reset camera view" onClick={onResetView}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3" />
            </svg>
          </IconBtn>
        </div>

        {/* speed */}
        <div className="flex min-w-[240px] flex-1 flex-col gap-1">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-mist-500">
              Warp Speed
            </span>
            <span className="font-mono text-[11px] text-ion-300">
              {daysPerSecond < 1 ? daysPerSecond.toFixed(1) : Math.round(daysPerSecond)} d/s
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex gap-1">
              {SPEED_PRESETS.map((s) => (
                <button
                  key={s}
                  onClick={() => onSpeedChange(s)}
                  className={`rounded px-1.5 py-0.5 font-mono text-[10.5px] transition-all duration-150 ${
                    Math.abs(daysPerSecond - s) < 0.01
                      ? "bg-ion-400/15 text-ion-300 shadow-[inset_0_0_0_1px_rgba(63,211,236,0.4)]"
                      : "text-mist-500 hover:bg-white/5 hover:text-mist-100"
                  }`}
                >
                  {s}×
                </button>
              ))}
            </div>
            <input
              type="range"
              className="speed-slider flex-1"
              style={{ ["--fill" as string]: `${fill}%` }}
              min={SLIDER_MIN}
              max={SLIDER_MAX}
              step={0.01}
              value={sliderVal}
              onChange={(e) => onSpeedChange(Math.round(Math.pow(10, parseFloat(e.target.value)) * 10) / 10)}
              aria-label="Simulation speed in days per second"
            />
          </div>
        </div>

        {/* clock */}
        <div className="flex flex-col items-start leading-tight md:items-end">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-mist-500">
            Mission Clock
          </span>
          <span className="font-mono text-[15px] text-mist-100 tabular-nums">
            T+ {formatClock(elapsedDays)}
          </span>
        </div>

        {/* toggles */}
        <div className="flex items-center gap-1.5">
          <IconBtn label={labelsOn ? "Hide labels" : "Show labels"} onClick={onToggleLabels} active={labelsOn}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.6 13.4 12 4.8A2 2 0 0 0 10.6 4H5a1 1 0 0 0-1 1v5.6c0 .5.2 1 .6 1.4l8.6 8.6a2 2 0 0 0 2.8 0l4.6-4.6a2 2 0 0 0 0-2.8z" />
              <circle cx="7.5" cy="7.5" r="0.5" fill="currentColor" />
            </svg>
          </IconBtn>
          <IconBtn label={orbitsOn ? "Hide orbit paths" : "Show orbit paths"} onClick={onToggleOrbits} active={orbitsOn}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none" />
              <ellipse cx="12" cy="12" rx="9" ry="4.6" />
            </svg>
          </IconBtn>
        </div>
      </div>
    </div>
  );
}
