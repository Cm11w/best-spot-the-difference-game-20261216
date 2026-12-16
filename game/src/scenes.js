// Ten Minutes Later — The Impossible Dioramas: scene data for all 24 living dioramas.
// Every diorama is shown twice: the left panel at its start minute, the right panel ten
// minutes later. Six changes per diorama are NATURAL (the sun moves, shadows lengthen,
// the clock ticks, clouds drift, water and weather shift, window light warms) and are
// decoys the player must NOT mark. Twelve changes per diorama are IMPOSSIBLE, one from
// each of the 12 taxonomy classes, and those are the targets: 24 x 12 = 288 targets
// and 24 x 6 = 144 natural decoys across the campaign. Coordinates are normalised
// panel space (0..1 across, 0..1 down); r is the click radius in the same space.
// This module has no browser dependencies, so Node can import it for data tests.

export const TAXONOMY = [
  'VANISHED', 'APPEARED', 'REPAINTED', 'MOVED', 'RESIZED', 'MIRRORED',
  'RELABELLED', 'SWAPPED', 'PATTERNED', 'SHADOWED', 'LIT', 'ANIMATED',
];

// One impossible change of each class per diorama, spread over sky, backdrop, middle
// ground and foreground so the eye must travel the whole picture. Each slot is drawn
// as a real prop of the scene (a hanging lantern, a stall door, a sign board, a water
// wheel), never as a floating icon, and the renderer mutates exactly that prop.
const SLOTS = [
  { type: 'VANISHED',   x: 0.155, y: 0.300, r: 0.062 },
  { type: 'APPEARED',   x: 0.655, y: 0.215, r: 0.062 },
  { type: 'REPAINTED',  x: 0.295, y: 0.520, r: 0.068 },
  { type: 'MOVED',      x: 0.555, y: 0.355, r: 0.075 },
  { type: 'RESIZED',    x: 0.825, y: 0.545, r: 0.068 },
  { type: 'MIRRORED',   x: 0.140, y: 0.655, r: 0.062 },
  { type: 'RELABELLED', x: 0.440, y: 0.235, r: 0.070 },
  { type: 'SWAPPED',    x: 0.365, y: 0.800, r: 0.072 },
  { type: 'PATTERNED',  x: 0.660, y: 0.735, r: 0.072 },
  { type: 'SHADOWED',   x: 0.900, y: 0.815, r: 0.068 },
  { type: 'LIT',        x: 0.925, y: 0.395, r: 0.062 },
  { type: 'ANIMATED',   x: 0.520, y: 0.575, r: 0.072 },
];

// The six natural ten-minute changes, identical in kind in every diorama and drawn by
// the renderer from the same data, so a click here can explain itself.
const NATURALS = [
  { kind: 'celestial', x: 0.820, y: 0.130, r: 0.070, label: 'the sun and moon really do cross the sky in ten minutes' },
  { kind: 'drift',     x: 0.250, y: 0.135, r: 0.075, label: 'clouds and birds drift on the wind, that is only time passing' },
  { kind: 'clock',     x: 0.500, y: 0.095, r: 0.055, label: 'the clock moved ten minutes, exactly as a clock should' },
  { kind: 'shadow',    x: 0.300, y: 0.925, r: 0.075, label: 'shadows lengthen as the light moves, nothing impossible there' },
  { kind: 'water',     x: 0.700, y: 0.930, r: 0.075, label: 'water, puddles and weather shift minute by minute' },
  { kind: 'window',    x: 0.105, y: 0.435, r: 0.058, label: 'window light warms as lamps are lit and the light outside changes' },
];

