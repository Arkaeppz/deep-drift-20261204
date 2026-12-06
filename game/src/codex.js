// DEEP DRIFT — codex.js
// The 14 codex finds, the captain's log, and the Beacon Chain quest.
// A find is not a trophy: every effect line changes how the KESTREL flies.
window.DD = window.DD || {};

DD.QUEST = { title: "REKINDLE THE BEACON CHAIN", lit: 3, total: 5 };

DD.FINDS = [
  { name: "SCOOP OF THE DEEP", where: "VESK PRIME", effect: "+40% fuel scoop in gas giants", glyph: "scoop", found: true },
  { name: "KEEL OF THE FIRST SURVEYOR", where: "THE QUIET WRECK", effect: "Hull ignores drift-current damage", glyph: "keel", found: true },
  { name: "HOLLOW TANK", where: "DUNMERE", effect: "+150 max fuel, baffled against storms", glyph: "tank", found: true },
  { name: "LENS OF THE PALE REACH", where: "THALE", effect: "Scan range +50%, sites revealed early", glyph: "lens", found: true },
  { name: "CHART OF SLEEPING CURRENTS", where: "MIRA SOLACE", effect: "Hidden drift lanes revealed on the map", glyph: "chart", found: true },
  { name: "EMBER CORE", where: "CYNDER", effect: "Engine thrust +25%, lanes cost -2 fuel", glyph: "core", found: true },
  { name: "SEED VAULT", where: "TALO FIELDS", effect: "Supplies decay halved, garden deck online", glyph: "seed", found: true },
  { name: "THE WHALE'S LAST SONG", where: "ORUN REEF", effect: "Anomaly signals decoded into coordinates", glyph: "song", found: true },
  { name: "BEACON KEY FRAGMENT", where: "VESK HOLLOW", effect: "Beacon 4 charted — +1 lane revealed", glyph: "key", found: true },
  { name: "AEGIS SHARD", where: "OSSUARY", effect: "Shield holds against Gloam storm surge", glyph: "shield", found: false, hint: "Deep in the bone fields of OSSUARY" },
  { name: "SOLAR SAIL OF ISHARA", where: "COMET ISHARA", effect: "Sunward lanes cost no fuel at all", glyph: "sail", found: false, hint: "Ride the comet's tail at perihelion" },
  { name: "EYE OF THE LISTENING DARK", where: "THE LISTENING DARK", effect: "Hear lane prices before you fly them", glyph: "eye", found: false, hint: "It watches back — scan it twice" },
  { name: "HEART OF THE EMBERWARD", where: "SOLENNE", effect: "Crew morale: supplies stretch +25%", glyph: "heart", found: false, hint: "Beneath the first ocean, in the trench" },
  { name: "MAP OF THE UNWRITTEN STAR", where: "THE UNWRITTEN STAR", effect: "The Far Rim fully charted, gate toll halved", glyph: "map", found: false, hint: "Beyond the Rim Gate, on no chart" }
];

DD.LOG = [
  { sol: 261, text: "Left Kestrel Port with full tanks and a borrowed star chart. The Emberward is kind; the Rim will not be." },
  { sol: 262, text: "Skimmed VESK PRIME's rings — the Scoop of the Deep sings in the hydrogen. Beacon 2 answered our call." },
  { sol: 263, text: "Raised Beacon 3 on KHARIS above the sporewood canopy. Three of five lit. Past the Gloam, the gate felt it." },
  { sol: 264, text: "The Quiet Wreck gave up her keel and her captain's last course — plotted straight through the Listening Dark." },
  { sol: 265, text: "Storm off OSSUARY cost us 40 supplies and one antenna. The Aegis Shard is still down there in the bone fields." },
  { sol: 266, text: "Drill is down on VESK HOLLOW. If the key fragment is real, Beacon 4 lights by SOL 268 — and the Rim opens." }
];
