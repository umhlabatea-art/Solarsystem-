export type BodyKind = "star" | "terrestrial" | "gas giant" | "ice giant";

export interface GasComponent {
  gas: string;
  pct: number;
  color: string;
}

export interface CelestialBody {
  id: string;
  name: string;
  kind: BodyKind;
  color: string;
  /** real figures */
  diameterKm: number;
  distanceAU: number;
  distanceLabel: string;
  periodDays: number;
  periodLabel: string;
  tilt: number; // axial tilt, degrees
  rotH: number; // rotation period, hours (negative = retrograde)
  /** close-proximity dossier */
  surfaceType: string;
  surface: string;
  pressure: string;
  atmosphere: GasComponent[];
  /** visual placement on the scene (compressed scale) */
  orbitFrac: number;
  sizePx: number;
  angle0: number;
  glow?: string;
  hasRings?: boolean;
  hasMoon?: boolean;
  /** extra telemetry rows */
  stats: [string, string][];
  note: string;
}

/** lunar cycle (synodic month) — shared by the 3D moon and the calendar */
export const MOON_SYNODIC = 29.53;
export const MOON_PHASE0 = 0.33; // starting phase fraction (waxing gibbous)

export function moonPhase(days: number): number {
  return ((days / MOON_SYNODIC + MOON_PHASE0) % 1 + 1) % 1;
}

export const SUN: CelestialBody = {
  id: "sun",
  name: "The Sun",
  kind: "star",
  color: "#ffb057",
  diameterKm: 1392700,
  distanceAU: 0,
  distanceLabel: "0 km — system centre",
  periodDays: 0,
  periodLabel: "230M yr (galactic orbit)",
  tilt: 7.25,
  rotH: 609.1,
  surfaceType: "Photosphere — granulated plasma",
  surface:
    "No solid ground: a 5,505 °C layer of roiling plasma cells (~1,000 km across) where light finally escapes after ~100,000 years travelling out from the core. Sunspot groups mark twisted magnetic fields.",
  pressure: "—",
  atmosphere: [
    { gas: "Hydrogen", pct: 73.4, color: "#7ce7f9" },
    { gas: "Helium", pct: 24.9, color: "#f9a8d4" },
    { gas: "Oxygen", pct: 0.8, color: "#5eead4" },
    { gas: "Carbon", pct: 0.3, color: "#cbd5e1" },
    { gas: "Iron + traces", pct: 0.6, color: "#fdba74" },
  ],
  orbitFrac: 0,
  sizePx: 24,
  angle0: 0,
  stats: [
    ["Spectral type", "G2V yellow dwarf"],
    ["Core temp", "≈ 15,000,000 °C"],
    ["Age", "4.6 billion years"],
    ["Mass share", "99.86 % of system"],
    ["Fusion rate", "600M tonnes H / sec"],
  ],
  note: "Every second the Sun fuses ~600 million tonnes of hydrogen into helium. Its gravity choreographs all eight planets, and its light takes 8 min 20 s to reach Earth.",
};