const LABEL = {
  VANISHED: (p) => `the ${p} vanished into thin air`,
  APPEARED: (p) => `a ${p} appeared from nowhere`,
  REPAINTED: (p) => `the ${p} was repainted in ten minutes`,
  MOVED: (p) => `the ${p} moved by itself`,
  RESIZED: (p) => `the ${p} grew impossibly fast`,
  MIRRORED: (p) => `the ${p} is mirrored the wrong way round`,
  RELABELLED: (p) => `the ${p} sign was relabelled`,
  SWAPPED: (p) => `the ${p} swapped places and colours`,
  PATTERNED: (p) => `the ${p} changed its pattern`,
  SHADOWED: (p) => `the ${p} gained a shadow from no light at all`,
  LIT: (p) => `the ${p} lit itself with nobody near`,
  ANIMATED: (p) => `the ${p} now turns the wrong way round`,
};

// Theme table. sky: three gradient stops. pal: [far silhouette, middle tone, roof,
// wall, ground, ground shade, accent, second accent]. sign: the two words the
// RELABELLED board shows before and after. props: one noun per taxonomy slot, in
// TAXONOMY order, used in labels and to flavour the drawn prop.
function theme(name, time, sky, celestial, backdrop, middle, ground, weather, pal, sign, props, coat, hat) {
  return { name, time, sky, celestial, backdrop, middle, ground, weather, pal, sign, props, coat, hat };
}

