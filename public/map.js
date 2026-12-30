// The arenas, and moving around in them.
export const CELL = 60;
// Every terrain: the top half is drawn here, the bottom half is the same thing rotated.
// # wall, H health, I slippery ice, L burning lava, S slow quicksand, P portal to its twin on the far side, B speed moss.
// Keep the corners, the middle of each edge, the centre block and the objective spots (SPOTS in modes.js) as they are: every mode uses them.
export const MAPS = {
  meadow: { name: 'Old Meadow', short: 'Meadow', tip: 'Quiet ruins. Nothing here but the fight.', rows: [    '..............................',
    '..............................',
    '....###..............##.......',
    '....#..........#......#.......',
    '....#....H.....#......#..##...',
    '...............#..............',
    '..........###.......###.......',
    '..##..........................',
    '...#.....#........#......##...',
    '...#.....#....##..#.......#...',
  ] },
  ice: { name: 'Frozen Lake', short: 'Ice', tip: 'The ice is slippery. Turn early.', rows: [
    '..............................',
    '..............................',
    '...##.................##......',
    '...#....#.........H...#.......',
    '........##............#..##...',
    '..............................',
    '..#....IIIIIIIIIIIIIIII...#...',
    '..#...IIIIIIIIIIIIIIIIII......',
    '.....IIII##IIIIIIIII#IIII.....',
    '.....IIIIIIIII##IIIIIIIII.....',
  ] },
  volcano: { name: 'Ember Volcano', short: 'Volcano', tip: 'Lava burns. Knock people into it.', rows: [
    '..............................',
    '..............................',
    '......##..............###.....',
    '.......#..........#.....#.....',
    '..LL..............#....H......',
    '..LLL.....##............LL....',
    '...LL...................LL....',
    '.........LL.......##.....L....',
    '...#.....LLL......#...........',
    '...##....LL...##....LL........',
  ] },
  desert: { name: 'Sunken Desert', short: 'Desert', tip: 'Quicksand slows you down. Dash across it.', rows: [
    '..............................',
    '..............................',
    '....#....#..........#....#....',
    '..............................',
    '....#..SSS#......H..#....#....',
    '......SSSS....................',
    '..##...SS...........SSS..#....',
    '...........#......#.SSSS......',
    '...#................SS...#....',
    '...#....#.....##.....#........',
  ] },
  grave: { name: 'Haunted Graveyard', short: 'Graveyard', tip: 'Portals send you to the far side.', rows: [
    '..............................',
    '..............................',
    '..P.....#..#..........#..#....',
    '..............................',
    '.....###........H..#..#..#....',
    '..............................',
    '...#..#..#..........####...P..',
    '..............................',
    '...#.....#.........#.....#....',
    '..........#...##.........#....',
  ] },
  grove: { name: 'Mushroom Grove', short: 'Grove', tip: 'Glowing trails make you run faster.', rows: [
    '..............................',
    '..............................',
    '.....##..........##......#....',
    '.....#...BBBB.....#......#....',
    '..B.....BB..BB..H.....##......',
    '..BB...BB....BB...............',
    '...BB.BB..#...BBB......#......',
    '....BBB...##....BBB....#......',
    '..#...BB..........BBB.........',
    '..##...BBB....##....BBB.......',
  ] },
};
// Places in story mode, a set for each quest and the town. `look` is painted in world.js, seen from the side, so only a strip across the middle can be walked on.
// They are left out of every list of terrains. The left and right ends must stay open: quests run from one to the other.
const hidden = (o, more) => { for (const [k, value] of Object.entries(more)) Object.defineProperty(o, k, { value, enumerable: false }); return Object.values(more); };
const strip = (name, look, ...rows) => ({ name, look, side: true, rows: [...Array(6).fill('#'.repeat(30)), ...rows] });
const OPEN = '.'.repeat(30);
const PLACES = hidden(MAPS, {
  town: strip('Rabble Town', 'town', OPEN, OPEN, OPEN, OPEN),
  road: strip('The Old Road', 'lane', '......#...............H.......', OPEN, '.............#................', OPEN),
  hedge: strip('Hedgerow Hill', 'lane', '..........#...........#.......', '......H.......................', OPEN, '...............#..............'),
  cross: strip('The Crossroads', 'lane', '.......#..........H...........', OPEN, '....................#.........', OPEN),
  farm: strip('Wren’s Farm', 'field', '........##..............H.....', OPEN, '................#.............', OPEN),
  barn: strip('The Muddy Yard', 'field', '.....#......SSS.......#.......', '............SSSS..........H...', '......SS......................', OPEN),
  wheat: strip('The Long Field', 'field', '......#.....#.....#...........', '.....................H........', OPEN, '.........#....................'),
  quarry: strip('The Red Quarry', 'gulch', '.........#...........##.......', '..............H...............', OPEN, '......#.......................'),
  camp: strip('Goblin Camp', 'gulch', '.......#............#.........', OPEN, '.............#..........H.....', OPEN),
  pit: strip('The Powder Pit', 'gulch', '..........LLL..........#......', '......#....LL.................', '....................H.........', OPEN),
  woods: strip('Whispering Woods', 'gloom', '......#......#........#.......', '..................H...........', '..........#...................', OPEN),
  glade: strip('The Drum Circle', 'gloom', '.......#..............#.......', '.....H........................', OPEN, OPEN),
  hollow: strip('The Glowing Hollow', 'gloom', '.....BBBBBBBBBBBBBBB..........', '...................BB...H.....', '.........#....................', OPEN),
  yard: strip('The Fort Yard', 'fort', '.......#.....#......#.........', '.........................H....', '...............#..............', OPEN),
  keep: strip('Grubnik’s Throne', 'fort', '.....#..................#.....', '...........H..................', OPEN, OPEN),
  stair: strip('The Long Way Down', 'deep', '........#........#............', '......................H.......', OPEN, '............#.................'),
  bones: strip('The Bone Hall', 'deep', '......#..............#........', '..............LLL.............', '.........H.....LL.............', OPEN),
  lair: { ...strip('Morrakh’s Hoard', 'deep'), all: true, rows: [...Array(6).fill('#'.repeat(30)), '....H.........................', '............#.................', OPEN, '......#.......................', OPEN, '...............#..............', '..........#...................', '...H..........................', ...Array(6).fill('#'.repeat(30))] }, // pillars to hide behind; she lies at the right
});
export const COLS = 30, ROWS = 20, W = COLS * CELL, H = ROWS * CELL;
for (const m of [...Object.values(MAPS), ...PLACES]) {
  m.grid = m.all ? m.rows : [...m.rows, ...m.rows.map((r) => [...r].reverse().join('')).reverse()]; m.heals = []; m.portals = []; m.fields = new Map();
  m.grid.forEach((row, r) => [...row].forEach((ch, c) => { const q = { x: (c + 0.5) * CELL, y: (r + 0.5) * CELL }; if (ch === 'H') m.heals.push(q); if (ch === 'P') m.portals.push(q); }));
  if (!m.side) m.heals.push({ x: 2.5 * CELL, y: 17 * CELL }, { x: W - 2.5 * CELL, y: 3 * CELL });
}
// One terrain is in use at a time. The server runs many matches, so each one selects its own before every step.
export let MAP = 'meadow', GRID = MAPS.meadow.grid, HEALS = MAPS.meadow.heals, PORTALS = [];
let fields = MAPS.meadow.fields;
export function useMap(id) { if (id === MAP) return; const m = MAPS[id] ?? MAPS.meadow; MAP = id; GRID = m.grid; HEALS = m.heals; PORTALS = m.portals; fields = m.fields; }
export const wall = (c, r) => c < 0 || r < 0 || c >= COLS || r >= ROWS || GRID[r][c] === '#';
export const tileAt = (x, y) => GRID[Math.floor(y / CELL)]?.[Math.floor(x / CELL)] ?? '.';
export const avoid = (x, y) => 'LP'.includes(tileAt(x, y)); // walkers go around these
const at = (x, y) => wall(Math.floor(x / CELL), Math.floor(y / CELL));

