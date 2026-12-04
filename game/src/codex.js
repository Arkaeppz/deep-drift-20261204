// codex.js — the CODEX: the eight finds of the Pale Reach, what each one does to the
// ship, and the captain's-log lines the game writes as they happen.
//
// Three of the eight are ARTIFACTS. All three aboard, the OUTER RIM lanes unlock and
// the two richest bodies in the sector open up. Every entry's effect is real in the
// rules (flight.js, scan.js and landing.js read these), not flavour text: the codex
// is the game's memory of how the ship has changed.

export const CODEX = [
  {
    id: 'starforge-plate', name: 'STARFORGE PLATE', artifact: true, where: 'hollow',
    how: 'Salvage at THE HOLLOW',
    effect: 'Hull weave +25% — belt crossings no longer shake SUPPLIES loose.',
    story: 'A plate of the colony ship’s keel, folded like paper and stronger for it. Bolted over Kestrel’s spine, it rings faintly whenever the Belt is near.',
  },
  {
    id: 'korvath-heart', name: 'KORVATH HEART', artifact: true, where: 'korvath',
    how: 'Deep scan of KORVATH',
    effect: 'Fuel scoop — every completed scan refunds 4 FUEL.',
    story: 'Not an organ: a knot of metallic hydrogen turning in the giant’s core at 41 Hz. The scoop drinks when it sings, and it always sings.',
  },
  {
    id: 'sable-sunstone', name: 'SABLE SUNSTONE', artifact: true, where: 'sable',
    how: 'Surface dig on SABLE',
    effect: 'Solar keel — lanes of 15 FUEL or less cost 3 less.',
    story: 'A lens of glass the dunes grew around a dead beacon. Set into the keel, it leans the ship toward starlight and the fuel gauge barely moves.',
  },
  {
    id: 'glass-eel-song', name: 'GLASS EEL SONG', artifact: false, where: 'pelagos',
    how: 'Sonar scan of PELAGOS',
    effect: 'Sonar charts — unscanned bodies show their class on the star map.',
    story: 'Forty minutes of song, recorded through the hull. The eels sing the shape of the whole Reach; the chart now knows what it is looking at.',
  },
  {
    id: 'belt-tithe', name: 'BELT TITHE', artifact: false, where: 'belt',
    how: 'Survey of THE SHATTERBELT',
    effect: 'Mining rig — belt surveys pay +30 CREDITS.',
    story: 'The Belt keeps a tenth of everything and gives back ore. The rig is just a net, a magnet, and the patience to call it mining.',
  },
  {
    id: 'tess-icecore', name: 'TESS ICECORE', artifact: false, where: 'tess',
    how: 'Landing on TESS',
    effect: 'Cryo tanks — SUPPLIES drain at half rate for the rest of the voyage.',
    story: 'Ice older than the Drift, drilled in one bright cylinder. Packed around the stores, it slows every clock the cold can reach.',
  },
  {
    id: 'whisper-signal', name: 'WHISPER SIGNAL', artifact: false, where: 'whisper',
    how: 'Answer the anomaly at WHISPER',
    effect: 'The signal resolves into a star chart: +120 DATA, at once.',
    story: 'It was never repeating us. It was reading the sector aloud, one day ahead. We wrote down tomorrow’s sky and sold it as data.',
  },
  {
    id: 'nimbus-vault', name: 'NIMBUS VAULT', artifact: false, where: 'nimbus',
    how: 'Surface dig on NIMBUS-9',
    effect: 'A sealed vault of pre-Drift charts: +400 CREDITS, at once.',
    story: 'Manifests, claims and one careful map of a richer Reach, sealed before the Drift and priced by people who never came back for them.',
  },
];

export const CODEX_BY_ID = Object.fromEntries(CODEX.map((c) => [c.id, c]));

/** The three artifact entries, in recovery order. */
export const ARTIFACTS = CODEX.filter((c) => c.artifact);

/** Log lines for the opening of a voyage, before the player has done anything. */
export const OPENING_LOG = [
  { day: 1, text: 'KESTREL undocked from MERIDIAN STATION: 100 FUEL, full SUPPLIES, empty hold.' },
  { day: 1, text: 'Orders: chart the Pale Reach. Recover the three artifacts. Open the rim.' },
];

/**
 * The log of the canonical mid-voyage moment the maker's screenshots show: day 14,
 * one artifact aboard, the probe down on Sable and the hauler working Meridian.
 */
export const CANON_LOG = [
  { day: 3, text: 'MERIDIAN STATION — took on charts and gossip. The rim lanes are priced in fear.' },
  { day: 6, text: 'THE SHATTERBELT — survey paid its tithe: nickel-iron, +85 CREDITS.' },
  { day: 9, text: 'THE HOLLOW — salvaged the STARFORGE PLATE from the wreck’s keel. ARTIFACT 1/3.' },
  { day: 12, text: 'SABLE — FIREFLY is down and digging. The glass dunes sing at noon.' },
  { day: 14, text: 'KEPLER DOCK — course laid for TESS. KORVATH after, if the fuel holds.' },
];

/** One-line control hints per scene, drawn at the foot of the screen in play. */
export const HINTS = {
  title: 'CLICK or press ENTER to launch the voyage',
  map: 'CLICK a body to lay a course · FLY with the autopilot or burn with W A S D · C codex',
  orbit: 'E scan · L land · R refuel at a station · T sell data · ESC back to the map',
  surface: 'A / D walk the probe · E survey a site · ESC lift off',
  codex: 'C or ESC close the codex',
  over: 'R fly the voyage again',
};
