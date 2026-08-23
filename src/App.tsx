import { useCallback, useEffect, useState } from "react";
import SolarCanvas from "./components/SolarCanvas";
import ControlsBar from "./components/ControlsBar";
import InfoPanel from "./components/InfoPanel";
import BodyRail from "./components/BodyRail";
import { findBody, formatClock, PLANETS } from "./data/bodies";

const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function App() {
  const [playing, setPlaying] = useState(() => !prefersReduced());
  const [daysPerSecond, setDaysPerSecond] = useState(10);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [labelsOn, setLabelsOn] = useState(true);
  const [elapsedDays, setElapsedDays] = useState(0);
  const [resetToken, setResetToken] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(prefersReduced);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  /* keyboard: space = play/pause, esc = close panel */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing =
        t instanceof HTMLInputElement ||
        t instanceof HTMLTextAreaElement ||
        t instanceof HTMLButtonElement;
      if (e.code === "Space" && !typing) {
        e.preventDefault();
        setPlaying((p) => !p);
      }
      if (e.key === "Escape") setSelectedId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleTick = useCallback((days: number) => setElapsedDays(days), []);
  const selected = findBody(selectedId);

  return (
    <div className="relative h-full w-full select-none overflow-hidden bg-space-950 font-body text-mist-100">
      <SolarCanvas
        playing={playing}
        daysPerSecond={daysPerSecond}
        selectedId={selectedId}
        hoveredId={hoveredId}
        labelsOn={labelsOn}
        reducedMotion={reducedMotion}
        resetToken={resetToken}
        onSelect={setSelectedId}
        onHover={setHoveredId}
        onTick={handleTick}
      />

      {/* ---------- header ---------- */}
      <header className="pointer-events-none absolute left-5 top-5 z-10 max-w-[min(78vw,460px)] md:left-7 md:top-6">
        <div className="anim-rise flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.3em] text-ion-300">
          <span className="relative flex h-1.5 w-1.5">
            <span className={`ping-dot relative inline-flex h-1.5 w-1.5 rounded-full bg-ion-300 ${playing ? "" : "opacity-40"}`} style={{ animationPlayState: playing ? "running" : "paused" }} />
          </span>
          Live orrery · scale compressed
        </div>
        <h1
          className="anim-rise mt-2.5 font-display text-[30px] font-black leading-[1.02] tracking-tight text-white md:text-[46px]"
          style={{ animationDelay: "0.08s" }}
        >
          SOLAR
          <br />
          <span className="text-outline">SYSTEM</span>
        </h1>
        <p
          className="anim-rise mt-3 hidden text-[13px] leading-relaxed text-mist-300 sm:block"
          style={{ animationDelay: "0.16s" }}
        >
          Eight worlds in motion around one star.{" "}
          <span className="text-mist-100">Click any planet — or the Sun —</span>{" "}
          to pull up its telemetry.
        </p>
      </header>

      {/* ---------- sim clock ---------- */}
      <div className="anim-rise pointer-events-none absolute right-5 top-5 z-10 text-right md:right-7 md:top-6" style={{ animationDelay: "0.2s" }}>
        <div className="font-mono text-[9px] uppercase tracking-[0.26em] text-mist-500">
          Sim clock
        </div>
        <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-solar-300 md:text-xl">
          T+ {formatClock(elapsedDays)}
        </div>
        <div
          className={`mt-1 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] ${
            playing
              ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
              : "border-amber-400/30 bg-amber-400/10 text-amber-300"
          }`}
        >
          <span className={`h-1 w-1 rounded-full ${playing ? "bg-emerald-300" : "bg-amber-300"}`} />
          {playing ? "running" : "paused"}
        </div>
      </div>

      {/* ---------- body navigator ---------- */}
      <BodyRail
        selectedId={selectedId}
        hoveredId={hoveredId}
        onSelect={(id) => setSelectedId(id)}
        onHover={setHoveredId}
      />

      {/* ---------- telemetry panel ---------- */}
      <InfoPanel body={selected} onClose={() => setSelectedId(null)} />

      {/* ---------- transport controls ---------- */}
      <ControlsBar
        playing={playing}
        daysPerSecond={daysPerSecond}
        elapsedDays={elapsedDays}
        labelsOn={labelsOn}
        onTogglePlay={() => setPlaying((p) => !p)}
        onReset={() => setResetToken((t) => t + 1)}
        onSpeed={setDaysPerSecond}
        onToggleLabels={() => setLabelsOn((l) => !l)}
      />

      {/* planet count footnote */}
      <div className="pointer-events-none absolute bottom-4 left-5 z-10 hidden font-mono text-[9px] uppercase tracking-[0.24em] text-mist-500 md:block">
        {PLANETS.length} planets · 1 star · {reducedMotion ? "static mode" : "real periods"}
      </div>
    </div>
  );
}
