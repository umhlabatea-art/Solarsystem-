import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { PLANETS, SUN } from "../data/bodies";

const TAU = Math.PI * 2;

/* ---------------- color helpers ---------------- */

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}
function mix(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}
function rgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}
const lighten = (hex: string, t: number) => {
  const [r, g, b] = mix(hexToRgb(hex), [255, 250, 240], t);
  return `rgb(${r},${g},${b})`;
};
const darken = (hex: string, t: number) => {
  const [r, g, b] = mix(hexToRgb(hex), [4, 7, 18], t);
  return `rgb(${r},${g},${b})`;
};

/* ---------------- scene types ---------------- */

interface Star {
  x: number;
  y: number;
  r: number;
  a: number;
  ph: number;
  sp: number;
  layer: number;
  col: string;
}

interface HitTarget {
  id: string;
  x: number;
  y: number;
  r: number;
}

interface Props {
  playing: boolean;
  daysPerSecond: number;
  selectedId: string | null;
  hoveredId: string | null;
  labelsOn: boolean;
  reducedMotion: boolean;
  resetToken: number;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
  onTick: (days: number) => void;
}

const STAR_COLORS = ["#e8edfb", "#cfe0ff", "#ffe9c9", "#bfeef7"];

function makeStars(w: number, h: number): Star[] {
  const stars: Star[] = [];
  const layers = [
    { n: Math.round((w * h) / 7000), layer: 0 },
    { n: Math.round((w * h) / 11000), layer: 1 },
    { n: Math.round((w * h) / 18000), layer: 2 },
  ];
  for (const { n, layer } of layers) {
    for (let i = 0; i < n; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.4 + Math.random() * (layer === 2 ? 1.15 : 0.75),
        a: 0.25 + Math.random() * 0.6,
        ph: Math.random() * TAU,
        sp: 0.5 + Math.random() * 1.6,
        layer,
        col: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
      });
    }
  }
  return stars;
}

