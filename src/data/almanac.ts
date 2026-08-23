export type EventType =
  | "conjunction"
  | "ingress"
  | "solar"
  | "lunar"
  | "retrograde"
  | "ongoing";

export interface AlmanacEvent {
  date: string;
  title: string;
  type: EventType;
  signIndex?: number; // 0 = Aries … 11 = Pisces (wheel placement)
  degree?: number;
  text: string;
}

export const EVENT_TYPE_META: Record<EventType, { label: string; color: string }> = {
  conjunction: { label: "Conjunction", color: "#ffb057" },
  ingress: { label: "Sign ingress", color: "#3fd3ec" },
  solar: { label: "Solar eclipse", color: "#ffd27a" },
  lunar: { label: "Lunar eclipse", color: "#ef8fb8" },
  retrograde: { label: "Retrograde", color: "#9aa8cf" },
  ongoing: { label: "Long undercurrent", color: "#7e8cb3" },
};

export const SIGNS = [
  { glyph: "♈", name: "Aries" },
  { glyph: "♉", name: "Taurus" },
  { glyph: "♊", name: "Gemini" },
  { glyph: "♋", name: "Cancer" },
  { glyph: "♌", name: "Leo" },
  { glyph: "♍", name: "Virgo" },
  { glyph: "♎", name: "Libra" },
  { glyph: "♏", name: "Scorpio" },
  { glyph: "♐", name: "Sagittarius" },
  { glyph: "♑", name: "Capricorn" },
  { glyph: "♒", name: "Aquarius" },
  { glyph: "♓", name: "Pisces" },
];

export const EVENTS: AlmanacEvent[] = [
  {
    date: "Jan 26",
    title: "Neptune enters Aries",
    type: "ingress",
    signIndex: 0,
    degree: 0,
    text:
      "Neptune takes 165 years to circle the zodiac; it last crossed Aries in 1861–1875, amid telegraphs, civil war and fevered nation-building. In Aries the planet of myth turns to beginnings — new ideals, new heroes, and new ways of being mistaken about both.",
  },
  {
    date: "Feb 13",
    title: "Saturn returns to Aries",
    type: "ingress",
    text:
      "The taskmaster settles into the sign of the spark until 2028, asking a blunt question of every new beginning: what are you actually willing to build — and maintain?",
  },
  {
    date: "Feb 17",
    title: "Annular solar eclipse — the Ring of Fire",
    type: "solar",
    signIndex: 10,
    degree: 28,
    text:
      "The Sun eclipsed but not extinguished, a bright ring over Antarctica. In tradition, solar eclipses are doors: a chapter closes mid-sentence so another can open. Eclipse season begins.",
  },
  {
    date: "Feb 20",
    title: "Saturn conjunct Neptune at 0° Aries",
    type: "conjunction",
    signIndex: 0,
    degree: 1,
    text:
      "The year's hinge. Saturn builds walls; Neptune dissolves them — and on this day they meet at the zodiac's very first degree. The last meeting (1989, Capricorn) fell with the Berlin Wall; 1953 and 1917 each toppled their own certainties. Astrologers read 2026 as a great audit: which of our shared structures still hold weight, and which were dreams all along?",
  },
  {
    date: "Feb 25 – Mar 20",
    title: "Mercury retrograde in Pisces",
    type: "retrograde",
    text:
      "First of three retrogrades (an illusion of orbits — the planet never actually reverses). In dreamy Pisces, plans blur and moods leak; the tradition says: review, don't launch.",
  },
  {
    date: "Mar 3",
    title: "Total lunar eclipse — the Blood Moon",
    type: "lunar",
    signIndex: 5,
    degree: 13,
    text:
      "The full Moon turns copper in Earth's shadow, visible across the Pacific and the Americas. Lunar eclipses surface what was hidden — endings that arrive fully lit.",
  },
  {
    date: "Apr 25",
    title: "Uranus settles into Gemini",
    type: "ingress",
    signIndex: 2,
    degree: 0,
    text:
      "The revolutionary spends seven years in a sign, and Gemini is the sign of speech — roads, print, radio, code. Uranus last passed this way in 1942–1949, the years of computers, radar and broadcast TV. Now, trining Pluto in Aquarius, the very idea of intelligence is up for reinvention.",
  },
  {
    date: "Jun 9",
    title: "Venus conjunct Jupiter in Cancer",
    type: "conjunction",
    signIndex: 3,
    degree: 25,
    text:
      "The two 'benefics' meet — traditionally the sweetest day of the year. Alliances, generosity, good news travelling fast.",
  },
  {
    date: "Jun 30",
    title: "Jupiter enters Leo",
    type: "ingress",
    signIndex: 4,
    degree: 0,
    text:
      "The year-giver moves into the sign of play, courage and visibility. For twelve months the sky favours the bold, the generous and the unashamedly creative.",
  },
  {
    date: "Jul 18 – Aug 11",
    title: "Mercury retrograde in Leo",
    type: "retrograde",
    text:
      "The second window of friction lands in proud Leo: bruised egos, botched spotlights, drafts that needed one more pass.",
  },
  {
    date: "Aug 12",
    title: "Total solar eclipse over Europe",
    type: "solar",
    signIndex: 4,
    degree: 20,
    text:
      "The day of the year. Totality sweeps Greenland, Iceland and northern Spain — the first on mainland Europe since 1999, and among the most-watched eclipses in human history. Two minutes of noon-turned-night; in tradition, a door left open for anyone standing in the shadow.",
  },
  {
    date: "Aug 28",
    title: "Partial lunar eclipse",
    type: "lunar",
    signIndex: 11,
    degree: 5,
    text:
      "Eclipse season closes with Earth's shadow grazing the Moon — a quiet coda to the loudest fortnight of the sky.",
  },
  {
    date: "Nov 7 – Nov 27",
    title: "Mercury retrograde in Scorpio",
    type: "retrograde",
    text:
      "The year's last review period moves through secretive Scorpio: old debts, old letters, old truths resurfacing for one more look.",
  },
  {
    date: "All year",
    title: "Pluto in Aquarius · the air trine",
    type: "ongoing",
    signIndex: 10,
    degree: 3,
    text:
      "The slowest current of all: Pluto spends ~20 years per sign, relocating where a civilization puts its power — in Aquarius (2024–2044), from thrones to networks. Meanwhile Uranus trines Pluto through the air signs (2026–2028); the last time these two met in aspect was the 2012–2015 square of uprisings and smartphone upheaval. This time the current flows instead of grinds.",
  },
];

