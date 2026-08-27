import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import {
  PLANETS,
  SUN,
  MOON_SYNODIC,
  MOON_PHASE0,
  type CelestialBody,
} from "../data/bodies";
import {
  makeBodyTextures,
  makeGlowSprite,
  makeSaturnRings,
  makeSelectionRing,
  makeUranusRings,
} from "./textures";

const TAU = Math.PI * 2;
export const BASE_RADIUS = 120;
const SIZE_SCALE = 0.46;

const OVERVIEW_POS = new THREE.Vector3(0, BASE_RADIUS * 1.12, BASE_RADIUS * 1.92);

interface BodyRuntime {
  data: CelestialBody;
  group: THREE.Group;
  mesh: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
  orbitLine: THREE.LineLoop | null;
  orbitMat: THREE.LineBasicMaterial | null;
  R: number;
  size: number;
}

export interface SolarSystemCallbacks {
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
  onDays: (days: number) => void;
}

export class SolarSystem {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private container: HTMLElement;
  private labelLayer: HTMLDivElement;
  private labels = new Map<string, HTMLButtonElement>();
  private bodies = new Map<string, BodyRuntime>();
  private sunMesh!: THREE.Mesh;
  private sunMat!: THREE.MeshBasicMaterial;
  private moonMesh!: THREE.Mesh;
  private moonPivot!: THREE.Group;
  private earthRuntime: BodyRuntime | null = null;
  private selectRing!: THREE.Sprite;
  private selectRingMat!: THREE.SpriteMaterial;
  private starfield!: THREE.Points;
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private pointerDirty = false;
  private downPos: { x: number; y: number } | null = null;
  private ro: ResizeObserver;
  private raf = 0;
  private lastTs = -1;
  private tickAt = 0;
  private cb: SolarSystemCallbacks;
  private reducedMotion: boolean;

  days = 0;
  playing = true;
  daysPerSecond = 10;
  selectedId: string | null = null;
  private hoveredId: string | null = null;
  private fly: {
    t0: number;
    dur: number;
    fromPos: THREE.Vector3;
    fromTarget: THREE.Vector3;
    toOverview: boolean;
  } | null = null;
  private tmpV = new THREE.Vector3();
  private tmpV2 = new THREE.Vector3();

  constructor(
    container: HTMLElement,
    opts: {
      reducedMotion: boolean;
      playing: boolean;
      daysPerSecond: number;
      callbacks: SolarSystemCallbacks;
    },
  ) {
    this.container = container;
    this.cb = opts.callbacks;
    this.reducedMotion = opts.reducedMotion;
    this.playing = opts.playing;
    this.daysPerSecond = opts.daysPerSecond;

    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.cursor = "grab";
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#04060e");

    this.camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 3000);
    this.camera.position.copy(OVERVIEW_POS);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.minDistance = 7;
    this.controls.maxDistance = 760;
    this.controls.rotateSpeed = 0.55;