const THEMES = [
  theme('Harbour at Dawn', '07:00', ['#2e4a7a', '#e88ca0', '#ffd9a0'], 'sunrise', 'cliffs', 'harbour', 'water', 'none',
    ['#3d5a80', '#7a4a3a', '#a03d2d', '#f2e3c6', '#2a6f8e', '#1d4e63', '#e4572e', '#f2b134'], ['FISH', 'FASH'],
    ['harbour lantern', 'paper kite', 'boathouse door', 'gull on the mast', 'potted fig', 'ferry arrow board', 'fish market', 'paint barrels', 'sailcloth awning', 'mooring statue', 'pier lamp', 'tide wheel'], '#c0392b', '#f2b134'),
  theme('Alpine Village', '06:40', ['#7fb2e0', '#cfe8f7', '#fff3d6'], 'sun', 'mountains', 'village', 'snow', 'snow',
    ['#5b7fa6', '#6b4a2f', '#8c3b2e', '#f7ead2', '#eef4fa', '#c9dcee', '#d64541', '#2e7d6b'], ['HOTEL', 'HOSTEL'],
    ['porch lantern', 'red balloon', 'chalet door', 'raven on the roof', 'potted pine', 'ski trail arrow', 'hotel', 'milk churns', 'checked blanket', 'wooden saint', 'street lamp', 'mill wheel'], '#2e6f8e', '#d64541'),
  theme('Desert Caravan', '17:20', ['#3a2e5c', '#c65d3b', '#f7c873'], 'sunset', 'dunes', 'caravan', 'sand', 'none',
    ['#8a5a3b', '#6e3b2a', '#7a2e2e', '#e8c98f', '#e0aa6e', '#c98d52', '#b03a2e', '#2e7d6b'], ['OASIS', 'OASIX'],
    ['brass lantern', 'desert kite', 'tent flap', 'falcon on the pole', 'potted palm', 'caravan arrow', 'water seller', 'spice sacks', 'woven rug', 'stone guardian', 'camp lamp', 'well wheel'], '#7a3b8c', '#f2e3c6'),
  theme('Jungle Temple', '08:10', ['#1d4e3a', '#4e9a6b', '#d8f0c0'], 'sun', 'forest', 'temple', 'grass', 'leaves',
    ['#1d4e3a', '#5c4a33', '#3a6b4f', '#cbb98a', '#3f7d4e', '#2c5c38', '#e8a13a', '#c0392b'], ['TEMPLE', 'TEMPEH'],
    ['stone lantern', 'butterfly kite', 'temple door', 'toucan on the beam', 'potted orchid', 'path arrow stone', 'shrine', 'offering baskets', 'woven mat', 'guardian statue', 'firefly lamp', 'prayer wheel'], '#e8a13a', '#2c5c38'),
  theme('Neon Night Market', '19:30', ['#141433', '#3a2e6b', '#7a3b8c'], 'moon', 'skyline', 'market', 'stone', 'fireflies',
    ['#23234d', '#4a2e5c', '#c0396b', '#3a3a6b', '#2e2e4d', '#1d1d33', '#ff4d8d', '#2ee6c8'], ['NOODLES', 'NOODIES'],
    ['paper lantern', 'neon balloon', 'stall door', 'cat on the sign', 'potted bonsai', 'alley arrow', 'noodle stall', 'sauce crates', 'striped awning', 'lucky statue', 'neon lamp', 'fan wheel'], '#ff4d8d', '#2ee6c8'),
  theme('Arctic Station', '09:00', ['#8fb8d8', '#d8ecf7', '#ffffff'], 'sun', 'icebergs', 'station', 'snow', 'snow',
    ['#6b93b8', '#3a5a7a', '#c0392b', '#eef4fa', '#e8f2fa', '#bcd6ea', '#e4572e', '#2e6f8e'], ['RESEARCH', 'RESEARSH'],
    ['ice lantern', 'weather balloon', 'station door', 'penguin on the crate', 'potted spruce', 'runway arrow', 'research hut', 'fuel barrels', 'striped tarpaulin', 'snow statue', 'beacon lamp', 'wind turbine'], '#e4572e', '#2e3a4d'),
  theme('Rice Terraces', '06:20', ['#5c8ac6', '#a8d8c8', '#fff0c0'], 'sunrise', 'terraces', 'village', 'grass', 'none',
    ['#4e7d5c', '#6b4a2f', '#8c5a2e', '#f2e3c6', '#7ab648', '#55803a', '#e8a13a', '#3a8ca8'], ['RICE', 'RACE'],
    ['bamboo lantern', 'dragon kite', 'hut door', 'heron on the post', 'potted rice', 'terrace arrow', 'rice barn', 'grain baskets', 'woven screen', 'field statue', 'path lamp', 'water wheel'], '#3a8ca8', '#e8c98f'),
  theme('Canal City', '16:40', ['#4a6b9a', '#e8a87a', '#ffd9a0'], 'sunset', 'skyline', 'canal', 'water', 'none',
    ['#3d5a7a', '#5c3a3a', '#7a3b2e', '#e8c9a8', '#2e6b8e', '#1d4e63', '#c0392b', '#e8a13a'], ['CANAL', 'CANAL?'],
    ['canal lantern', 'striped balloon', 'house door', 'pigeon on the gable', 'potted tulip', 'bridge arrow', 'boat hire', 'flower crates', 'cafe awning', 'bridge statue', 'canal lamp', 'lock wheel'], '#2e6b8e', '#c0392b'),
  theme('Lighthouse Storm', '18:10', ['#2e3a4d', '#5c6b7a', '#a8b8c0'], 'moon', 'cliffs', 'lighthouse', 'water', 'rain',
    ['#2e3a4d', '#4d3a33', '#c0392b', '#e8e3d8', '#33566b', '#223c4d', '#e8c33a', '#c0392b'], ['LIGHT', 'NIGHT'],
    ['storm lantern', 'signal kite', 'lighthouse door', 'gull on the rail', 'potted shrub', 'cliff arrow', 'keeper cottage', 'oil barrels', 'striped tarpaulin', 'rock statue', 'signal lamp', 'fog bell wheel'], '#e8c33a', '#c0392b'),
  theme('Sakura Garden', '10:00', ['#7ab8e0', '#f7c8d8', '#fff0e8'], 'sun', 'hills', 'pagoda', 'grass', 'petals',
    ['#5c8a6b', '#6b3a3a', '#a03d4d', '#f7ead2', '#8ac68a', '#5c9a5c', '#f28bb4', '#c0392b'], ['SAKURA', 'SAKURA!'],
    ['stone lantern', 'paper balloon', 'tea house door', 'sparrow on the branch', 'potted cherry', 'garden arrow', 'tea house', 'picnic baskets', 'picnic blanket', 'garden statue', 'garden lamp', 'water wheel'], '#c0396b', '#f7ead2'),
  theme('Crystal Mine', '11:30', ['#2e2e4d', '#5c4a7a', '#a88cc0'], 'moon', 'crystals', 'mine', 'stone', 'fireflies',
    ['#3a3a5c', '#4d3a2e', '#6b4a2e', '#8a7a5c', '#4d4455', '#332e3a', '#2ee6c8', '#b48ce8'], ['CRYSTAL', 'CRYSTAI'],
    ['miner lantern', 'glow balloon', 'mine door', 'bat on the beam', 'potted crystal', 'tunnel arrow', 'crystal shop', 'gem crates', 'striped tarpaulin', 'miner statue', 'shaft lamp', 'pulley wheel'], '#6b4a2e', '#e8c33a'),
  theme('Circus at Dusk', '18:50', ['#3a2e6b', '#c65d8c', '#f7c873'], 'sunset', 'hills', 'circus', 'grass', 'fireflies',
    ['#4a3a6b', '#7a2e3a', '#c0392b', '#f7ead2', '#5c8a4e', '#3f6b38', '#e8c33a', '#c0396b'], ['CIRCUS', 'CIRCUS?'],
    ['festoon lantern', 'clown balloon', 'ticket door', 'monkey on the pole', 'potted topiary', 'entrance arrow', 'ticket booth', 'prop crates', 'big top canvas', 'ringmaster statue', 'spot lamp', 'ferris wheel'], '#c0392b', '#e8c33a'),
  theme('Balloon Harbour', '07:40', ['#5c9ad8', '#b8e0f7', '#fff3d6'], 'sun', 'mountains', 'balloons', 'grass', 'none',
    ['#5b7fa6', '#6b4a2f', '#8c3b2e', '#f7ead2', '#7ab648', '#55803a', '#e4572e', '#3a8ca8'], ['BALLOONS', 'BALLOOMS'],
    ['mooring lantern', 'striped kite', 'hangar door', 'pigeon on the basket', 'potted sunflower', 'launch arrow', 'balloon rides', 'sandbag crates', 'striped canopy', 'pilot statue', 'field lamp', 'winch wheel'], '#e4572e', '#f2e3c6'),
  theme('Fishing Village', '05:50', ['#3a5a8c', '#e8a87a', '#ffe0b0'], 'sunrise', 'cliffs', 'harbour', 'water', 'none',
    ['#3d5a7a', '#6b4a33', '#a03d2d', '#f2e3c6', '#2a7d8e', '#1d5c63', '#e8a13a', '#2e7d6b'], ['HARBOR', 'HARBOUR'],
    ['dock lantern', 'gull kite', 'cottage door', 'cat on the nets', 'potted herbs', 'pier arrow', 'fish shop', 'fish crates', 'striped awning', 'fisher statue', 'dock lamp', 'net wheel'], '#2e7d6b', '#e8a13a'),
  theme('Castle in the Fog', '08:30', ['#6b7a8c', '#a8b8c0', '#e8ece8'], 'sun', 'mountains', 'castle', 'grass', 'leaves',
    ['#5c6b7a', '#4d4d5c', '#5c3a4d', '#b8b0a0', '#5c7d52', '#3f5c38', '#8c3b4d', '#e8c33a'], ['CASTLE', 'CASTEL'],
    ['gate lantern', 'heraldic kite', 'castle door', 'raven on the turret', 'potted rose', 'moat arrow', 'gate house', 'armour crates', 'tournament canopy', 'knight statue', 'tower lamp', 'drawbridge wheel'], '#5c3a6b', '#b8b0a0'),
  theme('Oasis Palms', '12:10', ['#3a9ad8', '#a8e0f7', '#fff3d6'], 'sun', 'dunes', 'oasis', 'water', 'none',
    ['#c98d52', '#6e4a2a', '#8c5a2e', '#f2e3c6', '#2e9ab8', '#1d7d94', '#e4572e', '#2e9a6b'], ['OASIS', 'OASIS!'],
    ['palm lantern', 'bright kite', 'tent door', 'parrot on the frond', 'potted date palm', 'well arrow', 'date stall', 'date baskets', 'woven shade', 'camel statue', 'oasis lamp', 'well wheel'], '#2e9a6b', '#f2e3c6'),
  theme('Steam Station', '09:20', ['#7a8ca8', '#d8c8b0', '#fff0d8'], 'sun', 'skyline', 'station2', 'stone', 'leaves',
    ['#5c6b7a', '#4d3a33', '#6b3a2e', '#d8c0a0', '#7a7268', '#57504a', '#c0392b', '#2e6b8e'], ['STATION', 'STASION'],
    ['platform lantern', 'signal balloon', 'booking door', 'pigeon on the clock', 'potted shrub', 'platform arrow', 'ticket office', 'luggage crates', 'platform canopy', 'porter statue', 'platform lamp', 'signal wheel'], '#2e3a4d', '#c0392b'),
  theme('Sunflower Field', '15:40', ['#4a9ad8', '#b8e0f7', '#fff8d6'], 'sun', 'hills', 'farm', 'field', 'petals',
    ['#5c9a52', '#8c5a2e', '#a03d2d', '#f7ead2', '#e8c33a', '#c9a52e', '#e8873a', '#5c9a52'], ['SUNFLOWER', 'SUNFLOER'],
    ['field lantern', 'yellow kite', 'barn door', 'crow on the fence', 'potted sunflower', 'field arrow', 'seed stall', 'seed sacks', 'checked blanket', 'scarecrow', 'field lamp', 'windmill'], '#e8873a', '#f7ead2'),
  theme('Glass Undersea City', '13:00', ['#0d3a5c', '#1d6b8e', '#7ad8e8'], 'moon', 'coral', 'domes', 'water', 'fireflies',
    ['#144a6b', '#1d5c7a', '#2e8ca8', '#b8e8f0', '#1d7d94', '#12566b', '#ff8c69', '#2ee6c8'], ['AQUARIUM', 'AQUARUIM'],
    ['bubble lantern', 'jellyfish balloon', 'dome door', 'seahorse on the rail', 'potted coral', 'tunnel arrow', 'dive shop', 'shell crates', 'striped canopy', 'mermaid statue', 'dome lamp', 'propeller wheel'], '#ff8c69', '#b8e8f0'),
  theme('Observatory Hill', '21:10', ['#10142e', '#2e3a6b', '#5c6ba8'], 'moon', 'mountains', 'observatory', 'grass', 'stars',
    ['#232a4d', '#3a3a5c', '#4d5c8c', '#d8dce8', '#2e4a3a', '#1d3328', '#e8c33a', '#7ab8e0'], ['OBSERVATORY', 'OBSERVATRY'],
    ['path lantern', 'star kite', 'observatory door', 'owl on the dome', 'potted pine', 'summit arrow', 'star shop', 'lens crates', 'striped tarpaulin', 'astronomer statue', 'path lamp', 'telescope wheel'], '#2e3a6b', '#e8c33a'),
  theme('Floating Market', '07:10', ['#4a8ac6', '#f7c88c', '#fff0d6'], 'sunrise', 'forest', 'market2', 'water', 'leaves',
    ['#3f7d5c', '#6b4a2f', '#a03d2d', '#f2e3c6', '#2e8ca8', '#1d6378', '#e8873a', '#c0396b'], ['MARKET', 'MARKTE'],
    ['boat lantern', 'paper kite', 'stall door', 'cat on the boat', 'potted orchid', 'canal arrow', 'fruit stall', 'fruit baskets', 'striped awning', 'river statue', 'dock lamp', 'paddle wheel'], '#c0396b', '#e8c98f'),
  theme('Bamboo Panda Grove', '09:40', ['#3a7d5c', '#a8d8b8', '#f0f7d8'], 'sun', 'forest', 'grove', 'grass', 'leaves',
    ['#2c5c44', '#4d6b3a', '#5c7d3a', '#eef0d8', '#5c9a52', '#3f7d3a', '#e8e3d8', '#2e2e2e'], ['PANDA', 'PANDA?'],
    ['bamboo lantern', 'leaf kite', 'hut door', 'panda cub on the rock', 'potted bamboo', 'grove arrow', 'tea stall', 'bamboo baskets', 'woven screen', 'panda statue', 'grove lamp', 'water wheel'], '#2e7d5c', '#eef0d8'),
  theme('Clocktower City', '17:50', ['#4a4a7a', '#c65d6b', '#f7c873'], 'sunset', 'skyline', 'clockcity', 'stone', 'leaves',
    ['#3a3a5c', '#5c3a3a', '#7a3b2e', '#e8c9a8', '#6b6258', '#4d463f', '#e8c33a', '#3a8ca8'], ['CLOCKS', 'CLOKCS'],
    ['street lantern', 'clock kite', 'shop door', 'pigeon on the tower', 'potted topiary', 'square arrow', 'clock shop', 'gear crates', 'cafe awning', 'mayor statue', 'street lamp', 'clock wheel'], '#7a3b2e', '#e8c33a'),
  theme('Kite Festival', '14:20', ['#3a9ad8', '#a8e0f7', '#fff8e0'], 'sun', 'hills', 'festival', 'grass', 'petals',
    ['#5c9a52', '#6b4a2f', '#c0392b', '#f7ead2', '#7ab648', '#55803a', '#ff4d6b', '#2e9ab8'], ['KITES', 'KITES!'],
    ['festival lantern', 'dragon kite', 'stall door', 'sparrow on the pole', 'potted flowers', 'field arrow', 'kite stall', 'kite crates', 'striped canopy', 'flyer statue', 'field lamp', 'reel wheel'], '#ff4d6b', '#f7ead2'),
];