export interface YearPoint {
  num: string;
  title: string;
  body: string;
}

export const YEAR_POINTS: YearPoint[] = [
  {
    num: "01",
    title: "The great reset at zero degrees",
    body:
      "Every ~36 years Saturn (structure) meets Neptune (dream) and reality is renegotiated. 1989 brought down a wall; 1917 ended empires. In 2026 the meeting lands on 0° Aries — the wheel's first degree, a clean zero. The whole year reads as one question: which of the things we built are real, and which were agreed-upon stories?",
  },
  {
    num: "02",
    title: "A generation of planets changes address",
    body:
      "Neptune into Aries and Uranus into Gemini in the same year is rare weather. The last comparable cluster fell in 1942 — Uranus in Gemini, Saturn meeting Neptune — with an echo in the 1860s. Generational planets move slowly enough that their sign-changes mark whole eras; 2026 stacks two of them at once, so the era changes with them.",
  },
  {
    num: "03",
    title: "An air trine for the intelligence age",
    body:
      "Since the Great Conjunction of December 2020 at 0° Aquarius, astrology's long clock turned a ~200-year page: the era of air — ideas, networks, code — after ~200 years of earth. 2026 is year six of that era, and its circuitry lights up: Uranus in Gemini trines Pluto in Aquarius, and the conversation itself becomes the engine of history.",
  },
  {
    num: "04",
    title: "A year framed in shadow",
    body:
      "Two eclipse seasons bookend the year — February's ring of fire, August's European totality. Eclipses ride the 18.6-year cycle of the Moon's nodes, a rhythm old enough that stone circles were raised to track it. The year is given a shape: door, door, and the light in between.",
  },
];

export interface CycleRung {
  name: string;
  days: number;
  tag: string;
  human: string;
}

export const CYCLES: CycleRung[] = [
  {
    name: "A day",
    days: 1,
    tag: "24 hours",
    human: "Light, dark, light. The first clock, and the last one you'll ever need.",
  },
  {
    name: "A lunar month",
    days: 29.5,
    tag: "29.5 days",
    human: "The Moon's changing face. The first calendars were bones with notches in them.",
  },
  {
    name: "A year",
    days: 365.25,
    tag: "365¼ days",
    human: "One lap around the Sun — seed-time, harvest, festival. Your age is counted in these.",
  },
  {
    name: "Jupiter's orbit",
    days: 4333,
    tag: "11.9 years",
    human: "One chapter of an adult life. Its twelve stations are where the twelve signs came from.",
  },
  {
    name: "The eclipse cycle",
    days: 6793,
    tag: "18.6 years",
    human: "The Moon's nodes come home and eclipse seasons repeat. Stonehenge was built to know this.",
  },
  {
    name: "Saturn's orbit",
    days: 10759,
    tag: "29.5 years",
    human: "The 'Saturn return' — a coming of age. Most people get exactly two, near 30 and near 60.",
  },
  {
    name: "The great conjunction",
    days: 7305,
    tag: "20 years",
    human: "Jupiter meets Saturn. A marker for careers, elections, and the mood of a generation.",
  },
  {
    name: "Uranus's orbit",
    days: 30687,
    tag: "84 years",
    human: "Roughly one long human life — the revolution you actually live to see through.",
  },
  {
    name: "Neptune's orbit",
    days: 60190,
    tag: "165 years",
    human: "The mood of a civilization. No single person watches it complete.",
  },
  {
    name: "The element shift",
    days: 73050,
    tag: "~200 years",
    human: "Ten great conjunctions walking through one element — an age of earth, air, water or fire.",
  },
  {
    name: "Pluto's orbit",
    days: 90560,
    tag: "248 years",
    human: "The rise and fall of whole orders of power. Empires are one Pluto-year long.",
  },
  {
    name: "The Great Year",
    days: 9413218,
    tag: "25,772 years",
    human: "The equinoxes themselves drift backward — the 'ages' turn. We stand near the cusp of Aquarius, due ~2600 CE.",
  },
];

export const HUMAN_LIFETIME_YEARS = 80;
