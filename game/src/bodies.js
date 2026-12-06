// DEEP DRIFT — bodies.js
// The hand-authored sector: 30 named bodies in 4 sectors, 46 priced lanes.
// Map space is 1600x900. Five bodies carry the relay beacons of the Chain.
window.DD = window.DD || {};

DD.SECTORS = [
  { name: "THE EMBERWARD", sub: "INNER SYSTEMS — SAFE, THIN PICKINGS", x: 290, y: 152, tint: "#2fd8c8" },
  { name: "THE PALE REACH", sub: "MID RING — TRADE LANES, OLD WRECKS", x: 700, y: 140, tint: "#7fa8c9" },
  { name: "THE GLOAM", sub: "OUTER DARK — STORMS, RICH SALVAGE", x: 1095, y: 130, tint: "#9a7fd4" },
  { name: "THE FAR RIM", sub: "RICHEST, UNCHARTED, GATE LOCKED", x: 1335, y: 838, tint: "#e05a7a" }
];

// sector: index into DD.SECTORS. r: map draw radius. beacon: relay body.
DD.BODIES = [
  // — THE EMBERWARD (0) —
  { id: "solenne",      name: "SOLENNE",      sector: 0, x: 300,  y: 430, r: 19, kind: "ocean",    landable: true,  temp: "Warm 24°C",        grav: "1.0g",  holds: "Brine pearls & storm kelp — trade goods", sites: 4, beacon: false },
  { id: "kestrel-port", name: "KESTREL PORT", sector: 0, x: 392,  y: 318, r: 13, kind: "station",  landable: true,  temp: "Climate controlled", grav: "Spin 1.0g", holds: "Fuel, repairs & the expedition charter", sites: 0, beacon: false },
  { id: "brasa",        name: "BRASA",        sector: 0, x: 205,  y: 295, r: 15, kind: "desert",   landable: true,  temp: "Hot 41°C",         grav: "0.8g",  holds: "Glass-sand & sunstone dust", sites: 3, beacon: false },
  { id: "ember-moon",   name: "EMBER MOON",   sector: 0, x: 352,  y: 528, r: 10, kind: "barren",   landable: true,  temp: "Cold -60°C",       grav: "0.2g",  holds: "Helium-3 regolith in the maria", sites: 2, beacon: false },
  { id: "talo",         name: "TALO FIELDS",  sector: 0, x: 478,  y: 468, r: 17, kind: "jungle",   landable: true,  temp: "Humid 31°C",       grav: "1.1g",  holds: "Beacon 1 · Glowfruit & medispores", sites: 5, beacon: true },
  { id: "cynder",       name: "CYNDER",       sector: 0, x: 238,  y: 592, r: 14, kind: "volcanic", landable: true,  temp: "Hot 58°C",         grav: "0.9g",  holds: "The Ember Core buried in the caldera", sites: 3, beacon: false },
  { id: "vessa",        name: "VESSA",        sector: 0, x: 505,  y: 272, r: 13, kind: "ice",      landable: true,  temp: "Cold -88°C",       grav: "0.7g",  holds: "Pure ice & trapped starlight gas", sites: 3, beacon: false },
  { id: "orun",         name: "ORUN REEF",    sector: 0, x: 148,  y: 462, r: 12, kind: "ocean",    landable: true,  temp: "Warm 27°C",        grav: "0.9g",  holds: "The Whale's Last Song echoes in the reef", sites: 3, beacon: false },
  // — THE PALE REACH (1) —
  { id: "vesk-prime",   name: "VESK PRIME",   sector: 1, x: 700,  y: 398, r: 26, kind: "ringed",   landable: false, temp: "Gas giant — no surface", grav: "2.4g", holds: "Beacon 2 · Skim lanes: 120 fuel / pass", sites: 2, beacon: true },
  { id: "vesk-hollow",  name: "VESK HOLLOW",  sector: 1, x: 796,  y: 522, r: 16, kind: "volcanic", landable: true,  temp: "Hot 47°C",         grav: "0.8g",  holds: "Beacon 4 (dark) · Beacon Key Fragment", sites: 5, beacon: true },
  { id: "mira-solace",  name: "MIRA SOLACE",  sector: 1, x: 612,  y: 240, r: 16, kind: "ocean",    landable: true,  temp: "Mild 19°C",        grav: "1.0g",  holds: "Chart of Sleeping Currents in the tide vault", sites: 4, beacon: false },
  { id: "dunmere",      name: "DUNMERE",      sector: 1, x: 880,  y: 300, r: 16, kind: "desert",   landable: true,  temp: "Hot 44°C",         grav: "0.85g", holds: "The Hollow Tank under the dune sea", sites: 3, beacon: false },
  { id: "kharis",       name: "KHARIS",       sector: 1, x: 640,  y: 600, r: 17, kind: "jungle",   landable: true,  temp: "Humid 33°C",       grav: "1.05g", holds: "Beacon 3 · Sporewood & beacon oil", sites: 4, beacon: true },
  { id: "aurelion",     name: "AURELION",     sector: 1, x: 905,  y: 470, r: 23, kind: "gas-giant", landable: false, temp: "Gas giant — no surface", grav: "2.1g", holds: "Deep scoop lanes & storm pearls", sites: 0, beacon: false },
  { id: "sorn",         name: "SORN",         sector: 1, x: 560,  y: 380, r: 12, kind: "barren",   landable: true,  temp: "Cold -35°C",       grav: "0.6g",  holds: "Iron fields & old probe graves", sites: 2, beacon: false },
  { id: "thale",        name: "THALE",        sector: 1, x: 775,  y: 205, r: 13, kind: "ice",      landable: true,  temp: "Cold -102°C",      grav: "0.65g", holds: "Lens of the Pale Reach in the ice cathedral", sites: 3, beacon: false },
  { id: "quiet-wreck",  name: "THE QUIET WRECK", sector: 1, x: 845, y: 610, r: 12, kind: "derelict", landable: true, temp: "Frozen hulk",      grav: "Drift", holds: "Keel of the First Surveyor & a lost course", sites: 2, beacon: false },
  // — THE GLOAM (2) —
  { id: "morvane",      name: "MORVANE",      sector: 2, x: 1080, y: 300, r: 24, kind: "gas-giant", landable: false, temp: "Gas giant — no surface", grav: "2.6g", holds: "Black hydrogen & gloam pearls", sites: 0, beacon: false },
  { id: "ithra",        name: "ITHRA",        sector: 2, x: 1000, y: 480, r: 16, kind: "jungle",   landable: true,  temp: "Humid 29°C",       grav: "1.0g",  holds: "Night orchids & resin amber", sites: 4, beacon: false },
  { id: "vesper",       name: "VESPER",       sector: 2, x: 1180, y: 180, r: 20, kind: "ringed",   landable: false, temp: "Ringed giant — no surface", grav: "1.9g", holds: "Ring ice & shepherd moons", sites: 1, beacon: false },
  { id: "ossuary",      name: "OSSUARY",      sector: 2, x: 1130, y: 560, r: 14, kind: "barren",   landable: true,  temp: "Cold -48°C",       grav: "0.7g",  holds: "Bone fields — the Aegis Shard sleeps here", sites: 4, beacon: false },
  { id: "listening-dark", name: "THE LISTENING DARK", sector: 2, x: 1205, y: 470, r: 15, kind: "anomaly", landable: false, temp: "Unknown",   grav: "—",     holds: "A signal that answers in your own voice", sites: 1, beacon: false },
  { id: "kraal",        name: "KRAAL",        sector: 2, x: 990,  y: 650, r: 15, kind: "volcanic", landable: true,  temp: "Hot 63°C",         grav: "0.95g", holds: "Lava pearls & forge slag", sites: 3, beacon: false },
  { id: "frostmere",    name: "FROSTMERE",    sector: 2, x: 1040, y: 730, r: 14, kind: "ice",      landable: true,  temp: "Cold -120°C",      grav: "0.6g",  holds: "Methane ice & frozen falls", sites: 3, beacon: false },
  // — THE FAR RIM (3) —
  { id: "zarath",       name: "ZARATH",       sector: 3, x: 1400, y: 520, r: 25, kind: "gas-giant", landable: false, temp: "Gas giant — no surface", grav: "2.8g", holds: "The richest scoop in the sector — gated", sites: 0, beacon: false },
  { id: "lastlight",    name: "LASTLIGHT",    sector: 3, x: 1305, y: 455, r: 16, kind: "desert",   landable: true,  temp: "Hot 39°C",         grav: "0.9g",  holds: "Sun-bleached vaults of the first colonists", sites: 4, beacon: false },
  { id: "unwritten-star", name: "THE UNWRITTEN STAR", sector: 3, x: 1490, y: 600, r: 16, kind: "anomaly", landable: false, temp: "Unknown", grav: "—",   holds: "A star on no chart — the Map waits here", sites: 1, beacon: false },
  { id: "threshold",    name: "THRESHOLD",    sector: 3, x: 1455, y: 745, r: 15, kind: "barren",   landable: true,  temp: "Cold -71°C",       grav: "0.75g", holds: "Beacon 5 (dark) · The Rim Gate anchor", sites: 3, beacon: true },
  { id: "comet-ishara", name: "COMET ISHARA", sector: 3, x: 1290, y: 655, r: 10, kind: "comet",    landable: false, temp: "Coma -140°C",      grav: "—",     holds: "The Solar Sail of Ishara rides the tail", sites: 1, beacon: false },
  { id: "zarath-child", name: "ZARATH'S CHILD", sector: 3, x: 1468, y: 455, r: 10, kind: "ice",    landable: true,  temp: "Cold -95°C",       grav: "0.3g",  holds: "Moon ice & a listening post", sites: 2, beacon: false }
];

