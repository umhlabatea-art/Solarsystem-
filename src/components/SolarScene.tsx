import { useEffect, useRef } from "react";
import { SolarSystem } from "../three/SolarSystem";

interface Props {
  playing: boolean;
  daysPerSecond: number;
  selectedId: string | null;
  labelsOn: boolean;
  orbitsOn: boolean;
  reducedMotion: boolean;
  resetToken: number;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
  onDays: (days: number) => void;
  onManager: (m: SolarSystem | null) => void;
}

export default function SolarScene({
  playing,
  daysPerSecond,
  selectedId,
  labelsOn,
  orbitsOn,
  reducedMotion,
  resetToken,
  onSelect,
  onHover,
  onDays,
  onManager,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const mgrRef = useRef<SolarSystem | null>(null);
  const cbRef = useRef({ onSelect, onHover, onDays, onManager });
  cbRef.current = { onSelect, onHover, onDays, onManager };

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || mgrRef.current) return;
    const mgr = new SolarSystem(wrap, {
      reducedMotion,
      playing,
      daysPerSecond,
      callbacks: {
        onSelect: (id) => cbRef.current.onSelect(id),
        onHover: (id) => cbRef.current.onHover(id),
        onDays: (d) => cbRef.current.onDays(d),
      },
    });
    mgrRef.current = mgr;
    cbRef.current.onManager(mgr);
    return () => {
      mgr.dispose();
      mgrRef.current = null;
      cbRef.current.onManager(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    mgrRef.current?.setPlaying(playing);
  }, [playing]);
  useEffect(() => {
    mgrRef.current?.setSpeed(daysPerSecond);
  }, [daysPerSecond]);
  useEffect(() => {
    mgrRef.current?.select(selectedId);
  }, [selectedId]);
  useEffect(() => {
    mgrRef.current?.setOrbits(orbitsOn);
  }, [orbitsOn]);
  useEffect(() => {
    mgrRef.current?.setLabels(labelsOn);
  }, [labelsOn]);
  useEffect(() => {
    if (resetToken > 0) mgrRef.current?.setDays(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetToken]);

  return <div ref={wrapRef} className="absolute inset-0 z-0" aria-label="3D solar system scene" />;
}