// Small deterministic jitter so the twelve slots do not sit on identical pixels in
// every diorama, while staying clear of each other and of the natural decoys.
function jitter(seed, salt) {
  let h = (seed * 2654435761 + salt * 40503) >>> 0;
  h ^= h >> 13; h = (h * 1274126177) >>> 0; h ^= h >> 16;
  return ((h % 1000) / 1000 - 0.5) * 0.036;
}

function laterTime(time) {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + 10;
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export const SCENES = THEMES.map((t, i) => ({
  id: `diorama-${String(i + 1).padStart(2, '0')}`,
  index: i,
  name: t.name,
  time: t.time,
  laterTime: laterTime(t.time),
  theme: t,
  differences: SLOTS.map((s, j) => ({
    id: `d${i + 1}-${s.type.toLowerCase()}`,
    type: s.type,
    x: +(s.x + jitter(i + 1, j * 2 + 1)).toFixed(4),
    y: +(s.y + jitter(i + 1, j * 2 + 2)).toFixed(4),
    r: s.r,
    prop: t.props[j],
    label: LABEL[s.type](t.props[j]),
  })),
  naturalChanges: NATURALS.map((n) => ({
    id: `d${i + 1}-natural-${n.kind}`,
    kind: n.kind, x: n.x, y: n.y, r: n.r, label: n.label,
  })),
}));

export const TOTALS = {
  scenes: SCENES.length,
  differences: SCENES.reduce((a, s) => a + s.differences.length, 0),
  naturalChanges: SCENES.reduce((a, s) => a + s.naturalChanges.length, 0),
};
