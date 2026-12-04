// bodies.js — the Pale Reach: the ten named bodies of the sector and the twelve
// priced lanes between them. This file is data plus lookups; all drawing lives in
// render.js and all rules in the scene files.
//
// The sector is laid out on the 1280x720 star map. The inner bodies are safe and
// thin; the two rim bodies (WHISPER, NIMBUS-9) sit behind the OUTER RIM lanes, which
// stay locked until the three artifacts are recovered — the map's risk gradient is
// the game's core decision, and every lane prints the fuel it costs to fly.

export const BODY_CLASSES = {
  gas: 'Gas giant',
  ice: 'Ice world',
  derelict: 'Derelict wreck',
  anomaly: 'Anomaly',
  station: 'Station',
  desert: 'Desert world',
  ocean: 'Ocean world',
  moon: 'Moon',
  belt: 'Asteroid belt',
};

export const BODIES = [
  {
    id: 'korvath', name: 'KORVATH', cls: 'gas', x: 872, y: 296, r: 47, sub: 'GAS GIANT · CORE HUMS 41 HZ',
    temp: '112 K', grav: '2.41 g', moons: 3, landable: false, rim: false,
    blurb: 'A banded giant breathing hydrogen weather. Its core hums at 41 Hz.',
    scanFind: 'korvath-heart',
  },
  {
    id: 'nimbus', name: 'NIMBUS-9', cls: 'ice', x: 1096, y: 528, r: 31, sub: 'ICE WORLD · THE VAULT',
    temp: '−148 °C', grav: '0.62 g', moons: 0, landable: true, rim: true,
    blurb: 'A white vault of a world past the rim. Something down there is sealed, not buried.',
    surfaceFind: 'nimbus-vault',
  },
  {
    id: 'hollow', name: 'THE HOLLOW', cls: 'derelict', x: 618, y: 148, r: 23, sub: 'DERELICT · PRE-DRIFT KEEL',
    temp: '−196 °C', grav: '0.00 g', moons: 0, landable: false, rim: false,
    blurb: 'The keel of a pre-Drift colony ship, torn open and still turning, very slowly.',
    scanFind: 'starforge-plate',
  },
  {
    id: 'whisper', name: 'WHISPER', cls: 'anomaly', x: 1152, y: 138, r: 27, sub: 'ANOMALY · ANSWERS LATE',
    temp: '—', grav: '—', moons: 0, landable: false, rim: true,
    blurb: 'A knot in the dark that repeats your own transponder back, one day late.',
    scanFind: 'whisper-signal',
  },
  {
    id: 'meridian', name: 'MERIDIAN STATION', cls: 'station', x: 296, y: 322, r: 21,
    temp: '21 °C', grav: '0.98 g', moons: 0, landable: false, rim: false,
    blurb: 'Fuel, air and gossip. The last dock that answers before the Reach goes quiet.',
    scanFind: null,
  },
  {
    id: 'kepler', name: 'KEPLER DOCK', cls: 'station', x: 694, y: 566, r: 19,
    temp: '20 °C', grav: '0.97 g', moons: 0, landable: false, rim: false,
    blurb: 'A working dock of cranes and ice haulers, kept by a family that never sleeps twice.',
    scanFind: null,
  },
  {
    id: 'sable', name: 'SABLE', cls: 'desert', x: 472, y: 462, r: 29, sub: 'DESERT · GLASS DUNES SING',
    temp: '38 °C', grav: '0.81 g', moons: 1, landable: true, rim: false,
    blurb: 'Glass dunes that sing at noon. The sand keeps what it is given, and labels it.',
    surfaceFind: 'sable-sunstone',
  },
  {
    id: 'pelagos', name: 'PELAGOS', cls: 'ocean', x: 172, y: 516, r: 33, sub: 'OCEAN · NO SHORES',
    temp: '9 °C', grav: '1.04 g', moons: 0, landable: false, rim: false,
    blurb: 'One ocean, no shores. Under the swell, something large sings back to sonar.',
    scanFind: 'glass-eel-song',
  },
  {
    id: 'tess', name: 'TESS', cls: 'moon', x: 968, y: 392, r: 14, sub: 'MOON OF KORVATH',
    temp: '−89 °C', grav: '0.17 g', moons: 0, landable: true, rim: false,
    blurb: 'Korvath’s shepherd moon: bright ice, thin air, and cores that remember the cold.',
    surfaceFind: 'tess-icecore',
  },
  {
    id: 'belt', name: 'THE SHATTERBELT', cls: 'belt', x: 548, y: 238, r: 30, sub: '',
    temp: '−120 °C', grav: '0.00 g', moons: 0, landable: false, rim: false,
    blurb: 'A slow river of nickel-iron. Rich, loud on the hull, and honest about both.',
    scanFind: 'belt-tithe',
  },
];

export const BODY_BY_ID = Object.fromEntries(BODIES.map((b) => [b.id, b]));

// The twelve lanes. `fuel` is printed on the map beside the line and is exactly what
// the autopilot charges to fly it; `rim` lanes stay locked until the artifacts are in.
export const LANES = [
  { a: 'meridian', b: 'sable', fuel: 14 },
  { a: 'meridian', b: 'pelagos', fuel: 11 },
  { a: 'meridian', b: 'belt', fuel: 16 },
  { a: 'sable', b: 'kepler', fuel: 13, labelAt: 0.3 },
  { a: 'pelagos', b: 'kepler', fuel: 18, labelAt: 0.72 },
  { a: 'belt', b: 'hollow', fuel: 12, labelAt: 0.35 },
  { a: 'sable', b: 'belt', fuel: 15 },
  { a: 'kepler', b: 'tess', fuel: 10 },
  { a: 'tess', b: 'korvath', fuel: 8 },
  { a: 'sable', b: 'korvath', fuel: 19 },
  { a: 'korvath', b: 'whisper', fuel: 17, rim: true },
  { a: 'tess', b: 'nimbus', fuel: 15, rim: true, labelAt: 0.3 },
];

/** Days a lane takes: roughly a day per six fuel, never less than one. */
export function laneDays(lane) {
  return Math.max(1, Math.round(lane.fuel / 6));
}

/** The lane between two body ids, or null when no lane joins them. */
export function laneBetween(a, b) {
  return LANES.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a)) ?? null;
}

/** Every lane touching a body — the routes a player can take from there. */
export function lanesFrom(id) {
  return LANES.filter((l) => l.a === id || l.b === id);
}

/** The body at the other end of a lane. */
export function laneOther(lane, id) {
  return BODY_BY_ID[lane.a === id ? lane.b : lane.a];
}
