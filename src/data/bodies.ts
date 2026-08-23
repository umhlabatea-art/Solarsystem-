export type BodyKind = "star" | "terrestrial" | "gas giant" | "ice giant";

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
  /** visual placement on the canvas (compressed scale) */
  orbitFrac: number;
  sizePx: number;
  angle0: number;
  hasRings?: boolean;
  ringTilt?: number;
  hasMoon?: boolean;
  /** extra telemetry rows */
  stats: [string, string][];
  note: string;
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
  orbitFrac: 0,
  sizePx: 24,
  angle0: 0,
  stats: [
    ["Spectral type", "G2V yellow dwarf"],
    ["Surface temp", "5,505 °C"],
    ["Core temp", "≈ 15,000,000 °C"],
    ["Rotation", "≈ 27 Earth days"],
    ["Age", "4.6 billion years"],
    ["Mass share", "99.86 % of system"],
  ],
  note: "Every second the Sun fuses roughly 600 million tonnes of hydrogen into helium. Its gravity holds all eight planets in their orbits, and its light takes 8 min 20 s to reach Earth.",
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
    orbitFrac: 0.155,
    sizePx: 3.3,
    angle0: 0.7,
    stats: [
      ["Day length", "58.6 Earth days"],
      ["Known moons", "0"],
      ["Mean temp", "167 °C"],
      ["Surface gravity", "3.7 m/s²"],
      ["Atmosphere", "Virtually none"],
    ],
    note: "Mercury laps the Sun in just 88 days — yet one full solar day, sunrise to sunrise, lasts 176 Earth days: two whole Mercurian years.",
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
    orbitFrac: 0.225,
    sizePx: 5,
    angle0: 2.2,
    stats: [
      ["Day length", "243 Earth days ⟲"],
      ["Known moons", "0"],
      ["Mean temp", "464 °C"],
      ["Surface gravity", "8.87 m/s²"],
      ["Spins", "Backwards (retrograde)"],
    ],
    note: "A runaway greenhouse effect cooks Venus to 464 °C — hot enough to melt lead. It also spins the wrong way, so its Sun rises in the west.",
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
    orbitFrac: 0.295,
    sizePx: 5.4,
    angle0: 3.9,
    hasMoon: true,
    stats: [
      ["Day length", "23.9 hours"],
      ["Known moons", "1"],
      ["Mean temp", "15 °C"],
      ["Surface gravity", "9.81 m/s²"],
      ["Surface water", "71 % of the planet"],
    ],
    note: "The only world known to host liquid surface water — and life. Earth's unusually large Moon steadies its axial tilt, keeping the climate remarkably stable.",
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
    orbitFrac: 0.365,
    sizePx: 4.1,
    angle0: 5.3,
    stats: [
      ["Day length", "24.6 hours"],
      ["Known moons", "2"],
      ["Mean temp", "−63 °C"],
      ["Surface gravity", "3.71 m/s²"],
      ["Tallest peak", "Olympus Mons, 22 km"],
    ],
    note: "Mars carries Olympus Mons, a volcano nearly 2.5× the height of Everest, and Valles Marineris — a canyon system as long as the continental United States.",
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
    orbitFrac: 0.505,
    sizePx: 13.5,
    angle0: 1.15,
    stats: [
      ["Day length", "9.9 hours"],
      ["Known moons", "95"],
      ["Mean temp", "−108 °C"],
      ["Surface gravity", "24.79 m/s²"],
      ["Great Red Spot", "Raging 350+ years"],
    ],
    note: "The Great Red Spot is a storm wider than Earth that has raged for centuries. Jupiter's immense gravity also acts as a shield, deflecting comets away from the inner planets.",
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
    orbitFrac: 0.645,
    sizePx: 11.5,
    angle0: 2.9,
    hasRings: true,
    ringTilt: -0.42,
    stats: [
      ["Day length", "10.7 hours"],
      ["Known moons", "146"],
      ["Mean temp", "−139 °C"],
      ["Surface gravity", "10.44 m/s²"],
      ["Density", "Less than water"],
    ],
    note: "Saturn's dazzling rings stretch 280,000 km across yet are astonishingly thin — as little as ten metres in places — and are made almost entirely of water ice.",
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
    orbitFrac: 0.78,
    sizePx: 7.8,
    angle0: 4.55,
    hasRings: true,
    ringTilt: 1.35,
    stats: [
      ["Day length", "17.2 hours ⟲"],
      ["Known moons", "28"],
      ["Mean temp", "−195 °C"],
      ["Surface gravity", "8.69 m/s²"],
      ["Axial tilt", "98° — rolls on its side"],
    ],
    note: "Knocked almost fully onto its side by an ancient impact, Uranus rolls around the Sun at a 98° tilt — each pole gets 42 years of daylight, then 42 years of night.",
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
    orbitFrac: 0.905,
    sizePx: 7.5,
    angle0: 5.95,
    stats: [
      ["Day length", "16.1 hours"],
      ["Known moons", "16"],
      ["Mean temp", "−201 °C"],
      ["Surface gravity", "11.15 m/s²"],
      ["Wind speed", "Up to 2,000 km/h"],
    ],
    note: "Neptune was found with mathematics before it was ever seen through a telescope. Supersonic winds tear through its clouds at ~2,000 km/h — the fastest in the solar system.",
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
