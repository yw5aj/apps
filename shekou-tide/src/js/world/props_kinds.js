// Physical and rendering facts for every prop. No three.js here.
// foot = radius kept free round it, box = [halfWidth x, height, halfLength z] of the rigid body, mass kg, bs = speed (m/s) needed to break it,
// see = draw distance (m), near = distance of the detailed model when a simpler one exists, act = behaviour when hit, solid = never breaks.
const p = (foot, box, mass, bs, see, act, o = {}) => ({ foot, box, mass, bs, see, act, ...o });
const tree = (foot, r, H) => ({ foot, circle: r, solid: true, h: H, tree: true, act: 'none', see: 0, mass: 0, box: [r, H, r] });
const soft = (foot, see) => ({ foot, soft: true, plant: true, see, act: 'none', box: [foot, 0.8, foot], mass: 0 });
export const KINDS = {
  banyan: tree(0.95, 0.8, 10), camphor: tree(0.6, 0.24, 8.4), flame: tree(0.65, 0.27, 7.6), royal: tree(0.6, 0.3, 13.6), coconut: tree(0.55, 0.22, 10.4),
  strap: soft(0.5, 75), broad: soft(0.5, 75), blooms: soft(0.45, 65), bougain: soft(0.7, 95), treepit: { foot: 0, soft: true, see: 60, act: 'none', box: [0.7, 0.03, 0.7], mass: 0 },
  hedge: p(0.5, [1, 0.8, 0.38], 26, 2.5, 115, 'leaves', { plant: true }), bougainhedge: p(0.5, [1, 0.8, 0.38], 26, 2.5, 115, 'petals', { plant: true }),
  lamp: p(0.35, [0.1, 8.8, 0.1], 420, 8, 340, 'bend', { circle: 0.13, shadow: true }), promlamp: p(0.35, [0.08, 4.2, 0.08], 130, 5, 200, 'bend', { circle: 0.1, shadow: true }),
  signal: p(0.5, [0.12, 6.4, 0.12], 520, 9, 260, 'bend', { circle: 0.15, shadow: true }), pedsignal: p(0.35, [0.09, 3, 0.09], 120, 5, 130, 'bend', { circle: 0.1 }),
  gantry: p(0.5, [0.2, 7, 0.2], 0, 99, 320, 'none', { circle: 0.24, shadow: true, solid: true, h: 7 }), namepost: p(0.35, [0.62, 2.7, 0.06], 34, 3, 170, 'fly', { circle: 0.09 }),
  busstop: p(1, [3, 2.7, 0.7], 0, 99, 220, 'none', { shadow: true, solid: true, h: 2.7, parts: [[-2.9, 0.55, 0.1, 0.1], [2.9, 0.55, 0.1, 0.1], [0, 0.6, 2.7, 0.08]] }),
  adbox: p(0.65, [0.66, 2.35, 0.11], 95, 4, 170, 'glass', { shadow: true }), totem: p(0.8, [0.55, 5.2, 0.2], 480, 9, 320, 'bend', { shadow: true }),
  bike: p(0.7, [0.24, 1, 0.82], 17, 1.6, 90, 'domino', { near: 11, hi: 4.5, shadow: true }), whalee: p(0.7, [0.24, 1, 0.82], 34, 1.8, 90, 'domino', { near: 11, hi: 4.5, shadow: true }), ebike: p(0.7, [0.3, 1.1, 0.8], 58, 2, 90, 'domino', { near: 26, shadow: true }),
  locker: p(1.2, [1.35, 2.1, 0.28], 310, 7, 95, 'topple', { shadow: true, spill: 'parcel' }), bench: p(0.75, [0.8, 0.85, 0.3], 52, 3, 85, 'fly', { shadow: true }), bin: p(0.45, [0.48, 1.05, 0.22], 30, 2.2, 88, 'fly', { spill: 'litter', shadow: true }),
  ebox: p(0.6, [0.55, 1.3, 0.26], 130, 5, 92, 'topple', { spark: true, shadow: true }), hydrant: p(0.35, [0.17, 0.82, 0.17], 70, 3, 85, 'hydrant'), ball: p(0.28, [0.24, 0.5, 0.24], 85, 4, 80, 'fly', { round: 0.25 }), bollard: p(0.2, [0.08, 0.85, 0.08], 30, 3, 70, 'fly'),
  cone: p(0.28, [0.19, 0.7, 0.19], 3, 0.8, 85, 'fly', { hop: 1.5 }), barrier: p(0.8, [0.75, 0.95, 0.24], 42, 2.4, 95, 'fly', { splash: true, shadow: true }), hoarding: p(0.5, [1.5, 2.4, 0.06], 58, 4, 260, 'topple', { shadow: true }), rail: p(0.25, [0.05, 1.05, 1.5], 24, 2, 95, 'fly', { shadow: true }),
  newsbox: p(1.1, [1.1, 2.35, 0.75], 260, 6, 100, 'topple', { spill: 'paper', glass: true, shadow: true }), vending: p(0.7, [0.55, 1.85, 0.4], 230, 6, 95, 'glass', { spill: 'can', shadow: true }), planter: p(0.7, [0.45, 0.95, 0.85], 160, 5, 88, 'topple', { spill: 'leaf', shadow: true }), boxes: p(0.6, [0.5, 0.9, 0.45], 12, 1.2, 80, 'burst', { spill: 'parcel' }), pipes: p(0.9, [0.6, 0.5, 1.6], 190, 5, 88, 'topple'),
  parasol: p(0.4, [1.35, 2.5, 1.35], 11, 1.5, 150, 'wheel', { circle: 0.2, sail: true, shadow: true }), table: p(0.5, [0.42, 0.74, 0.42], 11, 1.2, 80, 'fly'), stool: p(0.25, [0.17, 0.45, 0.17], 2, 0.6, 75, 'fly', { hop: 1.3 }),
  wokstand: p(1.4, [1.2, 2.2, 0.6], 170, 4, 140, 'stall', { spill: 'bowl', spark: true, shadow: true }), fruitstall: p(1.35, [1.25, 2.3, 0.75], 110, 3, 140, 'stall', { spill: 'fruit', n: 26, shadow: true }), ricecart: p(1.2, [1, 2.2, 0.5], 105, 3, 130, 'stall', { spill: 'bowl', steam: true, shadow: true }), flowerstand: p(1.1, [1, 1.7, 0.55], 55, 2.5, 110, 'stall', { spill: 'petal', shadow: true }), dessertcart: p(1.2, [1, 2.2, 0.5], 105, 3, 130, 'stall', { spill: 'bowl', shadow: true }), sodacrates: p(0.7, [0.55, 1.1, 0.4], 46, 2, 80, 'burst', { spill: 'bottle' }), crate: p(0.35, [0.3, 0.34, 0.22], 14, 1.2, 70, 'burst', { spill: 'fruit', n: 7 }),
  balloons: p(0.5, [0.35, 2.6, 0.35], 9, 1.2, 160, 'balloons', { circle: 0.3 }), lanternpole: p(0.4, [0.09, 4.4, 0.09], 90, 5, 170, 'bend', { circle: 0.1, shadow: true }),
  booth: p(0.8, [0.75, 2.6, 0.7], 0, 99, 170, 'none', { shadow: true, solid: true, h: 2.6 }), gatebox: p(0.25, [0.17, 1.05, 0.17], 90, 5, 110, 'topple', { spark: true }), gatearm: p(0, [0.05, 0.12, 1.75], 8, 1.6, 150, 'snap', { arm: true }),
  ramp: { foot: 2.6, box: [2.2, 2, 4.5], solid: true, see: 260, act: 'none', mass: 0, h: 2, shadow: true, custom: true }, photospot: { foot: 1, box: [0.4, 1.3, 0.4], see: 130, act: 'none', soft: true, mass: 0 },
  // loose bits, only ever spawned by breaking something
  balloon: { ...p(0, [0.17, 0.4, 0.17], 0.1, 0, 140, 'none', { bit: true, buoy: 1.12, round: 0.17 }) },
  fruit: p(0, [0.05, 0.1, 0.05], 0.3, 0, 60, 'none', { round: 0.055, bit: true }), can: p(0, [0.034, 0.12, 0.034], 0.3, 0, 50, 'none', { bit: true }), bottle: p(0, [0.035, 0.24, 0.035], 0.4, 0, 50, 'none', { bit: true }), bowl: p(0, [0.08, 0.07, 0.08], 0.2, 0, 50, 'none', { bit: true }), parcel: p(0, [0.17, 0.2, 0.13], 1.5, 0, 60, 'none', { bit: true }), roofbit: p(0, [1.2, 0.08, 0.8], 14, 0, 90, 'none', { bit: true, sail: true }),
};
