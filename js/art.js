// 모든 그림은 fillRect만으로 그리는 픽셀 아트입니다. (tools/og.mjs에서도 재사용)
export const T = 16;
export const hash = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
export const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

// ── 캐릭터 ──────────────────────────────
const TOP = [
  '....OOOOOOOO....', '...OHHHHHHHHO...', '..OHHhhHHHHHHO..', '..OHhHHHHHHHHO..', '.OHHHHHHHHHHHHO.'];
const FRONT = [...TOP,
  '.OHHSHHSSHHSHHO.', '.OHSSSSSSSSSSHO.', '.OHSSESSSSESSHO.', '.OSSSESSSSESSSO.', '..OSbSSSSSSbSO..',
  '...OSSSSSSSSO...', '....OOssssOO....', '...OCCCCCCCCO...', '..OCCCCCCCCCCO..', '..OCcCCCCCCcCO..',
  '..OSOCCCCCCOSO..', '...OOccccccOO...'];
const BACK = [...TOP,
  '.OHHHHHHHHHHHHO.', '.OHHHHHHHHHHHHO.', '.OHHHHHHHHHHHHO.', '.OHHHHHHHHHHHHO.', '..OHHHHHHHHHHO..',
  '...OSHHHHHHSO...', '....OOssssOO....', '...OCCCCCCCCO...', '..OCCCCCCCCCCO..', '..OCcCCCCCCcCO..',
  '..OSOCCCCCCOSO..', '...OOccccccOO...'];
const SIDE = [
  '....OOOOOOO.....', '...OHHHHHHHO....', '..OHHhhHHHHHO...', '..OHhHHHHHHHO...', '..OHHHHHHHHHHO..',
  '..OSSHHHHHHHHO..', '..OSSSSHHHHHHO..', '..OSESSSHHHHHO..', '..OSESSSSHHHO...', '..OSSbSSSHHO....',
  '...OSSSSSOO.....', '....OOssO.......', '....OCCCCCO.....', '...OCCCCCCO.....', '...OCCcCCCO.....',
  '...OCSScCCO.....', '....OccccO......'];
