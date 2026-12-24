// landmarkLore.js — names, keepers, dialogue and the journal. The story is told by the
// people who live beside each landmark, so travelling to a beacon also teaches the vale.
export const HERO = { name: 'Wren', title: 'Tidewright courier', cloak: '#2e6f8e', scarf: '#e0a33e' };

export const KEEPER_LINES = {
  fen: [
    ['Sister Pell', 'The chapel bell drowned a hundred years ago, Wren. On still nights the fen rings it anyway.'],
    ['Sister Pell', 'One tide-shard wakes my beacon. Mind the wisps — your lantern pulse sends them sulking home.'],
  ],
  market: [
    ['Master Bram', 'Mossmarket runs on gossip and clockwork. Both stop if my tower goes dark before the storm.'],
    ['Master Bram', 'Two shards for the clocktower. The stallholders hide them along the road — generous, forgetful folk.'],
  ],
  cinder: [
    ['Kiln-mother Sava', 'We fire pots on these steps and read the weather in the glaze. Tonight the glaze says: hurry.'],
    ['Kiln-mother Sava', 'Two shards, little courier. Take the canal if your feet tire — the skiff loves a following wind.'],
  ],
  observ: [
    ['Astronomer Ilo', 'I charted the storm before it had a name. It arrives when your countdown ends, precisely.'],
    ['Astronomer Ilo', 'Three shards align the dome. From up here, every lit beacon answers the next — watch the beams.'],
  ],
  light: [
    ['Warden Marisol', 'Saltwind has turned ships home for nine generations. I will not be the warden who let it sleep.'],
    ['Warden Marisol', 'Three shards, Wren. Light mine last or first — the vale does not mind the order, only the dark.'],
  ],
  quay: [
    ['Harbourmaster Fen', 'Storm by nightfall, Wren. Five beacons, one courier, no pressure. The skiff is yours — press F at the dock.'],
    ['Harbourmaster Fen', 'Follow the golden route, or wander — the vale rewards both. Press M for your map, J for the journal.'],
  ],
};

export const NPCS = [
  { name: 'Harbourmaster Fen', district: 'quay', x: 620, y: 1880, c: '#8f3c22', hat: 'cap', wander: 60 },
  { name: 'Sister Pell', district: 'fen', x: 700, y: 640, c: '#3f7d6b', hat: 'hood', wander: 50 },
  { name: 'Master Bram', district: 'market', x: 1480, y: 1740, c: '#7a4a8c', hat: 'top', wander: 70 },
  { name: 'Kiln-mother Sava', district: 'cinder', x: 2100, y: 800, c: '#4a4e69', hat: 'scarf', wander: 55 },
  { name: 'Astronomer Ilo', district: 'observ', x: 2880, y: 550, c: '#c9973f', hat: 'hood', wander: 45 },
  { name: 'Warden Marisol', district: 'light', x: 3100, y: 1900, c: '#2e6f8e', hat: 'cap', wander: 60 },
  { name: 'Pip the net-mender', district: 'quay', x: 430, y: 2060, c: '#6aa84f', hat: 'cap', wander: 90 },
  { name: 'Old Tam', district: 'market', x: 1660, y: 1900, c: '#a85751', hat: 'top', wander: 80 },
  { name: 'Reed-cutter Ana', district: 'fen', x: 860, y: 820, c: '#5b8c5a', hat: 'scarf', wander: 95 },
  { name: 'Glaze-runner Kit', district: 'cinder', x: 2280, y: 960, c: '#c96f4a', hat: 'cap', wander: 85 },
  { name: 'Star-chart Bea', district: 'observ', x: 3040, y: 700, c: '#7a6fc9', hat: 'hood', wander: 65 },
  { name: 'Gull-keeper Rho', district: 'light', x: 3280, y: 2060, c: '#4a7a8c', hat: 'scarf', wander: 90 },
];
export const NPC_CHATTER = {
  'Pip the net-mender': 'Nets, sails, skiffs — if it floats, I have mended it. Board with F, mind the current.',
  'Old Tam': 'Walked every road in the vale. The golden route never lies, but the shortcuts have better views.',
  'Reed-cutter Ana': 'Glassreed sings when the tide turns. Shards wash up along the causeway after rain.',
  'Glaze-runner Kit': 'Kiln to market in nine minutes, courier. Race you — after the beacons, obviously.',
  'Star-chart Bea': 'Five beacons, five constellations. Light them all and the sky writes your name, probably.',
  'Gull-keeper Rho': 'Gulls know the storm is coming. They have all moved inland and taken my lunch.',
};

export const JOURNAL_ENTRIES = [
  ['The task', 'Relight the five tide-beacons before the storm countdown ends. Any order; the golden route suggests the kindest one.'],
  ['On foot', 'WASD / arrows to walk, Shift to sprint (stamina), Space for a lantern pulse that scatters mire-wisps.'],
  ['By skiff', 'Press F beside a dock to board the wind-skiff. It is fast on the canal and useless on grass, as boats are.'],
  ['Tide-shards', 'Glowing shards line the roads and causeways. Beacons drink 1–3 shards each; keepers mark the nearest ones.'],
  ['Reading the vale', 'Compass (top), minimap (corner), full map (M) and the golden route ribbon all point at the same next beacon.'],
  ['The storm', 'When the countdown ends the storm takes the vale. Lit beacons hold their districts; relight all five to win.'],
];

export const DISTRICT_LORE = {
  quay: 'Ember Quay — brick chimneys, tarred ropes, and the last dry dock before the fen.',
  fen: 'Glassreed Fen — reeds like green glass, a chapel that rings under water.',
  market: 'Mossmarket — purple roofs, loud stalls, a clocktower that argues with the sun.',
  cinder: 'Cinder Steps — terraced kilns climbing toward the observatory hill.',
  observ: 'Auric Observatory — a golden dome that watches storms being born.',
  light: 'Saltwind Light — the great lighthouse; every road in the vale ends facing it.',
};

export const WIN_RANKS = [
  [0.85, 'S — Storm-Turner'], [0.65, 'A — Beaconwright'], [0.45, 'B — Tidewright'],
  [0.25, 'C — Lantern-bearer'], [0, 'D — Damp but determined'],
];
export function rankFor(fraction) { return WIN_RANKS.find(([t]) => fraction >= t)[1]; }
