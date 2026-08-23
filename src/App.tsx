import { useCallback, useEffect, useRef, useState } from "react";
import SolarScene from "./components/SolarScene";
import InfoPanel from "./components/InfoPanel";
import BodyRail from "./components/BodyRail";
import ControlsBar from "./components/ControlsBar";
import MoonCalendar from "./components/MoonCalendar";
import Almanac from "./components/Almanac";
import { findBody } from "./data/bodies";
import type { SolarSystem } from "./three/SolarSystem";

function usePrefersReducedMotion(): boolean {
  const [prm, setPrm] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fn = () => setPrm(mq.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return prm;
}

export default function App() {
  const reducedMotion = usePrefersReducedMotion();
  const [playing, setPlaying] = useState<boolean>(() => !reducedMotion);
  const [daysPerSecond, setDaysPerSecond] = useState(10);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [days, setDays] = useState(0);
  const [labelsOn, setLabelsOn] = useState(true);
  const [orbitsOn, setOrbitsOn] = useState(true);
  const [almanacOpen, setAlmanacOpen] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const mgrRef = useRef<SolarSystem | null>(null);

  const handleManager = useCallback((m: SolarSystem | null) => {
    mgrRef.current = m;
  }, []);
  const handleSelect = useCallback((id: string | null) => setSelectedId(id), []);
  const handleHover = useCallback((id: string | null) => setHoveredId(id), []);
  const handleDays = useCallback((d: number) => setDays(d), []);
  const handleJump = useCallback((d: number) => {
    setDays(d);
    mgrRef.current?.setDays(d);
  }, []);
  const handleResetView = useCallback(() => setSelectedId(null), []);

  /* keyboard shortcuts */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && ["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(t.tagName)) return;
      if (e.code === "Space") {
        e.preventDefault();
        setPlaying((v) => !v);
      } else if (e.key === "Escape") {
        setAlmanacOpen((open) => {
          if (open) return false;
          setSelectedId(null);
          return open;
        });
      } else if (e.key.toLowerCase() === "a") {
        setAlmanacOpen((v) => !v);
      } else if (e.key.toLowerCase() === "o") {
        setOrbitsOn((v) => !v);
      } else if (e.key.toLowerCase() === "l") {
        setLabelsOn((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const body = findBody(selectedId);
  const statusLabel = playing ? "RUNNING" : "PAUSED";
  const statusColor = playing ? "#34d399" : "#fbbf24";

  return (
    <div className="relative h-full w-full select-none overflow-hidden bg-space-950 text-mist-100">
      {/* 3D scene */}
      <SolarScene
        playing={playing}
        daysPerSecond={daysPerSecond}
        selectedId={selectedId}
        labelsOn={labelsOn}
        orbitsOn={orbitsOn}
        reducedMotion={reducedMotion}
        resetToken={resetToken}
        onSelect={handleSelect}
        onHover={handleHover}
        onDays={handleDays}
        onManager={handleManager}
      />

      {/* header */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between px-5 pt-4 md:px-7 md:pt-5">
        <div>
          <h1 className="anim-rise font-display text-[clamp(1.25rem,3vw,2.1rem)] font-bold uppercase leading-[1.04] tracking-tight text-white">
            Solar
            <span className="text-outline"> System</span>
          </h1>
          <div className="anim-rise mt-1.5 flex flex-wrap items-center gap-2 [animation-delay:0.08s]">
            <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-space-800/70 px-2.5 py-[3px] font-mono text-[9.5px] uppercase tracking-[0.18em] text-mist-300 backdrop-blur-sm">
              <span className="relative inline-block h-1.5 w-1.5 rounded-full" style={{ color: statusColor, background: statusColor }}>
                <span className="ping-dot absolute inset-0 rounded-full" />
              </span>
              {statusLabel}
            </span>
            <span className="rounded-full border border-white/10 bg-space-800/70 px-2.5 py-[3px] font-mono text-[9.5px] uppercase tracking-[0.18em] text-mist-300 backdrop-blur-sm">
              3D Orrery · 8 Planets
            </span>
          </div>
          <p className="anim-rise mt-2 hidden max-w-[300px] font-mono text-[10px] leading-relaxed text-mist-500 [animation-delay:0.16s] md:block">
            True relative orbital periods · sizes &amp; distances compressed for visibility
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="anim-rise hidden items-center gap-2 [animation-delay:0.2s] md:flex">
            {[
              ["DRAG", "orbit camera"],
              ["SCROLL", "zoom"],
              ["CLICK", "inspect world"],
            ].map(([k, v]) => (
              <span
                key={k}
                className="flex items-center gap-1.5 rounded-full border border-white/10 bg-space-800/70 px-2.5 py-[3px] font-mono text-[9.5px] tracking-[0.14em] text-mist-300 backdrop-blur-sm"
              >
                <span className="text-ion-300">{k}</span> {v}
              </span>
            ))}
          </div>
          <button
            onClick={() => setAlmanacOpen(true)}
            title="Open the celestial almanac of 2026"
            className="anim-rise pointer-events-auto group flex items-center gap-2 rounded-md border border-solar-400/35 bg-solar-400/8 px-3 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-solar-300 backdrop-blur-sm transition-all duration-200 [animation-delay:0.28s] hover:border-solar-400/70 hover:bg-solar-400/15 hover:shadow-[0_0_20px_rgba(255,176,87,0.28)]"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              className="transition-transform duration-500 group-hover:rotate-90"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7.5v4.5l3 2" />
            </svg>
            <span className="hidden sm:inline">Almanac '26</span>
          </button>
        </div>
      </header>

      {/* body rail */}
      <BodyRail
        selectedId={selectedId}
        hoveredId={hoveredId}
        onSelect={(id) => setSelectedId(id)}
        onHover={setHoveredId}
      />

      {/* lunar cycle calendar */}
      <MoonCalendar days={days} onJump={handleJump} />

      {/* data panel */}
      {body && (
        <InfoPanel body={body} onClose={() => setSelectedId(null)} onNavigate={setSelectedId} />
      )}

      {/* transport controls */}
      <ControlsBar
        playing={playing}
        daysPerSecond={daysPerSecond}
        labelsOn={labelsOn}
        orbitsOn={orbitsOn}
        elapsedDays={days}
        onTogglePlay={() => setPlaying((v) => !v)}
        onSpeedChange={setDaysPerSecond}
        onReset={() => setResetToken((t) => t + 1)}
        onToggleLabels={() => setLabelsOn((v) => !v)}
        onToggleOrbits={() => setOrbitsOn((v) => !v)}
        onResetView={handleResetView}
      />

      {/* celestial almanac */}
      {almanacOpen && <Almanac onClose={() => setAlmanacOpen(false)} />}
    </div>
  );
}