DD.bodyById = function (id) {
  for (var i = 0; i < DD.BODIES.length; i++) {
    if (DD.BODIES[i].id === id) return DD.BODIES[i];
  }
  return null;
};

// The five relay beacons of the Beacon Chain, in lighting order.
DD.BEACONS = ["talo", "vesk-prime", "kharis", "vesk-hollow", "threshold"];
DD.BEACON_LIT = { "talo": true, "vesk-prime": true, "kharis": true, "vesk-hollow": false, "threshold": false };

// 46 lanes. fuel: cost to fly the lane. Outer lanes cost more — distance,
// storms and beacon-resonance headwinds all bill the tank.
DD.LANES = [
  { a: "solenne", b: "kestrel-port", fuel: 6 },
  { a: "solenne", b: "brasa", fuel: 8 },
  { a: "solenne", b: "orun", fuel: 7 },
  { a: "solenne", b: "ember-moon", fuel: 5 },
  { a: "brasa", b: "cynder", fuel: 7 },
  { a: "kestrel-port", b: "vessa", fuel: 6 },
  { a: "kestrel-port", b: "talo", fuel: 8 },
  { a: "ember-moon", b: "cynder", fuel: 6 },
  { a: "talo", b: "sorn", fuel: 7 },
  { a: "vessa", b: "thale", fuel: 13 },
  { a: "talo", b: "vesk-prime", fuel: 12 },
  { a: "sorn", b: "vesk-prime", fuel: 8 },
  { a: "kestrel-port", b: "mira-solace", fuel: 14 },
  { a: "vesk-prime", b: "mira-solace", fuel: 11 },
  { a: "vesk-prime", b: "vesk-hollow", fuel: 23 },
  { a: "vesk-prime", b: "dunmere", fuel: 10 },
  { a: "sorn", b: "kharis", fuel: 26 },
  { a: "kharis", b: "vesk-prime", fuel: 25 },
  { a: "vesk-hollow", b: "aurelion", fuel: 8 },
  { a: "vesk-hollow", b: "quiet-wreck", fuel: 7 },
  { a: "dunmere", b: "aurelion", fuel: 7 },
  { a: "dunmere", b: "thale", fuel: 9 },
  { a: "kharis", b: "quiet-wreck", fuel: 11 },
  { a: "aurelion", b: "morvane", fuel: 16 },
  { a: "dunmere", b: "vesper", fuel: 15 },
  { a: "thale", b: "vesper", fuel: 14 },
  { a: "quiet-wreck", b: "kraal", fuel: 12 },
  { a: "vesk-hollow", b: "ithra", fuel: 14 },
  { a: "morvane", b: "vesper", fuel: 12 },
  { a: "morvane", b: "listening-dark", fuel: 11 },
  { a: "morvane", b: "ithra", fuel: 13 },
  { a: "ithra", b: "ossuary", fuel: 10 },
  { a: "ithra", b: "kraal", fuel: 9 },
  { a: "ossuary", b: "frostmere", fuel: 9 },
  { a: "kraal", b: "frostmere", fuel: 8 },
  { a: "vesper", b: "zarath-child", fuel: 17 },
  { a: "listening-dark", b: "lastlight", fuel: 18 },
  { a: "ossuary", b: "threshold", fuel: 26 },
  { a: "frostmere", b: "comet-ishara", fuel: 16 },
  { a: "listening-dark", b: "zarath", fuel: 21 },
  { a: "zarath", b: "zarath-child", fuel: 9 },
  { a: "zarath", b: "lastlight", fuel: 14 },
  { a: "lastlight", b: "unwritten-star", fuel: 13 },
  { a: "lastlight", b: "comet-ishara", fuel: 12 },
  { a: "comet-ishara", b: "threshold", fuel: 11 },
  { a: "unwritten-star", b: "threshold", fuel: 15 }
];

// The active plotted route: SORN -> KHARIS -> VESK PRIME -> VESK HOLLOW.
// Legs price 26 + 25 + 23 = 74 fuel — the resonance headwind bills hard.
DD.ROUTE = ["sorn", "kharis", "vesk-prime", "vesk-hollow"];

DD.lanesFrom = function (id) {
  var out = [];
  for (var i = 0; i < DD.LANES.length; i++) {
    var L = DD.LANES[i];
    if (L.a === id) out.push({ to: L.b, fuel: L.fuel });
    else if (L.b === id) out.push({ to: L.a, fuel: L.fuel });
  }
  return out;
};