// Pushes a circle out of walls. Returns true if it touched one.
export function collide(o, r) {
  let hit = false;
  if (at(o.x, o.y)) { // centre is inside a wall: move to the closest open cell first
    let best = null, bd = Infinity;
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
      if (wall(i, j)) continue;
      const x = Math.max(i * CELL + r, Math.min(o.x, (i + 1) * CELL - r)), y = Math.max(j * CELL + r, Math.min(o.y, (j + 1) * CELL - r)), d = Math.hypot(x - o.x, y - o.y);
      if (d < bd) { bd = d; best = [x, y]; }
    }
    [o.x, o.y] = best; hit = true;
  }
  const cx = Math.floor(o.x / CELL), cy = Math.floor(o.y / CELL);
  for (let j = cy - 1; j <= cy + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) {
    if (!wall(i, j) || i < 0 || j < 0 || i >= COLS || j >= ROWS) continue;
    const nx = Math.max(i * CELL, Math.min(o.x, (i + 1) * CELL)), ny = Math.max(j * CELL, Math.min(o.y, (j + 1) * CELL));
    const dx = o.x - nx, dy = o.y - ny, d = Math.hypot(dx, dy);
    if (d >= r) continue;
    hit = true;
    if (d > 0.001) { o.x = nx + dx / d * r; o.y = ny + dy / d * r; } else o.y = j * CELL - r;
  }
  const x = Math.max(r, Math.min(W - r, o.x)), y = Math.max(r, Math.min(H - r, o.y));
  if (x !== o.x || y !== o.y) hit = true;
  o.x = x; o.y = y;
  return hit;
}
export function clear(a, b) {
  const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 12);
  for (let i = 1; i < n; i++) if (at(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false;
  return true;
}
export const solid = at;
// Where to walk next to get from a to b: straight there if nothing is in the way, otherwise around.
export function walk(a, b) {
  const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 12);
  let c = Math.floor(a.x / CELL), r = Math.floor(a.y / CELL);
  for (let i = 1; i <= n; i++) {
    const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n, u = Math.floor(x / CELL), v = Math.floor(y / CELL);
    if ((i < n && (at(x, y) || avoid(x, y))) || (u !== c && v !== r && (wall(u, r) || wall(c, v)))) return route(a, b); // nobody fits between two walls that touch at a corner
    c = u; r = v;
  }
  return b;
}

