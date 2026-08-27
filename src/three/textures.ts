import * as THREE from "three";

const TAU = Math.PI * 2;

/* ---------------- deterministic noise ---------------- */

function hash2(x: number, y: number, seed: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return s - Math.floor(s);
}
function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}
function vnoise(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = smooth(x - xi);
  const yf = smooth(y - yi);
  const a = hash2(xi, yi, seed);
  const b = hash2(xi + 1, yi, seed);
  const c = hash2(xi, yi + 1, seed);
  const d = hash2(xi + 1, yi + 1, seed);
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
}
function fbm(x: number, y: number, oct: number, seed: number): number {
  let v = 0;
  let amp = 0.5;
  let f = 1;
  for (let i = 0; i < oct; i++) {
    v += amp * vnoise(x * f, y * f, seed + i * 17);
    amp *= 0.5;
    f *= 2.05;
  }
  return v;
}

/* ---------------- color utils ---------------- */

function hexRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}
function mix(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
const css = (c: [number, number, number]) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;

/** seamless horizontal sampling coords (cylindrical warp) */
function cyl(u: number, v: number, scale: number): [number, number] {
  return [Math.cos(u * TAU) * scale + 40, Math.sin(u * TAU) * scale + v * scale * 1.4 + 40];
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!];
}

function toTexture(canvas: HTMLCanvasElement, srgb = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

/* ---------------- per-body surface maps ---------------- */

function bandedGiant(
  w: number,
  h: number,
  seed: number,
  bands: number,
  turb: number,
  palette: string[],
): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(w, h);
  const img = ctx.createImageData(w, h);
  const cols = palette.map(hexRgb);
  const sample = (t: number) => {
    const p = ((t % 1) + 1) % 1;
    const x = p * (cols.length - 1);
    const i = Math.min(cols.length - 2, Math.floor(x));
    return mix(cols[i], cols[i + 1], x - i);
  };
  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const [nx, ny] = cyl(u, v, 1.6);
      const warp = (fbm(nx * 1.8, ny * 1.8, 4, seed) - 0.5) * turb;
      const bandT = Math.sin((v + warp) * bands * Math.PI * 2) * 0.5 + 0.5;
      const drift = (fbm(nx * 3.2, ny * 3.2 + v * 6, 3, seed + 5) - 0.5) * 0.12;
      const col = sample(bandT * 0.9 + drift + v * 0.06);
      const streak = 0.88 + 0.24 * fbm(nx * 6, ny * 6 + v * 22, 3, seed + 11);
      const i = (y * w + x) * 4;
      img.data[i] = col[0] * streak;
      img.data[i + 1] = col[1] * streak;
      img.data[i + 2] = col[2] * streak;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function craterize(ctx: CanvasRenderingContext2D, w: number, h: number, n: number, seed: number, strength = 1): void {
  for (let i = 0; i < n; i++) {
    const x = hash2(i, 1, seed) * w;
    const y = hash2(i, 2, seed) * h;
    const r = 2 + Math.pow(hash2(i, 3, seed), 2.4) * 22;
    const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
    g.addColorStop(0, `rgba(20,18,16,${0.34 * strength})`);
    g.addColorStop(0.72, `rgba(30,26,24,${0.16 * strength})`);
    g.addColorStop(0.78, `rgba(235,228,215,${0.3 * strength})`);
    g.addColorStop(1, "rgba(235,228,215,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
}

function rocky(
  w: number,
  h: number,
  seed: number,
  baseA: string,
  baseB: string,
  craters: number,
  scale = 2.4,
): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(w, h);
  const img = ctx.createImageData(w, h);
  const A = hexRgb(baseA);
  const B = hexRgb(baseB);
  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const [nx, ny] = cyl(u, v, scale);
      const n = fbm(nx * 1.7, ny * 1.7, 5, seed);
      const col = mix(A, B, n);
      const grain = 0.9 + 0.2 * fbm(nx * 7, ny * 7, 3, seed + 3);
      const i = (y * w + x) * 4;
      img.data[i] = col[0] * grain;
      img.data[i + 1] = col[1] * grain;
      img.data[i + 2] = col[2] * grain;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  craterize(ctx, w, h, craters, seed);
  return c;
}

function earthMap(w: number, h: number, seed: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(w, h);
  const img = ctx.createImageData(w, h);
  const deep = hexRgb("#0b2a66");
  const mid = hexRgb("#1d4fa8");
  const shallow = hexRgb("#2e72c8");
  const lowland = hexRgb("#3f7d3a");
  const forest = hexRgb("#2f6b33");
  const dry = hexRgb("#b0965a");
  const mountain = hexRgb("#8a7a5a");
  const snow = hexRgb("#eef4fa");
  const ice = hexRgb("#e8f2fa");
  for (let y = 0; y < h; y++) {
    const v = y / h;
    const lat = Math.abs(v - 0.5) * 2;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const [nx, ny] = cyl(u, v, 1.5);
      const cont = fbm(nx * 1.15, ny * 1.15, 5, seed);
      let col: [number, number, number];
      if (cont > 0.545) {
        const t = fbm(nx * 3.4 + 9, ny * 3.4, 4, seed + 4);
        const dryness = fbm(nx * 1.6 + 31, ny * 1.6 + v * 2, 3, seed + 8);
        col = mix(lowland, forest, t);
        col = mix(col, dry, Math.max(0, dryness - 0.42) * 2.2);
        col = mix(col, mountain, Math.max(0, cont - 0.62) * 6);
        if (cont > 0.66) col = mix(col, snow, (cont - 0.66) * 8);
      } else if (cont > 0.515) {
        col = mix(shallow, mid, (0.545 - cont) / 0.03);
      } else {
        col = mix(mid, deep, Math.min(1, (0.515 - cont) * 5));
      }
      const iceEdge = 0.8 + 0.08 * fbm(nx * 4, ny * 4, 3, seed + 13);
      if (lat > iceEdge) col = mix(col, ice, Math.min(1, (lat - iceEdge) * 9));
      const i = (y * w + x) * 4;
      img.data[i] = col[0];
      img.data[i + 1] = col[1];
      img.data[i + 2] = col[2];
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function cloudMap(w: number, h: number, seed: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(w, h);
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const [nx, ny] = cyl(u, v, 2.1);
      const n = fbm(nx * 1.9, ny * 1.9 + v * 1.5, 5, seed);
      const a = Math.max(0, Math.min(1, (n - 0.54) * 5.5));
      const i = (y * w + x) * 4;
      img.data[i] = 255;
      img.data[i + 1] = 252;
      img.data[i + 2] = 246;
      img.data[i + 3] = a * 235;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function venusMap(w: number, h: number, seed: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(w, h);
  const img = ctx.createImageData(w, h);
  const A = hexRgb("#c39a52");
  const B = hexRgb("#e8cf92");
  const C = hexRgb("#f4e6b8");
  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const [nx, ny] = cyl(u, v, 1.7);
      const q = fbm(nx * 1.6, ny * 1.6 + v * 1.2, 4, seed);
      const n = fbm(nx * 1.6 + q * 2.2, ny * 1.6 + q * 2.2 + v * 2.4, 4, seed + 9);
      let col = mix(A, B, n);
      col = mix(col, C, Math.max(0, n - 0.62) * 2.4);
      const band = 0.94 + 0.06 * Math.sin(v * TAU * 2.5 + q * 3);
      const i = (y * w + x) * 4;
      img.data[i] = col[0] * band;
      img.data[i + 1] = col[1] * band;
      img.data[i + 2] = col[2] * band;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function marsMap(w: number, h: number, seed: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(w, h);
  const img = ctx.createImageData(w, h);
  const A = hexRgb("#8c3f22");
  const B = hexRgb("#d8814f");
  const dark = hexRgb("#5a2a18");
  const dust = hexRgb("#e8b07a");
  const ice = hexRgb("#f2ede4");
  for (let y = 0; y < h; y++) {
    const v = y / h;
    const lat = Math.abs(v - 0.5) * 2;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const [nx, ny] = cyl(u, v, 2.0);
      const n = fbm(nx * 1.8, ny * 1.8, 5, seed);
      let col = mix(A, B, n);
      const patch = fbm(nx * 3.1 + 5, ny * 3.1, 4, seed + 6);
      if (patch > 0.6) col = mix(col, dark, (patch - 0.6) * 2.6);
      const d = fbm(nx * 2.2 + 17, ny * 2.2 + v * 1.5, 3, seed + 12);
      if (d > 0.62) col = mix(col, dust, (d - 0.62) * 2.2);
      const capEdge = 0.86 + 0.05 * fbm(nx * 5, ny * 5, 3, seed + 21);
      if (lat > capEdge) col = mix(col, ice, Math.min(1, (lat - capEdge) * 14));
      const i = (y * w + x) * 4;
      img.data[i] = col[0];
      img.data[i + 1] = col[1];
      img.data[i + 2] = col[2];
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  craterize(ctx, w, h, 70, seed + 40, 0.5);
  return c;
}

function iceGiant(
  w: number,
  h: number,
  seed: number,
  base: string,
  bright: string,
  hoodTop: boolean,
): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(w, h);
  const img = ctx.createImageData(w, h);
  const A = hexRgb(base);
  const B = hexRgb(bright);
  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const [nx, ny] = cyl(u, v, 1.4);
      const n = fbm(nx * 1.6, ny * 1.6 + v * 3, 4, seed);
      let t = 0.5 + 0.5 * Math.sin((v + (n - 0.5) * 0.05) * TAU * 3);
      t = t * 0.14;
      let col = mix(A, B, t + n * 0.08);
      const hoodV = hoodTop ? v : 1 - v;
      if (hoodV < 0.22) col = mix(col, B, (0.22 - hoodV) * 1.4);
      const i = (y * w + x) * 4;
      img.data[i] = col[0];
      img.data[i + 1] = col[1];
      img.data[i + 2] = col[2];
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function neptuneMap(w: number, h: number, seed: number): HTMLCanvasElement {
  const c = iceGiant(w, h, seed, "#2743b0", "#4f74ec", false);
  const ctx = c.getContext("2d")!;
  /* dark storm vortex */
  const g = ctx.createRadialGradient(w * 0.36, h * 0.44, 4, w * 0.36, h * 0.44, w * 0.06);
  g.addColorStop(0, "rgba(20,32,96,0.85)");
  g.addColorStop(0.7, "rgba(28,44,120,0.4)");
  g.addColorStop(1, "rgba(28,44,120,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(w * 0.36, h * 0.44, w * 0.06, h * 0.045, 0, 0, TAU);
  ctx.fill();
  /* bright cirrus streaks */
  ctx.strokeStyle = "rgba(235,242,255,0.5)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const yy = h * (0.3 + hash2(i, 7, seed) * 0.45);
    const xx = w * hash2(i, 8, seed);
    ctx.beginPath();
    ctx.moveTo(xx, yy);
    ctx.quadraticCurveTo(xx + w * 0.05, yy - 4, xx + w * 0.11, yy + 2);
    ctx.stroke();
  }
  return c;
}

function sunMap(w: number, h: number, seed: number): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(w, h);
  const img = ctx.createImageData(w, h);
  const A = hexRgb("#ff8a1f");
  const B = hexRgb("#ffd98c");
  const C = hexRgb("#fff3cf");
  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const [nx, ny] = cyl(u, v, 2.6);
      const n = fbm(nx * 2.6, ny * 2.6, 4, seed);
      const g = fbm(nx * 9, ny * 9, 3, seed + 7);
      let col = mix(A, B, n * 0.85 + g * 0.3);
      if (n > 0.62) col = mix(col, C, (n - 0.62) * 2.4);
      const i = (y * w + x) * 4;
      img.data[i] = Math.min(255, col[0]);
      img.data[i + 1] = Math.min(255, col[1]);
      img.data[i + 2] = Math.min(255, col[2]);
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  /* sunspots */
  for (let i = 0; i < 5; i++) {
    const x = hash2(i, 3, seed) * w;
    const y = h * (0.32 + hash2(i, 4, seed) * 0.36);
    const r = 4 + hash2(i, 5, seed) * 10;
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, r);
    g.addColorStop(0, "rgba(90,30,6,0.75)");
    g.addColorStop(0.5, "rgba(150,60,10,0.4)");
    g.addColorStop(1, "rgba(150,60,10,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  return c;
}

/* ---------------- rings ---------------- */

export function makeSaturnRings(size = 512): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(size, size);
  const cx = size / 2;
  for (let r = 0; r < cx; r++) {
    const t = r / cx;
    let alpha = 0;
    let tone = 200 + 40 * hash2(r, 1, 77);
    if (t > 0.55 && t < 0.68) alpha = 0.2 + 0.1 * hash2(r, 2, 77); // C ring
    else if (t >= 0.68 && t < 0.83) alpha = 0.75 + 0.2 * hash2(r, 2, 77); // B ring
    else if (t >= 0.83 && t < 0.862) alpha = 0.06; // Cassini division
    else if (t >= 0.862 && t < 0.965) {
      alpha = 0.5 + 0.2 * hash2(r, 2, 77); // A ring
      if (t > 0.928 && t < 0.938) alpha = 0.08; // Encke gap
    }
    if (alpha <= 0) continue;
    ctx.strokeStyle = `rgba(${tone},${tone * 0.92},${tone * 0.74},${alpha})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cx, r, 0, TAU);
    ctx.stroke();
  }
  return toTexture(c);
}

export function makeUranusRings(size = 512): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(size, size);
  const cx = size / 2;
  const radii = [0.74, 0.8, 0.86, 0.97];
  for (const t of radii) {
    ctx.strokeStyle = t === 0.97 ? "rgba(178,210,218,0.5)" : "rgba(148,180,190,0.24)";
    ctx.lineWidth = t === 0.97 ? 2.4 : 1.2;
    ctx.beginPath();
    ctx.arc(cx, cx, t * cx, 0, TAU);
    ctx.stroke();
  }
  return toTexture(c);
}

/* ---------------- sprites ---------------- */

export function makeGlowSprite(inner: string, outer: string): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
  g.addColorStop(0, inner);
  g.addColorStop(0.25, outer);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return toTexture(c);
}

export function makeSelectionRing(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.strokeStyle = "rgba(255,255,255,0.95)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(64, 64, 46, 0, TAU);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4 + Math.PI / 4;
    ctx.beginPath();
    ctx.arc(64, 64, 46, a - 0.16, a + 0.16);
    ctx.stroke();
  }
  return toTexture(c, false);
}

/* ---------------- public factory ---------------- */

export interface BodyTextures {
  map: THREE.CanvasTexture;
  bump?: THREE.CanvasTexture;
  clouds?: THREE.CanvasTexture;
}

export function makeBodyTextures(id: string): BodyTextures {
  switch (id) {
    case "sun":
      return { map: toTexture(sunMap(1024, 512, 3)) };
    case "mercury": {
      const c = rocky(768, 384, 11, "#5f5a56", "#b3aba0", 170);
      return { map: toTexture(c), bump: toTexture(c, false) };
    }
    case "venus":
      return { map: toTexture(venusMap(1024, 512, 21)) };
    case "earth":
      return {
        map: toTexture(earthMap(1024, 512, 31)),
        clouds: toTexture(cloudMap(1024, 512, 55)),
      };
    case "mars": {
      const c = marsMap(768, 384, 41);
      return { map: toTexture(c), bump: toTexture(c, false) };
    }
    case "jupiter": {
      const c = bandedGiant(1024, 512, 51, 11, 0.05, [
        "#a5622f", "#c8a06a", "#e8d3a8", "#b07a4a", "#f0e2c0", "#9c5a30", "#d9bd8d",
      ]);
      /* Great Red Spot */
      const ctx = c.getContext("2d")!;
      const g = ctx.createRadialGradient(700, 320, 4, 700, 320, 62);
      g.addColorStop(0, "rgba(216,85,46,0.95)");
      g.addColorStop(0.55, "rgba(201,118,74,0.75)");
      g.addColorStop(1, "rgba(201,118,74,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(700, 320, 62, 34, 0, 0, TAU);
      ctx.fill();
      return { map: toTexture(c) };
    }
    case "saturn": {
      const c = bandedGiant(1024, 512, 61, 8, 0.03, [
        "#c2a066", "#e4cf9c", "#d6b87e", "#efe0b2", "#cbb078", "#e8d8a8",
      ]);
      return { map: toTexture(c) };
    }
    case "uranus":
      return { map: toTexture(iceGiant(768, 384, 71, "#79c3cc", "#b8ecef", true)) };
    case "neptune":
      return { map: toTexture(neptuneMap(768, 384, 81)) };
    case "moon": {
      const c = rocky(512, 256, 91, "#7a7a80", "#c4c4c8", 130);
      return { map: toTexture(c), bump: toTexture(c, false) };
    }
    default:
      return { map: toTexture(rocky(512, 256, 99, "#666", "#aaa", 40)) };
  }
}