    /* post-processing: bloom + output */
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const rt = new THREE.WebGLRenderTarget(w, h, { samples: isCoarse ? 0 : 4 });
    this.composer = new EffectComposer(this.renderer, rt);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.62, 0.75, 0.72);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    this.buildLights();
    this.buildStarfield();
    this.buildEclipticHaze();
    this.buildSun();
    this.buildPlanets();
    this.buildSelectRing();
    this.buildLabels();

    /* label overlay */
    this.labelLayer = document.createElement("div");
    this.labelLayer.style.cssText =
      "position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:5;";
    container.appendChild(this.labelLayer);
    for (const btn of this.labels.values()) this.labelLayer.appendChild(btn);

    /* events */
    const el = this.renderer.domElement;
    el.addEventListener("pointermove", this.onPointerMove);
    el.addEventListener("pointerdown", this.onPointerDown);
    el.addEventListener("pointerup", this.onPointerUp);
    el.addEventListener("pointerleave", this.onPointerLeave);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);

    this.raf = requestAnimationFrame(this.loop);
  }

  /* ---------------- construction ---------------- */

  private buildLights(): void {
    const sun = new THREE.PointLight(0xfff0d0, 2.6, 0, 0);
    this.scene.add(sun);
    this.scene.add(new THREE.AmbientLight(0x2b3b60, 0.62));
  }

  private buildStarfield(): void {
    const count = 2600;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color("#cdd8f4"),
      new THREE.Color("#cdd8f4"),
      new THREE.Color("#ffd9a0"),
      new THREE.Color("#a8d8ff"),
      new THREE.Color("#ffffff"),
    ];
    for (let i = 0; i < count; i++) {
      const r = 720 + Math.random() * 260;
      const theta = Math.random() * TAU;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const c = palette[Math.floor(Math.random() * palette.length)];
      const k = 0.55 + Math.random() * 0.45;
      col[i * 3] = c.r * k;
      col[i * 3 + 1] = c.g * k;
      col[i * 3 + 2] = c.b * k;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: 2.1,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    this.starfield = new THREE.Points(geo, mat);
    this.scene.add(this.starfield);
  }

  private buildEclipticHaze(): void {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
    g.addColorStop(0, "rgba(46,66,120,0.30)");
    g.addColorStop(0.55, "rgba(34,50,98,0.16)");
    g.addColorStop(0.85, "rgba(26,38,80,0.06)");
    g.addColorStop(1, "rgba(20,30,64,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(BASE_RADIUS * 1.06, 96), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = -0.6;
    this.scene.add(mesh);
  }

  private buildSun(): void {
    const size = SUN.sizePx * SIZE_SCALE;
    const tex = makeBodyTextures("sun");
    this.sunMat = new THREE.MeshBasicMaterial({ map: tex.map });
    this.sunMesh = new THREE.Mesh(new THREE.SphereGeometry(size, 48, 32), this.sunMat);
    this.sunMesh.userData.bodyId = SUN.id;
    this.scene.add(this.sunMesh);

    const glowTex = makeGlowSprite("rgba(255,225,160,0.85)", "rgba(255,140,40,0.20)");
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    glow.scale.setScalar(size * 6.4);
    this.sunMesh.add(glow);
  }

  private buildPlanets(): void {
    for (const p of PLANETS) {
      const size = Math.max(1.4, p.sizePx * SIZE_SCALE);
      const R = p.orbitFrac * BASE_RADIUS;
      const group = new THREE.Group();
      group.rotation.z = THREE.MathUtils.degToRad(p.tilt);

      const tex = makeBodyTextures(p.id);
      const mat = new THREE.MeshStandardMaterial({
        map: tex.map,
        roughness: 0.94,
        metalness: 0,
        emissive: new THREE.Color(p.color),
        emissiveIntensity: 0,
      });
      if (tex.bump) {
        mat.bumpMap = tex.bump;
        mat.bumpScale = 0.35;
      }
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(size, 48, 32), mat);
      mesh.userData.bodyId = p.id;
      group.add(mesh);

      /* earth clouds */
      if (tex.clouds) {
        const cloudMat = new THREE.MeshStandardMaterial({
          map: tex.clouds,
          transparent: true,
          depthWrite: false,
          roughness: 1,
          metalness: 0,
        });
        const clouds = new THREE.Mesh(new THREE.SphereGeometry(size * 1.025, 48, 32), cloudMat);
        clouds.userData.isClouds = true;
        group.add(clouds);
      }

      /* atmosphere rim glow */
      if (p.glow) {
        const rimMat = new THREE.MeshBasicMaterial({
          color: p.glow,
          transparent: true,
          opacity: 0.16,
          side: THREE.BackSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        group.add(new THREE.Mesh(new THREE.SphereGeometry(size * 1.16, 32, 24), rimMat));
      }

      /* rings */
      if (p.hasRings) {
        const ringTex = p.id === "uranus" ? makeUranusRings() : makeSaturnRings();
        const inner = p.id === "uranus" ? size * 1.5 : size * 1.35;
        const outer = p.id === "uranus" ? size * 2.15 : size * 2.45;
        const ringMat = new THREE.MeshBasicMaterial({
          map: ringTex,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
          opacity: p.id === "uranus" ? 0.75 : 0.96,
        });
        const ring = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 128), ringMat);
        ring.rotation.x = -Math.PI / 2;
        group.add(ring);
      }

      this.scene.add(group);

      /* orbit line (flat, untilted — drawn in world space) */
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < 160; i++) {
        const a = (i / 160) * TAU;
        pts.push(new THREE.Vector3(Math.cos(a) * R, 0, -Math.sin(a) * R));
      }
      const orbitMat = new THREE.LineBasicMaterial({
        color: 0x8ea2d8,
        transparent: true,
        opacity: 0.16,
      });
      const orbitLine = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), orbitMat);
      this.scene.add(orbitLine);

      const rt: BodyRuntime = { data: p, group, mesh, mat, orbitLine, orbitMat, R, size };
      this.bodies.set(p.id, rt);
      if (p.id === "earth") this.earthRuntime = rt;
    }

    /* the Moon (orbits Earth on the synodic cycle) */
    if (this.earthRuntime) {
      this.moonPivot = new THREE.Group();
      const tex = makeBodyTextures("moon");
      const mat = new THREE.MeshStandardMaterial({
        map: tex.map,
        roughness: 0.97,
        metalness: 0,
        bumpMap: tex.bump,
        bumpScale: 0.25,
      });
      this.moonMesh = new THREE.Mesh(new THREE.SphereGeometry(0.85, 24, 16), mat);
      this.moonPivot.add(this.moonMesh);
      this.scene.add(this.moonPivot);
    }
  }

  private buildSelectRing(): void {
    this.selectRingMat = new THREE.SpriteMaterial({
      map: makeSelectionRing(),
      transparent: true,
      depthWrite: false,
      opacity: 0.95,
    });
    this.selectRing = new THREE.Sprite(this.selectRingMat);
    this.selectRing.visible = false;
    this.scene.add(this.selectRing);
  }

  private buildLabels(): void {
    for (const b of [SUN, ...PLANETS]) {
      const btn = document.createElement("button");
      btn.className = "orbit-label";
      btn.dataset.bodyId = b.id;
      const dot = document.createElement("span");
      dot.className = "dot";
      dot.style.background = b.color;
      dot.style.boxShadow = `0 0 6px ${b.color}`;
      btn.appendChild(dot);
      btn.appendChild(document.createTextNode(b.name.replace("The ", "")));
      btn.addEventListener("click", () => {
        this.select(b.id);
        this.cb.onSelect(b.id);
      });
      btn.addEventListener("pointerenter", () => this.setHovered(b.id));
      btn.addEventListener("pointerleave", () => this.setHovered(null));
      this.labels.set(b.id, btn);
    }
  }

  /* ---------------- pointer events ---------------- */

  private onPointerMove = (e: PointerEvent): void => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.pointerDirty = true;
  };

  private onPointerDown = (e: PointerEvent): void => {
    this.downPos = { x: e.clientX, y: e.clientY };
    this.renderer.domElement.style.cursor = "grabbing";
  };

  private onPointerUp = (e: PointerEvent): void => {
    this.renderer.domElement.style.cursor = this.hoveredId ? "pointer" : "grab";
    if (!this.downPos) return;
    const moved = Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y);
    this.downPos = null;
    if (moved > 6) return;
    const hit = this.raycast();
    this.select(hit);
    this.cb.onSelect(hit);
  };

  private onPointerLeave = (): void => {
    this.setHovered(null);
  };

  private raycast(): string | null {
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const targets: THREE.Object3D[] = [this.sunMesh];
    for (const b of this.bodies.values()) targets.push(b.mesh);
    const hits = this.raycaster.intersectObjects(targets, false);
    if (hits.length > 0) return (hits[0].object.userData.bodyId as string) ?? null;
    return null;
  }

  private setHovered(id: string | null): void {
    if (id === this.hoveredId) return;
    if (this.hoveredId) {
      const prev = this.bodies.get(this.hoveredId);
      if (prev && this.hoveredId !== this.selectedId) prev.mat.emissiveIntensity = 0;
    }
    this.hoveredId = id;
    if (id && id !== SUN.id) {
      const b = this.bodies.get(id);
      if (b && id !== this.selectedId) b.mat.emissiveIntensity = 0.32;
    }
    this.renderer.domElement.style.cursor = id ? "pointer" : "grab";
    this.cb.onHover(id);
  }

  /* ---------------- public API ---------------- */

  select(id: string | null): void {
    if (id === this.selectedId) return;
    /* clear previous */
    if (this.selectedId) {
      const prev = this.bodies.get(this.selectedId);
      if (prev) {
        prev.mat.emissiveIntensity = 0;
        if (prev.orbitMat) {
          prev.orbitMat.color.set(0x8ea2d8);
          prev.orbitMat.opacity = 0.16;
        }
      }
    }
    this.selectedId = id;
    if (id && id !== SUN.id) {
      const b = this.bodies.get(id);
      if (b) {
        b.mat.emissiveIntensity = 0.5;
        if (b.orbitMat) {
          b.orbitMat.color.set(b.data.color);
          b.orbitMat.opacity = 0.55;
        }
        this.selectRingMat.color.set(b.data.color);
      }
    }
    for (const [bodyId, btn] of this.labels) {
      btn.classList.toggle("is-active", bodyId === id);
    }
    /* camera flight */
    this.fly = {
      t0: performance.now(),
      dur: this.reducedMotion ? 1 : 1250,
      fromPos: this.camera.position.clone(),
      fromTarget: this.controls.target.clone(),
      toOverview: id === null,
    };
    this.controls.enabled = false;
  }

  setPlaying(v: boolean): void {
    this.playing = v;
  }
  setSpeed(v: number): void {
    this.daysPerSecond = v;
  }
  setDays(d: number): void {
    this.days = d;
    this.cb.onDays(d);
  }
  setOrbits(v: boolean): void {
    for (const b of this.bodies.values()) if (b.orbitLine) b.orbitLine.visible = v;
  }
  setLabels(v: boolean): void {
    this.labelLayer.style.display = v ? "block" : "none";
  }
  getDays(): number {
    return this.days;
  }

  private targetOf(id: string): THREE.Vector3 {
    if (id === SUN.id) return this.tmpV.set(0, 0, 0);
    const b = this.bodies.get(id);
    return b ? this.tmpV.copy(b.group.position) : this.tmpV.set(0, 0, 0);
  }

  /* ---------------- frame loop ---------------- */

  private loop = (ts: number): void => {
    this.raf = requestAnimationFrame(this.loop);
    if (this.lastTs < 0) this.lastTs = ts;
    const dt = Math.min((ts - this.lastTs) / 1000, 0.1);
    this.lastTs = ts;
    if (this.playing) this.days += dt * this.daysPerSecond;
    const days = this.days;
    const ambient = ts / 1000;

    /* sun */
    this.sunMesh.rotation.y = TAU * (days / (SUN.rotH / 24)) * 0.06;

    /* planets */
    for (const b of this.bodies.values()) {
      const a = b.data.angle0 + (TAU * days) / b.data.periodDays;
      b.group.position.set(Math.cos(a) * b.R, 0, -Math.sin(a) * b.R);
      b.mesh.rotation.y = b.data.angle0 + (TAU * days) / (b.data.rotH / 24) * 0.06;
      /* counter-rotate so the tilt axis stays fixed while spinning */
      const clouds = b.group.children.find((c) => c.userData.isClouds);
      if (clouds) clouds.rotation.y = b.mesh.rotation.y * 1.12;
    }

    /* moon on the synodic cycle (phase stays locked to the calendar) */
    if (this.earthRuntime && this.moonPivot) {
      const e = this.earthRuntime;
      const earthA = e.data.angle0 + (TAU * days) / e.data.periodDays;
      const rel = TAU * (days / MOON_SYNODIC + MOON_PHASE0);
      const mr = e.size + 2.6;
      const worldA = earthA + Math.PI + rel;
      this.moonPivot.position.set(
        e.group.position.x + Math.cos(worldA) * mr,
        e.group.position.y + Math.sin(rel * 0.5) * 0.5,
        e.group.position.z - Math.sin(worldA) * mr,
      );
      this.moonMesh.rotation.y = worldA;
    }

    /* ambient drift */
    if (!this.reducedMotion) this.starfield.rotation.y += dt * 0.0016;

    /* selection reticle */
    if (this.selectedId) {
      const t = this.targetOf(this.selectedId);
      this.selectRing.visible = true;
      this.selectRing.position.copy(t);
      const size =
        this.selectedId === SUN.id
          ? SUN.sizePx * SIZE_SCALE
          : (this.bodies.get(this.selectedId)?.size ?? 3);
      const pulse = this.reducedMotion ? 1 : 1 + 0.05 * Math.sin(ambient * 2.4);
      this.selectRing.scale.setScalar(size * 4.4 * pulse);
      if (!this.reducedMotion) this.selectRingMat.rotation += dt * 0.5;
    } else {
      this.selectRing.visible = false;
    }

    /* hover raycast (throttled to every other frame) */
    if (this.pointerDirty && !this.downPos) {
      this.pointerDirty = false;
      this.setHovered(this.raycast());
    }

    /* camera flight / follow */
    const damp = 1 - Math.pow(0.0008, dt);
    if (this.fly) {
      const t = Math.min(1, (ts - this.fly.t0) / this.fly.dur);
      const e = 1 - Math.pow(1 - t, 3);
      if (this.fly.toOverview) {
        this.camera.position.lerpVectors(this.fly.fromPos, OVERVIEW_POS, e);
        this.controls.target.lerpVectors(this.fly.fromTarget, this.tmpV2.set(0, 0, 0), e);
      } else if (this.selectedId) {
        const target = this.targetOf(this.selectedId).clone();
        const size =
          this.selectedId === SUN.id
            ? SUN.sizePx * SIZE_SCALE
            : (this.bodies.get(this.selectedId)?.size ?? 3);
        const dist = size * 6.5 + 11;
        const dir = this.fly.fromPos.clone().sub(target).normalize();
        if (dir.y < 0.32) {
          dir.y = 0.32;
          dir.normalize();
        }
        const dest = target.clone().add(dir.multiplyScalar(dist));
        this.camera.position.lerpVectors(this.fly.fromPos, dest, e);
        this.controls.target.lerpVectors(this.fly.fromTarget, target, e);
      }
      if (t >= 1) {
        this.fly = null;
        this.controls.enabled = true;
      }
    } else if (this.selectedId) {
      /* ride along with the body: shift camera + target by the same delta */
      const target = this.targetOf(this.selectedId).clone();
      const delta = target.sub(this.controls.target).multiplyScalar(damp);
      this.controls.target.add(delta);
      this.camera.position.add(delta);
    }

    this.controls.update();

    /* labels */
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    for (const [id, btn] of this.labels) {
      const t = this.targetOf(id);
      const size = id === SUN.id ? SUN.sizePx * SIZE_SCALE : (this.bodies.get(id)?.size ?? 3);
      this.tmpV2.set(t.x, t.y + size + 1.4, t.z).project(this.camera);
      if (this.tmpV2.z > 1) {
        btn.style.opacity = "0";
        btn.style.pointerEvents = "none";
        continue;
      }
      const x = (this.tmpV2.x * 0.5 + 0.5) * w;
      const y = (-this.tmpV2.y * 0.5 + 0.5) * h;
      btn.style.opacity = "1";
      btn.style.pointerEvents = "auto";
      btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -130%)`;
    }

    this.composer.render();

    if (ts - this.tickAt > 110) {
      this.tickAt = ts;
      this.cb.onDays(this.days);
    }
  };

  /* ---------------- teardown ---------------- */

  private resize(): void {
    const w = this.container.clientWidth || 1;
    const h = this.container.clientHeight || 1;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.bloom.setSize(w, h);
  }

  dispose(): void {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    const el = this.renderer.domElement;
    el.removeEventListener("pointermove", this.onPointerMove);
    el.removeEventListener("pointerdown", this.onPointerDown);
    el.removeEventListener("pointerup", this.onPointerUp);
    el.removeEventListener("pointerleave", this.onPointerLeave);
    this.controls.dispose();
    this.labels.forEach((btn) => btn.remove());
    this.labelLayer.remove();
    this.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = (mesh as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((m) => this.disposeMaterial(m));
      else if (mat) this.disposeMaterial(mat);
    });
    this.renderer.dispose();
    el.remove();
  }

  private disposeMaterial(m: THREE.Material): void {
    const anyM = m as unknown as Record<string, unknown>;
    for (const key of ["map", "bumpMap", "emissiveMap", "alphaMap"]) {
      const tex = anyM[key];
      if (tex instanceof THREE.Texture) tex.dispose();
    }
    m.dispose();
  }
}