// Next point to walk to on the way from a to b (breadth-first over cells).
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
export function route(a, b) {
  const cell = (p) => Math.max(0, Math.min(ROWS - 1, Math.floor(p.y / CELL))) * COLS + Math.max(0, Math.min(COLS - 1, Math.floor(p.x / CELL)));
  const from = cell(a), to = cell(b);
  if (from === to) return b;
  let seen = fields.get(to);
  if (!seen) { // one search per destination cell, then every walker reuses it
    fields.set(to, (seen = new Int16Array(COLS * ROWS).fill(-1))); seen[to] = to;
    for (let q = [to], h = 0; h < q.length; h++) {
      const n = q[h], c = n % COLS, r = (n - c) / COLS; if (n !== to && 'LP'.includes(GRID[r][c])) continue; // step out of lava, never through it
      for (const [i, j] of DIRS) {
        if (wall(c + i, r + j) || (i && j && (wall(c + i, r) || wall(c, r + j)))) continue;
        const k = (r + j) * COLS + c + i;
        if (seen[k] < 0) { seen[k] = n; q.push(k); }
      }
    }
  }
  const p = seen[from];
  return p < 0 ? b : { x: (p % COLS + 0.5) * CELL, y: (Math.floor(p / COLS) + 0.5) * CELL };
}