export const PLANETS: CelestialBody[] = [
  {
    id: "mercury",
    name: "Mercury",
    kind: "terrestrial",
    color: "#cbb7a1",
    diameterKm: 4879,
    distanceAU: 0.39,
    distanceLabel: "57.9M km · 0.39 AU",
    periodDays: 88,
    periodLabel: "88 Earth days",
    tilt: 0.03,
    rotH: 1407.6,
    surfaceType: "Cratered regolith, airless",
    surface:
      "A grey, Moon-like shell of impact regolith. The Caloris Basin spans 1,550 km; scarps (cliffs) hundreds of km long record the planet shrinking as its iron core cools.",
    pressure: "~10⁻¹⁵ bar (exosphere)",
    atmosphere: [
      { gas: "Oxygen", pct: 42, color: "#5eead4" },
      { gas: "Sodium", pct: 29, color: "#fdba74" },
      { gas: "Hydrogen", pct: 22, color: "#7ce7f9" },
      { gas: "Helium", pct: 6, color: "#f9a8d4" },
      { gas: "Potassium", pct: 1, color: "#c4b5fd" },
    ],
    orbitFrac: 0.155,
    sizePx: 3.3,
    angle0: 0.7,
    stats: [
      ["Day length", "58.6 Earth days"],
      ["Known moons", "0"],
      ["Mean temp", "167 °C (−173 to 427)"],
      ["Surface gravity", "3.7 m/s²"],
      ["Core", "~85 % of planet radius"],
    ],
    note: "Mercury laps the Sun in 88 days — yet one solar day, sunrise to sunrise, lasts 176 Earth days: two whole Mercurian years.",
  },
  {
    id: "venus",
    name: "Venus",
    kind: "terrestrial",
    color: "#ecc978",
    diameterKm: 12104,
    distanceAU: 0.72,
    distanceLabel: "108.2M km · 0.72 AU",
    periodDays: 224.7,
    periodLabel: "224.7 Earth days",
    tilt: 177.4,
    rotH: -5832.5,
    surfaceType: "Volcanic plains, 92 bar crushing",
    surface:
      "Radar reveals vast lava plains, pancake domes and two highland 'continents' — Ishtar and Aphrodite Terra. Surface hot enough to melt lead, under a pressure like being 900 m underwater.",
    pressure: "92 bar",
    atmosphere: [
      { gas: "Carbon dioxide", pct: 96.5, color: "#fbbf24" },
      { gas: "Nitrogen", pct: 3.5, color: "#93c5fd" },
      { gas: "Sulphur dioxide", pct: 0.015, color: "#fde68a" },
    ],
    orbitFrac: 0.225,
    sizePx: 5,
    angle0: 2.2,
    glow: "#f5d99a",
    stats: [
      ["Day length", "243 Earth days ⟲"],
      ["Known moons", "0"],
      ["Mean temp", "464 °C"],
      ["Surface gravity", "8.87 m/s²"],
      ["Clouds", "Sulphuric acid droplets"],
    ],
    note: "A runaway greenhouse cooks Venus to 464 °C. It also spins backwards, so its Sun rises in the west — and its day outlasts its year.",
  },
  {
    id: "earth",
    name: "Earth",
    kind: "terrestrial",
    color: "#5aa7f7",
    diameterKm: 12742,
    distanceAU: 1,
    distanceLabel: "149.6M km · 1.00 AU",
    periodDays: 365.25,
    periodLabel: "365.25 Earth days",
    tilt: 23.4,
    rotH: 23.9,
    surfaceType: "Oceans 71 % · continental crust",
    surface:
      "Liquid-water oceans, plate-tectonic continents, and polar ice sheets. The only surface known to host life — its Moon stabilises the axial tilt that keeps seasons steady.",
    pressure: "1.01 bar",
    atmosphere: [
      { gas: "Nitrogen", pct: 78.08, color: "#93c5fd" },
      { gas: "Oxygen", pct: 20.95, color: "#5eead4" },
      { gas: "Argon", pct: 0.93, color: "#c4b5fd" },
      { gas: "Carbon dioxide", pct: 0.04, color: "#fbbf24" },
    ],
    orbitFrac: 0.295,
    sizePx: 5.4,
    angle0: 3.9,
    glow: "#6ab7ff",
    hasMoon: true,
    stats: [
      ["Day length", "23.9 hours"],
      ["Known moons", "1"],
      ["Mean temp", "15 °C"],
      ["Surface gravity", "9.81 m/s²"],
      ["Magnetic field", "Strong dipole"],
    ],
    note: "The only world with stable liquid surface water — and life. Follow its moon in the lunar-cycle card to see the phases change as time flows.",
  },
  {
    id: "mars",
    name: "Mars",
    kind: "terrestrial",
    color: "#e8704f",
    diameterKm: 6779,
    distanceAU: 1.52,
    distanceLabel: "227.9M km · 1.52 AU",
    periodDays: 687,
    periodLabel: "687 Earth days",
    tilt: 25.2,
    rotH: 24.6,
    surfaceType: "Oxidised basalt · polar CO₂ caps",
    surface:
      "Rust-red dust over volcanic basalt. Home to Olympus Mons (22 km high) and Valles Marineris, a canyon as long as the USA. Dry riverbeds record a warmer, wetter past.",
    pressure: "0.006 bar",
    atmosphere: [
      { gas: "Carbon dioxide", pct: 95.32, color: "#fbbf24" },
      { gas: "Nitrogen", pct: 2.7, color: "#93c5fd" },
      { gas: "Argon", pct: 1.6, color: "#c4b5fd" },
      { gas: "Oxygen", pct: 0.13, color: "#5eead4" },
    ],
    orbitFrac: 0.365,
    sizePx: 4.1,
    angle0: 5.3,
    glow: "#e8896b",
    stats: [
      ["Day length", "24.6 hours"],
      ["Known moons", "2"],
      ["Mean temp", "−63 °C"],
      ["Surface gravity", "3.71 m/s²"],
      ["Dust storms", "Can engulf the planet"],
    ],
    note: "Mars carries the tallest volcano and deepest canyons in the solar system — and its ancient shorelines hint at vanished oceans.",
  },
  {
    id: "jupiter",
    name: "Jupiter",
    kind: "gas giant",
    color: "#dda569",
    diameterKm: 139820,
    distanceAU: 5.2,
    distanceLabel: "778.5M km · 5.20 AU",
    periodDays: 4333,
    periodLabel: "11.9 Earth years",
    tilt: 3.1,
    rotH: 9.9,
    surfaceType: "No solid surface — ammonia cloud tops",
    surface:
      "Cloud decks of ammonia ice in latitudinal jet streams, above layers of ammonium hydrosulphide and water clouds. Pressure grows until hydrogen itself becomes metallic.",
    pressure: "≫ 1 bar (no floor)",
    atmosphere: [
      { gas: "Hydrogen", pct: 89.8, color: "#7ce7f9" },
      { gas: "Helium", pct: 10.2, color: "#f9a8d4" },
    ],
    orbitFrac: 0.505,
    sizePx: 13.5,
    angle0: 1.15,
    glow: "#e8c49a",
    stats: [
      ["Day length", "9.9 hours — fastest spin"],
      ["Known moons", "95"],
      ["Cloud-top temp", "−108 °C"],
      ["Gravity (1 bar)", "24.79 m/s²"],
      ["Great Red Spot", "Raging 350+ years"],
    ],
    note: "The Great Red Spot is a storm wider than Earth. Jupiter's gravity also acts as a shield, deflecting comets away from the inner planets.",
  },
  {
    id: "saturn",
    name: "Saturn",
    kind: "gas giant",
    color: "#e8cd92",
    diameterKm: 116460,
    distanceAU: 9.58,
    distanceLabel: "1.43B km · 9.58 AU",
    periodDays: 10759,
    periodLabel: "29.4 Earth years",
    tilt: 26.7,
    rotH: 10.7,
    surfaceType: "No solid surface — pale gold clouds",
    surface:
      "Softer, hazier banding than Jupiter's — ammonia clouds muted by photochemical smog. Winds reach 1,800 km/h at the equator; the north pole hides a hexagonal jet stream.",
    pressure: "≫ 1 bar (no floor)",
    atmosphere: [
      { gas: "Hydrogen", pct: 96.3, color: "#7ce7f9" },
      { gas: "Helium", pct: 3.25, color: "#f9a8d4" },
      { gas: "Methane", pct: 0.45, color: "#6ee7b7" },
    ],
    orbitFrac: 0.645,
    sizePx: 11.5,
    angle0: 2.9,
    glow: "#ecd9a8",
    hasRings: true,
    stats: [
      ["Day length", "10.7 hours"],
      ["Known moons", "146"],
      ["Cloud-top temp", "−139 °C"],
      ["Gravity (1 bar)", "10.44 m/s²"],
      ["Density", "Less than water"],
    ],
    note: "Saturn's rings stretch 280,000 km across yet are as thin as ten metres in places — almost pure water ice, from dust grain to house-sized chunks.",
  },
  {
    id: "uranus",
    name: "Uranus",
    kind: "ice giant",
    color: "#93dcdf",
    diameterKm: 50724,
    distanceAU: 19.2,
    distanceLabel: "2.87B km · 19.2 AU",
    periodDays: 30687,
    periodLabel: "84 Earth years",
    tilt: 97.8,
    rotH: -17.2,
    surfaceType: "Methane haze · water–ammonia ices",
    surface:
      "A nearly featureless cyan veil of methane haze over mantles of water, methane and ammonia ice. Its faint rings and moons stand almost vertical — the whole planet rolls on its side.",
    pressure: "≫ 1 bar (no floor)",
    atmosphere: [
      { gas: "Hydrogen", pct: 82.5, color: "#7ce7f9" },
      { gas: "Helium", pct: 15.2, color: "#f9a8d4" },
      { gas: "Methane", pct: 2.3, color: "#6ee7b7" },
    ],
    orbitFrac: 0.78,
    sizePx: 7.8,
    angle0: 4.55,
    glow: "#9fe8ea",
    hasRings: true,
    stats: [
      ["Day length", "17.2 hours ⟲"],
      ["Known moons", "28"],
      ["Cloud-top temp", "−195 °C"],
      ["Gravity (1 bar)", "8.69 m/s²"],
      ["Axial tilt", "98° — rolls on its side"],
    ],
    note: "Knocked sideways by an ancient impact, Uranus orbits at a 98° tilt — each pole gets 42 years of daylight, then 42 years of night.",
  },
  {
    id: "neptune",
    name: "Neptune",
    kind: "ice giant",
    color: "#5b7cfa",
    diameterKm: 49244,
    distanceAU: 30.07,
    distanceLabel: "4.50B km · 30.1 AU",
    periodDays: 60190,
    periodLabel: "164.8 Earth years",
    tilt: 28.3,
    rotH: 16.1,
    surfaceType: "Wind-sheared methane clouds",
    surface:
      "The deepest blue in the system — methane absorbs red light. Dark storm vortices appear and vanish; bright cirrus streaks race at ~2,000 km/h, the fastest winds known.",
    pressure: "≫ 1 bar (no floor)",
    atmosphere: [
      { gas: "Hydrogen", pct: 80, color: "#7ce7f9" },
      { gas: "Helium", pct: 19, color: "#f9a8d4" },
      { gas: "Methane", pct: 1.5, color: "#6ee7b7" },
    ],
    orbitFrac: 0.905,
    sizePx: 7.5,
    angle0: 5.95,
    glow: "#6f8cff",
    stats: [
      ["Day length", "16.1 hours"],
      ["Known moons", "16"],
      ["Cloud-top temp", "−201 °C"],
      ["Gravity (1 bar)", "11.15 m/s²"],
      ["Wind speed", "Up to 2,000 km/h"],
    ],
    note: "Neptune was found with mathematics before any telescope. It has completed barely one orbit since its discovery in 1846.",
  },
];

export const ALL_BODIES: CelestialBody[] = [SUN, ...PLANETS];

export function findBody(id: string | null): CelestialBody | null {
  if (!id) return null;
  return ALL_BODIES.find((b) => b.id === id) ?? null;
}

export function bodyIndex(id: string): number {
  return ALL_BODIES.findIndex((b) => b.id === id);
}

/** simulation clock formatting */
export function formatClock(totalDays: number): string {
  const years = Math.floor(totalDays / 365.25);
  const days = Math.floor(totalDays % 365.25);
  return `${String(years).padStart(2, "0")}y ${String(days).padStart(3, "0")}d`;
}

export function formatKm(km: number): string {
  return `${km.toLocaleString("en-US")} km`;
}

export const PHASE_NAMES = [
  "New Moon",
  "Waxing Crescent",
  "First Quarter",
  "Waxing Gibbous",
  "Full Moon",
  "Waning Gibbous",
  "Last Quarter",
  "Waning Crescent",
] as const;

export function phaseName(p: number): string {
  const idx = Math.round(p * 8) % 8;
  return PHASE_NAMES[idx];
}