const LEG = {
  stand: ['....OPPPPPPO....', '....OPPOOPPO....', '....OBBOOBBO....', '....OOO..OOO....'],
  a: ['....OPPPPPPO....', '....OBBOOPPO....', '....OOO.OBBO....', '........OOOO....'],
  b: ['....OPPPPPPO....', '....OPPOOBBO....', '....OBBO.OOO....', '....OOOO........'],
  side: ['....OPPPPO......', '....OPPPPO......', '....OBBBBO......', '....OOOOOO......'],
  stride: ['....OPPPPO......', '...OPPOOPPO.....', '...OBBO.OBBO....', '...OOO...OOO....'],
};
export const PAL = {
  O: '#251f33', H: '#33283a', h: '#5b4a60', S: '#ffd9b8', s: '#e9b18f', E: '#251f33', b: '#f7a48f',
  C: '#2f6fc4', c: '#214f92', P: '#3b4260', p: '#2b3048', B: '#f4f1ea',
};
export const OUTFITS = {
  pajama: { C: '#c9d6ee', c: '#9fb2d6', P: '#c9d6ee', B: '#ffd9b8' },
  hoodie: { C: '#2f6fc4', c: '#214f92', P: '#3b4260', B: '#f4f1ea' },
  padding: { C: '#2f3340', c: '#1f222c', P: '#55607e', B: '#e4573d' },
  coat: { C: '#b9793f', c: '#8d5729', P: '#2f3340', B: '#5a3a24' },
};
// dir: down|up|left|right, frame 0..3, mood: normal|happy|tired|venom
export function drawHero(c, x, y, { dir = 'down', frame = 0, pal = {}, mood = 'normal', long = false } = {}) {
  const P = { ...PAL, ...pal };
  const side = dir === 'left' || dir === 'right';
  const step = frame % 2 === 1;
  const body = side ? SIDE : dir === 'up' ? BACK : FRONT;
  const legs = side ? (step ? LEG.stride : LEG.side) : !step ? LEG.stand : frame === 1 ? LEG.a : LEG.b;
  const dy = step ? 1 : 0;
  const dot = (i, j, col) => R(c, x + (dir === 'right' ? 15 - i : i), y + j, 1, 1, col);
  legs.forEach((r, j) => { for (let i = 0; i < 16; i++) if (r[i] !== '.') dot(i, 17 + j, P[r[i]]); });
  body.forEach((r, j) => { for (let i = 0; i < 16; i++) if (r[i] !== '.') dot(i, j + dy, P[r[i]]); });
  if (long && !side) for (let j = 8; j < 14; j++) { dot(1, j + dy, P.O); dot(2, j + dy, P.H); dot(3, j + dy, P.H); dot(12, j + dy, P.H); dot(13, j + dy, P.H); dot(14, j + dy, P.O); }
  if (dir === 'up') return;
  const eyes = side ? [3] : [5, 10];
  if (mood === 'venom') {
    eyes.forEach((e) => { dot(e, 7 + dy, '#d9243c'); dot(e, 8 + dy, '#7c0f2a'); });
    if (side) { dot(3, 6 + dy, P.O); dot(4, 5 + dy, P.O); }
    else { [[3, 5], [4, 6], [5, 6], [12, 5], [11, 6], [10, 6]].forEach(([a, b]) => dot(a, b + dy, P.O)); [6, 7, 8, 9].forEach((a) => dot(a, 10 + dy, '#7c0f2a')); dot(12, 2 + dy, '#d9243c'); dot(13, 3 + dy, '#d9243c'); }
  } else if (mood === 'happy' && !side) {
    eyes.forEach((e) => { dot(e, 8 + dy, P.S); dot(e - 1, 8 + dy, P.O); dot(e + 1, 8 + dy, P.O); });
    [7, 8].forEach((a) => dot(a, 10 + dy, '#c8433f'));
  } else if (mood === 'tired' && !side) {
    eyes.forEach((e) => { dot(e, 7 + dy, P.S); dot(e - 1, 8 + dy, P.O); dot(e + 1, 8 + dy, P.O); });
    dot(12, 5 + dy, '#74b9ef'); dot(12, 6 + dy, '#74b9ef');
  }
}
export function drawCat(c, x, y) {
  const o = '#251f33', f = '#e79a4b', w = '#fff3e2';
  R(c, x + 2, y + 3, 11, 8, o); R(c, x + 3, y + 4, 9, 6, f); R(c, x + 1, y, 3, 4, o); R(c, x + 6, y, 3, 4, o);
  R(c, x + 2, y + 1, 1, 2, f); R(c, x + 7, y + 1, 1, 2, f); R(c, x + 1, y + 3, 8, 6, o); R(c, x + 2, y + 3, 6, 5, f);
  R(c, x + 3, y + 5, 1, 1, o); R(c, x + 6, y + 5, 1, 1, o); R(c, x + 4, y + 6, 2, 2, w); R(c, x + 13, y + 1, 2, 7, o); R(c, x + 4, y + 10, 2, 2, w); R(c, x + 9, y + 10, 2, 2, w);
}