export default function SolarCanvas({
  playing,
  daysPerSecond,
  selectedId,
  hoveredId,
  labelsOn,
  reducedMotion,
  resetToken,
  onSelect,
  onHover,
  onTick,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // live props readable inside the rAF loop
  const propsRef = useRef({ playing, daysPerSecond, selectedId, hoveredId, labelsOn, reducedMotion });
  propsRef.current = { playing, daysPerSecond, selectedId, hoveredId, labelsOn, reducedMotion };

  const cbRef = useRef({ onSelect, onHover, onTick });
  cbRef.current = { onSelect, onHover, onTick };

  const sim = useRef({
    days: 0,
    lastTs: -1,
    cx: 0,
    cy: 0,
    init: false,
    tickAt: 0,
  });
  const starsRef = useRef<Star[]>([]);
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 });
  const hitsRef = useRef<HitTarget[]>([]);
  const hoverRef = useRef<string | null>(null);

  /* reset simulation clock */
  useEffect(() => {
    sim.current.days = 0;
    cbRef.current.onTick(0);
  }, [resetToken]);

  /* main loop + resize */
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      sizeRef.current = { w: rect.width, h: rect.height, dpr };
      starsRef.current = makeStars(rect.width, rect.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let raf = 0;

    const draw = (ts: number) => {
      const { w, h, dpr } = sizeRef.current;
      const p = propsRef.current;
      const s = sim.current;

      if (s.lastTs < 0) s.lastTs = ts;
      const dt = Math.min((ts - s.lastTs) / 1000, 0.1);
      s.lastTs = ts;
      if (p.playing) s.days += dt * p.daysPerSecond;
      const ambient = ts / 1000;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      /* ---- background ---- */
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#060a18");
      bg.addColorStop(0.5, "#0a1226");
      bg.addColorStop(1, "#05070f");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const nebula = (x: number, y: number, r: number, col: string) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, col);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      };
      nebula(w * 0.84, h * 0.14, Math.max(w, h) * 0.42, "rgba(56,189,248,0.05)");
      nebula(w * 0.1, h * 0.86, Math.max(w, h) * 0.38, "rgba(251,146,60,0.04)");
      nebula(w * 0.42, h * 0.42, Math.max(w, h) * 0.5, "rgba(45,212,191,0.035)");

      /* ---- stars ---- */
      for (const st of starsRef.current) {
        const drift = p.reducedMotion ? 0 : s.days * 0.045 * (st.layer + 1) * 0.35;
        const sx = ((st.x + drift) % w + w) % w;
        const tw = p.reducedMotion ? 1 : 0.62 + 0.38 * Math.sin(ambient * st.sp + st.ph);
        ctx.globalAlpha = st.a * tw;
        ctx.fillStyle = st.col;
        ctx.beginPath();
        ctx.arc(sx, st.y, st.r, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      /* ---- layout ---- */
      const panelOpen = !!p.selectedId;
      const tCx = panelOpen && w >= 768 ? (w - Math.min(400, w * 0.36)) / 2 : w / 2;
      const tCy = panelOpen && w < 768 ? h * 0.38 : h * 0.5;
      if (!s.init) {
        s.cx = tCx;
        s.cy = tCy;
        s.init = true;
      } else {
        s.cx += (tCx - s.cx) * 0.07;
        s.cy += (tCy - s.cy) * 0.07;
      }
      const cx = s.cx;
      const cy = s.cy;
      const maxR = Math.max(
        100,
        Math.min(cx - 66, w - cx - 26, cy - 62, h - cy - 42),
      );
      const scale = Math.min(1.45, Math.max(0.55, maxR / 360));

      const hits: HitTarget[] = [];

      /* ---- orbit rings ---- */
      for (const pl of PLANETS) {
        const R = pl.orbitFrac * maxR;
        const isSel = p.selectedId === pl.id;
        const isHov = p.hoveredId === pl.id;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, TAU);
        ctx.lineWidth = isSel ? 1.5 : 1;
        ctx.strokeStyle = isSel
          ? rgba(pl.color, 0.6)
          : isHov
            ? rgba(pl.color, 0.38)
            : "rgba(148,163,214,0.14)";
        if (isSel) ctx.setLineDash([2, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      /* ---- sun ---- */
      const sr = SUN.sizePx * scale;
      const pulse = p.reducedMotion ? 1 : 1 + 0.05 * Math.sin(ambient * 1.35);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const glow = ctx.createRadialGradient(cx, cy, sr * 0.3, cx, cy, sr * 4.6 * pulse);
      glow.addColorStop(0, "rgba(255,190,98,0.34)");
      glow.addColorStop(0.45, "rgba(255,150,60,0.12)");
      glow.addColorStop(1, "rgba(255,130,40,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, sr * 4.6 * pulse, 0, TAU);
      ctx.fill();
      ctx.restore();

      const sunGrad = ctx.createRadialGradient(cx - sr * 0.3, cy - sr * 0.3, sr * 0.1, cx, cy, sr);
      sunGrad.addColorStop(0, "#fff8e1");
      sunGrad.addColorStop(0.45, "#ffd98c");
      sunGrad.addColorStop(0.8, "#ffab3d");
      sunGrad.addColorStop(1, "#f97316");
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, sr, 0, TAU);
      ctx.fill();
      hits.push({ id: SUN.id, x: cx, y: cy, r: sr + 7 });

      /* ---- planets ---- */
      for (const pl of PLANETS) {
        const R = pl.orbitFrac * maxR;
        const size = Math.max(2.6, pl.sizePx * scale);
        const a = pl.angle0 + (TAU * s.days) / pl.periodDays;
        const x = cx + Math.cos(a) * R;
        const y = cy - Math.sin(a) * R;
        const isSel = p.selectedId === pl.id;
        const isHov = p.hoveredId === pl.id;

        /* motion trail (shows travel direction) */
        const arcLen = 46 * scale + size * 2;
        const angTrail = Math.min(1.15, arcLen / R);
        for (let k = 1; k <= 14; k++) {
          const t = k / 14;
          const ak = a - angTrail * t;
          const px = cx + Math.cos(ak) * R;
          const py = cy - Math.sin(ak) * R;
          ctx.globalAlpha = 0.5 * (1 - t);
          ctx.fillStyle = pl.color;
          ctx.beginPath();
          ctx.arc(px, py, Math.max(0.7, size * 0.42 * (1 - t * 0.65)), 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        /* rings behind the body */
        const drawRingHalf = (start: number, end: number, alphaMul: number) => {
          if (!pl.hasRings) return;
          const rot = pl.ringTilt ?? -0.42;
          const rx = size * (pl.id === "uranus" ? 1.6 : 2.05);
          const ry = rx * (pl.id === "uranus" ? 0.26 : 0.3);
          ctx.beginPath();
          ctx.ellipse(x, y, rx, ry, rot, start, end);
          ctx.strokeStyle = rgba(pl.color, (pl.id === "uranus" ? 0.3 : 0.65) * alphaMul);
          ctx.lineWidth = pl.id === "uranus" ? 1.1 : 2.1 * scale;
          ctx.stroke();
          if (pl.id === "saturn") {
            ctx.beginPath();
            ctx.ellipse(x, y, rx * 0.78, ry * 0.78, rot, start, end);
            ctx.strokeStyle = rgba(pl.color, 0.28 * alphaMul);
            ctx.lineWidth = 1.1 * scale;
            ctx.stroke();
          }
        };
        if (pl.hasRings) {
          const rot = pl.ringTilt ?? -0.42;
          drawRingHalf(rot + Math.PI, rot + TAU, 1);
        }

        /* shaded sphere lit by the sun */
        const ux = (cx - x) / R;
        const uy = (cy - y) / R;
        const sphere = ctx.createRadialGradient(
          x + ux * size * 0.55,
          y + uy * size * 0.55,
          size * 0.12,
          x,
          y,
          size * 1.05,
        );
        sphere.addColorStop(0, lighten(pl.color, 0.55));
        sphere.addColorStop(0.55, pl.color);
        sphere.addColorStop(1, darken(pl.color, 0.62));
        ctx.fillStyle = sphere;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, TAU);
        ctx.fill();

        /* rings in front of the body */
        if (pl.hasRings) {
          const rot = pl.ringTilt ?? -0.42;
          drawRingHalf(rot, rot + Math.PI, 1);
        }

        /* Earth's moon */
        if (pl.hasMoon) {
          const mr = size + 5.5 * scale + 2;
          const ma = 0.9 + (TAU * s.days) / 27.32;
          ctx.beginPath();
          ctx.arc(x, y, mr, 0, TAU);
          ctx.strokeStyle = "rgba(148,163,214,0.12)";
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = "#c8d2e8";
          ctx.beginPath();
          ctx.arc(x + Math.cos(ma) * mr, y - Math.sin(ma) * mr, Math.max(1.2, 1.5 * scale), 0, TAU);
          ctx.fill();
        }

        /* selection + hover markers */
        if (isSel) {
          ctx.beginPath();
          ctx.arc(x, y, size + 8, 0, TAU);
          ctx.strokeStyle = rgba(pl.color, 0.95);
          ctx.lineWidth = 1.5;
          ctx.setLineDash([5, 6]);
          ctx.lineDashOffset = p.reducedMotion ? 0 : -(ambient * 22) % 22;
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (isHov) {
          ctx.beginPath();
          ctx.arc(x, y, size + 7, 0, TAU);
          ctx.strokeStyle = rgba(pl.color, 0.55);
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        /* label */
        const showLabel = p.labelsOn || isSel || isHov;
        if (showLabel) {
          ctx.font = `500 ${Math.max(9, 10 * scale + 1)}px "IBM Plex Mono", monospace`;
          ctx.textAlign = "center";
          ctx.fillStyle = isSel || isHov ? rgba(pl.color, 0.95) : "rgba(190,202,232,0.6)";
          ctx.fillText(pl.name.toUpperCase(), x, y - size - 10);
        }

        hits.push({ id: pl.id, x, y, r: Math.max(size + 8, 15) });
      }

      /* sun label */
      if (p.labelsOn || p.selectedId === SUN.id || p.hoveredId === SUN.id) {
        ctx.font = `500 ${Math.max(9, 10 * scale + 1)}px "IBM Plex Mono", monospace`;
        ctx.textAlign = "center";
        ctx.fillStyle =
          p.selectedId === SUN.id || p.hoveredId === SUN.id
            ? "rgba(255,197,110,0.95)"
            : "rgba(190,202,232,0.6)";
        ctx.fillText("THE SUN", cx, cy + sr + 18 * scale + 6);
      }

      hitsRef.current = hits;

      /* ---- throttled clock tick ---- */
      if (ts - s.tickAt > 120) {
        s.tickAt = ts;
        cbRef.current.onTick(s.days);
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  /* ---------------- pointer interaction ---------------- */

  const hitTest = (mx: number, my: number): string | null => {
    let best: HitTarget | null = null;
    let bestD = Infinity;
    for (const t of hitsRef.current) {
      const d = Math.hypot(mx - t.x, my - t.y);
      if (d <= t.r && d < bestD) {
        best = t;
        bestD = d;
      }
    }
    return best ? best.id : null;
  };

  const localPos = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  return (
    <div ref={wrapRef} className="absolute inset-0 z-0">
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        role="img"
        aria-label="Animated map of the solar system: the Sun and eight planets orbiting. Click a body for details."
        onPointerMove={(e) => {
          const { x, y } = localPos(e);
          const id = hitTest(x, y);
          e.currentTarget.style.cursor = id ? "pointer" : "default";
          if (id !== hoverRef.current) {
            hoverRef.current = id;
            cbRef.current.onHover(id);
          }
        }}
        onPointerLeave={() => {
          hoverRef.current = null;
          cbRef.current.onHover(null);
        }}
        onClick={(e) => {
          const rect = canvasRef.current!.getBoundingClientRect();
          const id = hitTest(e.clientX - rect.left, e.clientY - rect.top);
          cbRef.current.onSelect(id);
        }}
      />
    </div>
  );
}