// ── 캠퍼스 맵 (실제 에리카캠퍼스의 상대 위치를 줄여서 옮김) ───────────
export const MAP = { w: 34, h: 42 };
export const VROADS = [7, 16, 25], HROADS = [6, 14, 23, 31, 39];
export const LAKE = { x: 12.5, y: 18.6, rx: 3.1, ry: 2.2 };
export const BUILDINGS = [
  { id: 'media', name: '언론정보관', x: 9, y: 2, w: 6, h: 4, wall: '#c77f5c', dark: '#a4603f' },
  { id: 'biz', name: '경상관', x: 18, y: 1, w: 7, h: 5, wall: '#d9c3a0', dark: '#b79c74' },
  { id: 'main', name: '본관', x: 0, y: 9, w: 7, h: 5, wall: '#e3dccd', dark: '#bcb19b', cols: true },
  { id: 'global', name: '글로벌문화통상관', x: 9, y: 9, w: 7, h: 5, wall: '#c9764f', dark: '#a4562f' },
  { id: 'sci1', name: '제1과학기술관', x: 18, y: 9, w: 7, h: 5, wall: '#cfd3da', dark: '#a2a9b5' },
  { id: 'shuttle', name: '셔틀콕', x: 28, y: 10, w: 5, h: 4, wall: '#4f93c9', dark: '#33699a', glass: true },
  { id: 'design', name: '디자인문화관', x: 0, y: 18, w: 7, h: 5, wall: '#d98a63', dark: '#b1653f' },
  { id: 'cafeteria', name: '학생복지관', x: 18, y: 18, w: 7, h: 5, wall: '#e0b36c', dark: '#b98a42' },
  { id: 'eng1', name: '제1공학관', x: 27, y: 18, w: 7, h: 5, wall: '#c4896b', dark: '#9d6446' },
  { id: 'sports', name: '예체능대학', x: 0, y: 26, w: 7, h: 5, wall: '#b9c4b0', dark: '#8e9c83' },
  { id: 'library', name: '학술정보관', x: 9, y: 25, w: 7, h: 6, wall: '#d6dce6', dark: '#a4aec0', glass: true },
  { id: 'eng4', name: '제4공학관', x: 18, y: 26, w: 7, h: 5, wall: '#c98d6e', dark: '#a36849' },
  { id: 'foodcourt', name: '창업보육센터', x: 27, y: 26, w: 7, h: 5, wall: '#8fb4a8', dark: '#648a7e' },
  { id: 'injae', name: '인재관', x: 9, y: 34, w: 7, h: 5, wall: '#cfa58a', dark: '#a87c60', dorm: true },
  { id: 'dorm', name: '창의인재원', x: 18, y: 33, w: 7, h: 6, wall: '#dd9270', dark: '#b46a48', dorm: true },
  { id: 'happy', name: '행복관', x: 27, y: 34, w: 7, h: 5, wall: '#e2c79f', dark: '#b89a6d', dorm: true },
];
const road = (x, y) => x >= 0 && y >= 0 && x < MAP.w && y < MAP.h && (VROADS.some((v) => (x === v || x === v + 1) && y < 41) || HROADS.some((h) => y === h || y === h + 1));
const inLake = (x, y, pad = 0) => ((x - LAKE.x) / (LAKE.rx + pad)) ** 2 + ((y - LAKE.y) / (LAKE.ry + pad)) ** 2 < 1;
const inField = (x, y) => x < 7 && y >= 33 && y < 39;
const built = (x, y) => BUILDINGS.some((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
export const TREES = [];
for (let y = 0; y < MAP.h; y++) for (let x = 0; x < MAP.w; x++) {
  const lakeSide = x >= 9 && x <= 15 && y >= 16 && y <= 22;
  if (road(x, y) || built(x, y) || inField(x, y) || (y < 2 && (x === 24 || x === 27))) continue;
  if (lakeSide ? (y === 16 && x !== 12) || (y < 20 && (x === 9 || x === 15) && hash(x, y) < 0.5) : hash(x + 3, y) < 0.5) TREES.push({ x, y, k: hash(y, x) < 0.75 ? 0 : 1 });
}
export const TRIPOD = { x: 14, y: 22 };
const treeAt = new Set(TREES.map((t) => t.x + ',' + t.y));
export function campusSolid(x, y) {
  if (x < 0 || y < 0 || x >= MAP.w || y >= MAP.h) return true;
  return built(x, y) || treeAt.has(x + ',' + y) || inLake(x + 0.5, y + 0.5, 0.15) || (x === TRIPOD.x && y === TRIPOD.y);
}

export function drawCampus(c) {
  for (let y = 0; y < MAP.h; y++) for (let x = 0; x < MAP.w; x++) {
    const X = x * T, Y = y * T;
    if (road(x, y)) {
      R(c, X, Y, T, T, '#9aa3b5');
      for (let i = 0; i < 3; i++) R(c, X + Math.floor(hash(x * 9 + i, y) * 15), Y + Math.floor(hash(x, y * 9 + i) * 15), 2, 1, i ? '#8b94a8' : '#b3bbca');
      if (!road(x - 1, y)) { R(c, X, Y, 2, T, '#f8fbff'); R(c, X + 2, Y, 1, T, '#7f889c'); }
      if (!road(x + 1, y)) { R(c, X + 14, Y, 2, T, '#f8fbff'); R(c, X + 13, Y, 1, T, '#7f889c'); }
      if (!road(x, y - 1)) { R(c, X, Y, T, 2, '#dfe8f4'); R(c, X, Y + 2, T, 1, '#7f889c'); }
      if (!road(x, y + 1)) R(c, X, Y + 14, T, 2, '#f8fbff');
      if (x === 25 && y % 2 === 0 && !HROADS.some((h) => y === h || y === h + 1)) R(c, X + 15, Y + 3, 2, 9, '#ffe08a');
    } else {
      R(c, X, Y, T, T, '#e6eef8');
      for (let i = 0; i < 4; i++) R(c, X + Math.floor(hash(x * 7 + i, y) * 14), Y + Math.floor(hash(x, y * 7 + i) * 14), 3, 1, i < 2 ? '#f8fbff' : '#cfdcec');
      if (hash(x, y + 50) < 0.16) { R(c, X + 5, Y + 9, 1, 3, '#7fa07a'); R(c, X + 7, Y + 8, 1, 4, '#94b48c'); R(c, X + 9, Y + 10, 1, 2, '#7fa07a'); }
    }
  }
  // 대운동장
  const oval = (cx, cy, rx, ry, col) => { for (let j = -ry; j < ry; j++) { const w = Math.round(rx * Math.sqrt(1 - ((j + 0.5) / ry) ** 2)); R(c, cx - w, cy + j, w * 2, 1, col); } };
  oval(56, 576, 52, 44, '#c4664d'); oval(56, 576, 47, 39, '#e9a48f'); oval(56, 576, 45, 37, '#c4664d'); oval(56, 576, 36, 29, '#a9cba3');
  R(c, 55, 549, 2, 54, '#f8fbff'); oval(56, 576, 9, 9, '#f8fbff'); oval(56, 576, 7, 7, '#a9cba3');
  // 호수공원
  const lx = LAKE.x * T, ly = LAKE.y * T, rx = LAKE.rx * T, ry = LAKE.ry * T;
  oval(lx, Math.round(ly), rx + 5, Math.round(ry + 4), '#b8a48c'); oval(lx, Math.round(ly), rx + 2, Math.round(ry + 2), '#dff3fb');
  oval(lx, Math.round(ly) + 1, rx - 3, Math.round(ry - 2), '#4b9fd0'); oval(lx, Math.round(ly) + 4, rx - 9, Math.round(ry - 8), '#3a89bd');
  for (let i = 0; i < 12; i++) R(c, Math.round(lx - 30 + hash(i, 2) * 52), Math.round(ly - 20 + hash(2, i) * 42), 6, 1, '#8fd0ec');
  [[186, 288], [204, 296]].forEach(([x, y]) => { R(c, x, y + 3, 8, 4, '#fff'); R(c, x - 2, y, 4, 5, '#fff'); R(c, x - 4, y + 2, 2, 1, '#f0a13a'); R(c, x - 1, y + 1, 1, 1, '#251f33'); R(c, x, y + 7, 9, 1, '#2f78a8'); });
  R(c, 160, 342, 80, 26, '#7b5638'); for (let i = 0; i < 80; i += 8) R(c, 160 + i, 342, 7, 25, i % 16 ? '#a87a52' : '#b5875d');
  BUILDINGS.forEach((b) => drawBuilding(c, b));
  // 정문
  [[24, 0], [27, 0]].forEach(([x]) => { R(c, x * T + 2, 0, 12, 26, '#251f33'); R(c, x * T + 3, 1, 10, 24, '#d6dce6'); R(c, x * T + 3, 1, 10, 4, '#fff'); R(c, x * T + 5, 9, 6, 10, '#2f6fc4'); });
}
function drawBuilding(c, b) {
  const X = b.x * T, Y = b.y * T, W = b.w * T, H = b.h * T, roof = 22, o = '#251f33';
  R(c, X + 3, Y + H, W - 3, 3, '#aebbd0');
  R(c, X + 1, Y, W - 2, H, o); R(c, X + 2, Y + 1, W - 4, H - 1, b.wall);
  R(c, X + 2, Y + 1, W - 4, roof, '#f4f8fd'); R(c, X + 4, Y + 3, W - 8, roof - 5, '#dfe8f4'); R(c, X + 2, Y + roof, W - 4, 2, '#fff');
  for (let i = 4; i < W - 6; i += 7) R(c, X + i, Y + roof + 2, 4, hash(i, b.x) < 0.5 ? 3 : 1, '#fff');
  R(c, X + 2, Y + H - 4, W - 4, 4, b.dark);
  const fy = Y + roof + 8, bottom = Y + H - 19, mid = X + W / 2;
  if (b.glass) {
    R(c, X + 6, fy - 2, W - 12, H - roof - 12, b.dark);
    for (let y = fy; y < Y + H - 10; y += 8) for (let x = X + 8 + ((W - 16) % 9 >> 1); x + 8 <= X + W - 7; x += 9) { R(c, x, y, 8, 7, hash(x, y) < 0.3 ? '#ffe9a8' : '#a9dcf2'); R(c, x, y, 3, 2, '#e4f7ff'); }
  } else {
    const gx = b.dorm ? 11 : 14, ww = b.dorm ? 6 : 9;
    const n = Math.floor((W - 12) / gx), off = (W - n * gx + gx - ww) / 2 | 0;
    for (let y = fy; y <= bottom - (b.dorm ? 0 : 2) || y === fy; y += 13) for (let i = 0; i < n; i++) {
      const x = X + off + i * gx; R(c, x - 1, y - 1, ww + 2, 10, b.dark);
      R(c, x, y, ww, 8, hash(x, y) < 0.35 ? '#ffe08a' : '#6f9cc0'); R(c, x, y, 2, 4, '#cfe8f5'); R(c, x - 1, y + 8, ww + 2, 2, '#fff');
    }
  }
  if (b.cols) for (let i = 0; i < 8; i++) { const x = X + 6 + i * 14; R(c, x, fy - 3, 5, H - roof - 9, '#f8f4ea'); R(c, x + 4, fy - 3, 1, H - roof - 9, b.dark); }
  R(c, mid - 11, Y + H - 20, 22, 20, o); R(c, mid - 10, Y + H - 19, 20, 19, '#f4f1ea'); R(c, mid - 8, Y + H - 15, 7, 15, '#4a7fa8'); R(c, mid + 1, Y + H - 15, 7, 15, '#4a7fa8');
  R(c, mid - 7, Y + H - 14, 2, 8, '#a9dcf2'); R(c, mid + 2, Y + H - 14, 2, 8, '#a9dcf2'); R(c, mid - 13, Y + H - 22, 26, 3, '#fff');
}
export function drawTree(c, x, y, k) { // 24x32, 발밑이 (x+12, y+31)
  const o = '#1f3a3a';
  R(c, x + 10, y + 24, 4, 7, '#5d4030'); R(c, x + 6, y + 30, 13, 1, '#b9c7da');
  if (k) { // 잎 떨어진 나무
    const b = '#6d4c3a'; R(c, x + 11, y + 8, 3, 17, b); [[5, 9, 6], [14, 6, 5], [7, 15, 4], [14, 14, 6]].forEach(([a, d, w]) => { R(c, x + a, y + d, w, 2, b); R(c, x + a, y + d - 1, w, 1, '#fff'); });
    R(c, x + 4, y + 5, 2, 5, b); R(c, x + 18, y + 2, 2, 5, b); R(c, x + 11, y + 3, 2, 6, b); return;
  }
  [[8, 0, 8, 5], [5, 5, 14, 7], [3, 11, 18, 8], [1, 18, 22, 8]].forEach(([a, d, w, h], i) => {
    R(c, x + a, y + d, w, h, o); R(c, x + a + 1, y + d + 1, w - 2, h - 2, i % 2 ? '#3a7a62' : '#44896d');
    R(c, x + a + 1, y + d, w - 2, 2, '#fff'); R(c, x + a + 3, y + d + 2, 4, 1, '#fff'); R(c, x + a + w - 6, y + d + 2, 3, 1, '#dcebf6');
  });
}
export function drawTripod(c, x, y) {
  R(c, x + 7, y - 2, 2, 12, '#251f33'); R(c, x + 3, y + 10, 3, 6, '#251f33'); R(c, x + 10, y + 10, 3, 6, '#251f33'); R(c, x + 5, y + 8, 6, 3, '#251f33');
  R(c, x + 1, y - 15, 14, 14, '#ffc54d'); R(c, x + 2, y - 14, 12, 12, '#fff8dc'); R(c, x + 4, y - 12, 8, 8, '#251f33'); R(c, x + 5, y - 11, 6, 6, '#4b9fd0');
}

// ── 기숙사 방 ───────────────────────────
export const ROOM = { w: 9, h: 11 };
export function roomSolid(x, y) {
  if (x < 0 || x > 8 || y < 2 || y > 9) return true;
  return (x <= 2 && x >= 1 && y >= 2 && y <= 4) || (x >= 4 && x <= 5 && y === 2) || (x >= 7 && y >= 5 && y <= 7);
}
export function drawRoom(c, { made, sleeping, pal }) {
  const o = '#251f33';
  R(c, 0, 0, 144, 176, '#33283a');
  R(c, 2, 2, 140, 32, '#f0dfc0'); R(c, 2, 26, 140, 6, '#c89b6b'); R(c, 2, 32, 140, 2, '#8e6440');
  for (let y = 34; y < 162; y += 8) { R(c, 2, y, 140, 8, '#d9a873'); R(c, 2, y + 7, 140, 1, '#b98451'); for (let i = 0; i < 4; i++) R(c, 2 + Math.floor(hash(i, y) * 136), y, 1, 7, '#b98451'); }
  // 창문
  R(c, 28, 4, 26, 20, o); R(c, 30, 6, 22, 16, '#9ed4ef'); R(c, 30, 17, 22, 5, '#fff'); R(c, 40, 6, 2, 16, '#fff'); R(c, 27, 23, 28, 3, '#fff');
  // 침대
  R(c, 15, 28, 34, 53, o); R(c, 16, 29, 32, 51, '#8e6440'); R(c, 18, 34, 28, 44, '#fff'); R(c, 22, 36, 20, 10, '#dfe8f4');
  if (sleeping) { c.save && c.save(); drawHero(c, 24, 33, { pal, mood: 'tired' }); }
  if (made) { R(c, 17, 50, 30, 29, '#2f6fc4'); R(c, 17, 50, 30, 5, '#e4eefc'); R(c, 20, 60, 24, 2, '#5b93dd'); R(c, 20, 68, 24, 2, '#5b93dd'); }
  else { R(c, 16, 47, 32, 33, '#2f6fc4'); R(c, 16, 47, 32, 4, '#e4eefc'); [[19, 56, 9], [28, 60, 14], [21, 66, 12], [33, 71, 11], [24, 74, 6]].forEach(([x, y, w]) => { R(c, x, y, w, 2, '#214f92'); R(c, x + 2, y - 2, w - 3, 1, '#78a8e8'); }); if (!sleeping) { R(c, 40, 74, 14, 10, '#2f6fc4'); R(c, 42, 80, 12, 2, '#214f92'); } }
  // 옷장
  R(c, 62, 8, 36, 40, o); R(c, 63, 9, 34, 37, '#b9793f'); R(c, 65, 12, 14, 31, '#d1935a'); R(c, 81, 12, 14, 31, '#d1935a'); R(c, 76, 26, 2, 5, '#ffe08a'); R(c, 82, 26, 2, 5, '#ffe08a');
  // 욕실 문
  R(c, 109, 5, 24, 29, o); R(c, 111, 7, 20, 27, '#7fc3cf'); R(c, 114, 10, 14, 9, '#dff3fb'); R(c, 126, 22, 2, 3, '#fff'); R(c, 109, 34, 24, 8, '#dff3fb'); R(c, 109, 41, 24, 1, '#7fc3cf');
  // 러그
  R(c, 42, 88, 52, 36, '#e4573d'); R(c, 44, 90, 48, 32, '#f6e3c4'); R(c, 48, 94, 40, 24, '#e4573d'); R(c, 52, 98, 32, 16, '#f0a13a');
  // 책상
  R(c, 112, 78, 30, 50, o); R(c, 113, 79, 28, 48, '#c89b6b'); R(c, 113, 79, 28, 40, '#e0b685'); R(c, 118, 84, 17, 12, o); R(c, 119, 85, 15, 10, '#4b9fd0'); R(c, 118, 97, 17, 7, '#cfd3da'); R(c, 120, 107, 8, 8, '#e4573d'); R(c, 130, 108, 6, 6, '#fff');
  // 현관
  R(c, 60, 160, 24, 16, '#8e6440'); R(c, 60, 150, 24, 11, '#6f8f6a'); R(c, 62, 152, 20, 7, '#8fb088');
  R(c, 0, 162, 60, 14, '#33283a'); R(c, 84, 162, 60, 14, '#33283a');
}

// ── 아이콘 (16x16) ───────────────────────
const bowl = (c, soup, bits) => { R(c, 2, 6, 12, 2, '#251f33'); R(c, 1, 7, 14, 4, '#251f33'); R(c, 3, 11, 10, 3, '#251f33'); R(c, 2, 8, 12, 3, '#f4f1ea'); R(c, 4, 11, 8, 2, '#d6dce6'); R(c, 3, 5, 10, 3, soup); bits.forEach(([x, y, w, h, k]) => R(c, x, y, w, h, k)); };
export const ICONS = {
  rice: (c) => bowl(c, '#fff', [[5, 3, 6, 2, '#fff'], [6, 4, 1, 1, '#d6dce6']]),
  bowl: (c) => bowl(c, '#c8433f', [[4, 4, 4, 2, '#a4331f'], [9, 4, 3, 2, '#e4573d'], [7, 3, 2, 2, '#5fae5b']]),
  soup: (c) => bowl(c, '#f3e6cf', [[5, 5, 3, 1, '#5fae5b'], [9, 6, 3, 1, '#b07a55'], [5, 1, 1, 3, '#b9c7da'], [9, 0, 1, 3, '#b9c7da']]),
  mala: (c) => bowl(c, '#d9341f', [[4, 4, 3, 2, '#5fae5b'], [8, 4, 3, 2, '#fff'], [11, 5, 1, 2, '#ffc54d']]),
  noodle: (c) => bowl(c, '#ffeec2', [[5, 3, 6, 2, '#ffe08a'], [6, 5, 1, 2, '#e0b36c'], [9, 5, 1, 2, '#e0b36c'], [7, 2, 2, 1, '#5fae5b']]),
  cutlet: (c) => { R(c, 1, 5, 14, 9, '#251f33'); R(c, 2, 6, 12, 7, '#f4f1ea'); R(c, 3, 7, 8, 5, '#b9793f'); R(c, 5, 7, 1, 5, '#ffe08a'); R(c, 8, 7, 1, 5, '#ffe08a'); R(c, 11, 7, 2, 4, '#5fae5b'); },
  kimbap: (c) => { [[6, 2, 4], [5, 4, 6], [4, 6, 8], [3, 8, 10], [2, 10, 12], [2, 12, 12]].forEach(([x, y, w]) => { R(c, x - 1, y, w + 2, 2, '#251f33'); R(c, x, y, w, 2, '#fff'); }); R(c, 5, 9, 6, 5, '#234a3a'); },
  coffee: (c) => { R(c, 9, 0, 1, 4, '#e4573d'); R(c, 3, 3, 10, 2, '#251f33'); R(c, 4, 5, 8, 10, '#251f33'); R(c, 5, 5, 6, 9, '#6d4030'); R(c, 6, 6, 2, 2, '#cfe8f5'); R(c, 9, 8, 2, 2, '#cfe8f5'); },
  cake: (c) => { R(c, 7, 0, 2, 2, '#ffc54d'); R(c, 7, 2, 2, 4, '#4b9fd0'); R(c, 1, 6, 14, 9, '#251f33'); R(c, 2, 7, 12, 3, '#fff'); R(c, 2, 10, 12, 4, '#f5c98f'); R(c, 2, 11, 12, 1, '#e4573d'); R(c, 3, 6, 2, 2, '#e4573d'); R(c, 11, 6, 2, 2, '#e4573d'); },
  gift: (c, col = '#e4573d') => { R(c, 1, 5, 14, 10, '#251f33'); R(c, 2, 6, 12, 8, col); R(c, 7, 5, 2, 10, '#ffe08a'); R(c, 2, 8, 12, 1, '#251f33'); R(c, 3, 2, 4, 4, '#251f33'); R(c, 9, 2, 4, 4, '#251f33'); R(c, 4, 3, 3, 2, '#ffe08a'); R(c, 9, 3, 3, 2, '#ffe08a'); },
  bag: (c) => { R(c, 5, 1, 6, 4, '#251f33'); R(c, 6, 2, 4, 3, '#e4573d'); R(c, 2, 4, 12, 11, '#251f33'); R(c, 3, 5, 10, 9, '#e4573d'); R(c, 4, 9, 8, 4, '#b13a26'); R(c, 7, 9, 2, 2, '#ffe08a'); },
  phone: (c) => { R(c, 3, 0, 10, 16, '#251f33'); R(c, 4, 2, 8, 11, '#7fd0f2'); R(c, 5, 4, 5, 2, '#fff'); R(c, 6, 7, 5, 2, '#ffe08a'); R(c, 7, 14, 2, 1, '#fff'); },
  map: (c) => { R(c, 1, 2, 14, 12, '#251f33'); R(c, 2, 3, 4, 10, '#a9cba3'); R(c, 6, 3, 4, 10, '#f4f1ea'); R(c, 10, 3, 4, 10, '#a9cba3'); R(c, 3, 8, 9, 1, '#e4573d'); R(c, 11, 5, 2, 3, '#e4573d'); },
  sound: (c) => { R(c, 1, 5, 4, 6, '#251f33'); R(c, 5, 3, 3, 10, '#251f33'); R(c, 10, 5, 1, 6, '#251f33'); R(c, 12, 3, 1, 10, '#251f33'); },
  mute: (c) => { R(c, 1, 5, 4, 6, '#251f33'); R(c, 5, 3, 3, 10, '#251f33'); for (let i = 0; i < 5; i++) { R(c, 10 + i, 5 + i, 1, 2, '#d9243c'); R(c, 14 - i, 5 + i, 1, 2, '#d9243c'); } },
  book: (c) => { R(c, 2, 1, 12, 14, '#251f33'); R(c, 3, 2, 10, 10, '#2f6fc4'); R(c, 4, 12, 9, 2, '#fff'); R(c, 6, 4, 6, 3, '#ffe08a'); },
  camera: (c) => { R(c, 1, 4, 14, 10, '#251f33'); R(c, 5, 2, 5, 3, '#251f33'); R(c, 2, 5, 12, 8, '#e4573d'); R(c, 5, 6, 6, 6, '#251f33'); R(c, 6, 7, 4, 4, '#7fd0f2'); R(c, 12, 6, 1, 1, '#fff'); },
  spoon: (c) => { R(c, 4, 1, 4, 6, '#251f33'); R(c, 5, 2, 2, 4, '#fff'); R(c, 5, 7, 2, 8, '#251f33'); R(c, 10, 1, 1, 14, '#251f33'); R(c, 12, 1, 1, 14, '#251f33'); },
  bed: (c) => { R(c, 1, 3, 2, 11, '#251f33'); R(c, 1, 9, 14, 3, '#251f33'); R(c, 13, 9, 2, 5, '#251f33'); R(c, 3, 6, 4, 3, '#fff'); R(c, 7, 6, 7, 3, '#2f6fc4'); },
};
