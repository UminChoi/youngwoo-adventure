import { drawHero, drawCat, ICONS } from './art.js?v=4';
import { sfx } from './audio.js?v=4';
export const h = (tag, cls = '', html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
export function pix(w, hh, draw, cls = '') { const c = h('canvas', 'pix ' + cls); c.width = w; c.height = hh; draw(c.getContext('2d')); return c; }
export const icon = (n, ...a) => pix(16, 16, (c) => ICONS[n](c, ...a), 'icon');
const rnd = (n) => Math.floor(Math.random() * n), pick = (a) => a[rnd(a.length)];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const flash = (e, c) => { e.classList.remove('good', 'bad'); void e.offsetWidth; e.classList.add(c); };
// fn(dt, t)이 false를 돌려주면 끝. 화면이 가려지면 자동으로 멈춤
function loop(fn) { let last = performance.now(), t = 0; const f = (n) => { const dt = Math.min(0.05, Math.max(0, (n - last) / 1000)); last = n; t += dt; if (fn(dt, t) !== false) requestAnimationFrame(f); }; requestAnimationFrame(f); }
function top(root, total) {
  const bar = h('div', 'mg-top', `<div class="mg-count"></div><div class="mg-time"><i></i></div>`); root.append(bar);
  return { count: (s) => { bar.firstChild.textContent = s; }, time: (left) => { bar.querySelector('i').style.transform = `scaleX(${clamp(left / total)})`; } };
}

/* ── 교내 근로: 제한 시간 없음. 과업을 끝내면 done({ sec, miss }), 포기하면 main.js가 처리 ── */
function task(root, unit, goal) {
  const bar = h('div', 'mg-top', '<div class="mg-count"></div><div class="mg-time"><i></i></div>'), t0 = performance.now(); root.append(bar); let miss = 0;
  return { set: (n) => { bar.firstChild.textContent = `${n} / ${goal}${unit}`; bar.querySelector('i').style.transform = `scaleX(${n / goal})`; }, miss: () => { miss++; }, result: () => ({ sec: Math.round((performance.now() - t0) / 1000), miss }) };
}
const typing = {
  name: '학번 전산 입력', desc: '신청서에 적힌 번호를 키패드로 똑같이 입력하세요. 하나라도 틀리면 그 장은 처음부터! 8장을 모두 처리하면 끝납니다.',
  run(root, done) {
    const GOAL = 8, ui = task(root, '장', GOAL), form = h('div', 'form'), pad = h('div', 'pad'); root.append(form, pad); let n = 0, code = '', typed = '';
    const what = ['강의실 대여 신청서', '노트북 대여 신청서', '우산 대여 신청서', '사물함 배정 신청서', '프린터 고장 신고서', '분실물 수령 확인서', '세미나실 예약서', '빔프로젝터 점검표'];
    const show = () => { form.innerHTML = `<small>${what[n % 8]}</small><b>${code}</b><div>${[...code].map((_, i) => `<i>${typed[i] || ''}</i>`).join('')}</div>`; };
    const next = () => { typed = ''; code = Array.from({ length: 8 }, () => rnd(10)).join(''); ui.set(n); show(); };
    const press = (k) => { if (n >= GOAL || !root.isConnected) return; if (code[typed.length] !== k) { ui.miss(); typed = ''; show(); sfx.bad(); flash(form, 'bad'); return; } typed += k; sfx.tap(); show(); if (typed !== code) return; n++; sfx.ok(); if (n < GOAL) return next(); ui.set(n); done(ui.result()); };
    '123456789'.split('').concat('', '0', '').forEach((k) => { const b = h(k ? 'button' : 'span', 'key', k); if (k) b.onpointerdown = () => press(k); pad.append(b); });
    const kd = (e) => { if (!root.isConnected) return removeEventListener('keydown', kd); if (/^\d$/.test(e.key)) press(e.key); }; addEventListener('keydown', kd); next();
  },
};
const lights = {
  name: '빈 강의실 소등', desc: '강의실을 누르면 그 방과 상하좌우 방의 불이 함께 켜지고 꺼집니다. 모든 불을 끄세요. 3개 층을 끝내면 퇴근!',
  run(root, done) {
    const GOAL = 3, ui = task(root, '개 층', GOAL), g = h('div', 'rooms'), foot = h('div', 'mg-foot'), hint = h('button', 'btn', '힌트'); foot.append(hint); root.append(g, foot);
    let n = 0, on = [], sol = [], taps = 0, lock = false; const cells = [];
    // sol[i]: 눌러야 하는 방. 누를 때마다 뒤집히므로 힌트는 항상 정답
    const flip = (i) => { const x = i % 3, y = Math.floor(i / 3); sol[i] ^= 1; [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const X = x + a, Y = y + b; if (X >= 0 && X < 3 && Y >= 0 && Y < 3) on[Y * 3 + X] ^= 1; }); };
    const draw = () => cells.forEach((c, i) => { c.classList.toggle('on', !!on[i]); c.classList.remove('hint'); c.setAttribute('aria-label', `${c.textContent}호 ${on[i] ? '켜짐' : '꺼짐'}`); });
    const next = () => { on = Array(9).fill(0); sol = Array(9).fill(0); shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4 + n).forEach(flip); cells.forEach((c, i) => { c.innerHTML = `<b>${n + 2}0${i + 1}</b>`; }); taps = 0; hint.disabled = true; hint.textContent = '힌트 (12번 누르면 열림)'; ui.set(n); draw(); lock = false; };
    for (let i = 0; i < 9; i++) { const b = h('button', 'classroom'); b.onpointerdown = () => { if (lock) return; if (!sol[i]) ui.miss(); flip(i); draw(); sfx.tap(); if (++taps >= 12) { hint.disabled = false; hint.textContent = '힌트 보기'; } if (on.some(Boolean)) return; lock = true; n++; ui.set(n); sfx.ok(); setTimeout(() => { if (!root.isConnected) return; n >= GOAL ? done(ui.result()) : next(); }, 600); }; cells.push(b); g.append(b); }
    hint.onclick = () => { if (lock) return; const i = sol.indexOf(1); if (i >= 0) { draw(); cells[i].classList.add('hint'); } }; next();
  },
};
const cable = {
  name: '빔프로젝터 배선', desc: '선 조각을 누르면 90도씩 돌아갑니다. 왼쪽 컴퓨터부터 오른쪽 프로젝터까지 신호를 이으세요. 강의실 3곳을 고치면 끝!',
  run(root, done) {
    const GOAL = 3, N = 5, ui = task(root, '곳', GOAL), g = h('div', 'wires'); root.append(g); const D = [[0, -1], [1, 0], [0, 1], [-1, 0]]; let n = 0, tiles = [], r0 = 0, r1 = 0, lock = false;
    const ends = (t) => (t.bend ? [t.r % 4, (t.r + 1) % 4] : [t.r % 4, (t.r + 2) % 4]);
    const trace = () => { const lit = new Set(); let x = 0, y = r0, from = 3; for (;;) { const i = y * N + x; if (x < 0 || y < 0 || x >= N || y >= N || lit.has(i)) return { lit }; const e = ends(tiles[i]); if (!e.includes(from)) return { lit }; lit.add(i); const out = e[0] === from ? e[1] : e[0]; if (x === N - 1 && y === r1 && out === 1) return { lit, ok: true }; x += D[out][0]; y += D[out][1]; from = (out + 2) % 4; } };
    // 왼쪽에서 오른쪽까지 겹치지 않는 길을 만들고, 그 모양대로 조각을 놓음
    const route = (min) => { for (;;) { r0 = rnd(N); r1 = rnd(N); const p = [[0, r0]], seen = new Set([r0 * N]); for (;;) { const [x, y] = p.at(-1); if (x === N - 1 && y === r1 && p.length >= min) return p; const o = D.map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !seen.has(b * N + a)); if (!o.length || p.length > 19) break; const q = pick(o); seen.add(q[1] * N + q[0]); p.push(q); } } };
    const draw = () => { const { lit, ok } = trace(); tiles.forEach((t, i) => { const c = t.cv.getContext('2d'), w = lit.has(i) ? '#ffd166' : '#8492b8'; c.clearRect(0, 0, 16, 16); c.fillStyle = '#0b1024'; if (t.bend) { c.fillRect(5, 0, 6, 11); c.fillRect(5, 5, 11, 6); c.fillStyle = w; c.fillRect(6, 0, 4, 10); c.fillRect(6, 6, 10, 4); } else { c.fillRect(5, 0, 6, 16); c.fillStyle = w; c.fillRect(6, 0, 4, 16); } t.cv.style.transform = `rotate(${t.r * 90}deg)`; }); return ok; };
    const next = () => {
      const p = route(9 + n * 3); tiles = Array.from({ length: N * N }, () => ({ bend: Math.random() < 0.6 }));
      p.forEach(([x, y], k) => { const a = k ? p[k - 1] : [-1, y], b = p[k + 1] || [N, y]; tiles[y * N + x].bend = !(a[0] === b[0] || a[1] === b[1]); });
      g.replaceChildren(); for (let y = 0; y < N; y++) { const L = h('div', 'port'), Rr = h('div', 'port'); if (y === r0) L.append(icon('pc')); if (y === r1) Rr.append(icon('proj')); g.append(L); for (let x = 0; x < N; x++) { const t = tiles[y * N + x], b = h('button', 'wire'); t.cv = pix(16, 16, () => {}); b.append(t.cv); b.setAttribute('aria-label', `선 조각 ${y + 1}행 ${x + 1}열`); b.onpointerdown = () => { if (lock) return; t.r++; sfx.tap(); if (!draw()) return; lock = true; n++; ui.set(n); sfx.ok(); flash(g, 'good'); setTimeout(() => { if (!root.isConnected) return; n >= GOAL ? done(ui.result()) : next(); }, 800); }; g.append(b); } g.append(Rr); }
      do tiles.forEach((t) => { t.r = rnd(4); }); while (trace().lit.size > 2); ui.set(n); draw(); lock = false;
    };
    next();
  },
};

/* ── 릴스 찍기 ── */
const dance = {
  name: '댄스 챌린지', desc: '내려오는 화살표가 아래 선에 닿는 순간, 같은 방향 버튼을 누르세요.',
  run(root, done) {
    const BEAT = 60 / 126, BEATS = 46, FALL = 1.2, LEN = BEATS * BEAT + 1.2, ui = top(root, LEN), stage = h('div', 'dance'), judge = h('div', 'judge'), lanes = h('div', 'lanes'), keys = h('div', 'dkeys');
    const cv = pix(24, 24, () => {}, 'dancer'); stage.append(cv, judge); root.append(stage, lanes, keys);
    const A = ['←', '↓', '↑', '→'], notes = []; let last = -1, over = false, now = 0, score = 0, combo = 0, beat = -1, pose = 0;
    const L = A.map((a, i) => { const l = h('div', 'lane'); lanes.append(l); const b = h('button', 'dkey', a); b.onpointerdown = () => press(i); keys.append(b); return l; });
    for (let b = 4; b < BEATS; b += 0.5) { const on = b % 1 === 0; if (Math.random() > (on ? 0.9 : 0.34)) continue; let l; do l = rnd(4); while (l === last); last = l; const el = h('div', 'note n' + l, A[l]); el.style.visibility = 'hidden'; L[l].append(el); notes.push({ l, t: b * BEAT, el }); }
    const total = notes.length;
    const say = (s, c) => { judge.textContent = s + (combo > 4 ? ` ${combo}콤보` : ''); flash(judge, c); };
    const end = (n, v) => { n.d = 1; n.el.remove(); score += v; };
    function press(i) { if (over) return; pose = i + 1; const n = notes.find((x) => !x.d && x.l === i && Math.abs(x.t - now) < 0.2); if (!n) return; const d = Math.abs(n.t - now); flash(keys.children[i], d < 0.12 ? 'good' : 'bad'); if (d < 0.06) { combo++; end(n, 1); say('완벽!', 'good'); sfx.tap(); } else if (d < 0.12) { combo++; end(n, 0.65); say('좋아', 'good'); sfx.tap(); } else { combo = 0; end(n, 0.15); say('삐끗', 'bad'); } }
    const kd = (e) => { const i = ['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight'].indexOf(e.key); if (i >= 0 && !e.repeat) { e.preventDefault(); press(i); } }; addEventListener('keydown', kd);
    loop((dt, t) => {
      now = t; ui.time(LEN - t); ui.count(`${Math.round(score / total * 100)}점`); const H = lanes.clientHeight - 48;
      const hb = Math.floor(t / BEAT * 2); if (hb !== beat) { beat = hb; hb % 2 ? sfx.hat() : sfx.kick(); const c = cv.getContext('2d'); c.clearRect(0, 0, 24, 24); drawHero(c, 4 + [0, -3, 0, 0, 3][pose], pose === 3 ? 0 : 2 + (hb % 2), { dir: ['down', 'left', 'down', 'down', 'right'][pose], frame: hb % 4, mood: 'happy', pal: root._pal }); if (hb % 2) pose = 0; }
      notes.forEach((n) => { if (n.d) return; const p = 1 - (n.t - t) / FALL; if (p < 0) return; n.el.style.visibility = ''; n.el.style.transform = `translateY(${p * H}px)`; if (t - n.t > 0.2) { combo = 0; end(n, 0); say('놓침', 'bad'); } });
      if (t >= LEN) { over = true; removeEventListener('keydown', kd); done(clamp(score / total)); return false; }
    });
  },
};
const focus = {
  name: '카메라 감독', desc: '화면을 드래그해서 촬영 프레임을 움직이세요. 뛰어다니는 영우가 프레임 안에 있어야 녹화됩니다.',
  run(root, done) {
    const LIM = 20, ui = top(root, LIM), a = h('div', 'arena'), f = h('div', 'frame', '<b>REC</b>'), s = pix(16, 22, () => {}, 'actor'), cat = pix(16, 13, (c) => drawCat(c, 0, 0), 'actor cat'); a.append(cat, s, f); root.append(a);
    let W = a.clientWidth, H = a.clientHeight, on = 0, sx = W / 2, sy = H / 2, tx = sx, ty = sy, wait = 0, fx = sx, fy = sy, drag = null, fr = 0;
    a.onpointerdown = (e) => { drag = [e.clientX, e.clientY]; try { a.setPointerCapture(e.pointerId); } catch { /* 무시 */ } };
    a.onpointermove = (e) => { if (!drag) return; fx = clamp(fx + (e.clientX - drag[0]) * 1.35, 40, W - 40); fy = clamp(fy + (e.clientY - drag[1]) * 1.35, 40, H - 40); drag = [e.clientX, e.clientY]; };
    a.onpointerup = a.onpointercancel = () => { drag = null; };
    loop((dt, t) => {
      W = a.clientWidth; H = a.clientHeight; if ((wait -= dt) <= 0) { wait = 0.65 + Math.random() * 0.8; tx = 34 + Math.random() * (W - 68); ty = 44 + Math.random() * (H - 88); }
      const dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1, v = Math.min(d, (150 + t * 7) * dt); sx += dx / d * v; sy += dy / d * v;
      if (Math.floor(t * 8) !== fr) { fr = Math.floor(t * 8); const c = s.getContext('2d'); c.clearRect(0, 0, 16, 22); drawHero(c, 0, 0, { dir: Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down', frame: d > 4 ? fr % 4 : 0, mood: 'happy', pal: root._pal }); }
      const inn = Math.abs(sx - fx) < 39 && Math.abs(sy - fy) < 42; if (inn) on += dt; f.classList.toggle('on', inn);
      s.style.transform = `translate(${sx - 24}px,${sy - 33}px)`; f.style.transform = `translate(${fx - 50}px,${fy - 54}px)`; cat.style.transform = `translate(${(t * 40) % (W + 60) - 50}px,${H * 0.7}px)`;
      ui.time(LIM - t); ui.count(`녹화 ${on.toFixed(1)}초`); if (t >= LIM) { a.onpointermove = null; done(clamp((on / LIM - 0.25) / 0.72)); return false; }
    });
  },
};
const cut = {
  name: '컷 편집', desc: '재생바가 노란 구간의 한가운데를 지날 때 CUT! 8번 자를 때마다 더 빨라집니다.',
  run(root, done) {
    const N = 8, bar = h('div', 'mg-top', '<div class="mg-count"></div>'), prev = h('div', 'preview'), tl = h('div', 'tline', '<u></u><i></i>'), judge = h('div', 'judge'), b = h('button', 'cutbtn', 'CUT'); root.append(bar, prev, judge, tl, b);
    const cv = pix(40, 26, () => {}, 'dancer'); prev.append(cv); const [zone, head] = tl.children; let n = 0, score = 0, p = 0, dir = 1, z = 0, w = 0, sp = 0, hold = 0, pass = 0;
    const next = () => { w = 0.21 - n * 0.012; z = 0.12 + Math.random() * (0.76 - w); sp = 0.75 + n * 0.13; p = 0; dir = 1; pass = 0; zone.style.left = z * 100 + '%'; zone.style.width = w * 100 + '%'; bar.firstChild.textContent = `${n + 1} / ${N}컷`; };
    const chop = () => { if (hold > 0 || n >= N) return; const d = Math.abs(p - (z + w / 2)) / (w / 2); const v = d < 1 ? (d < 0.3 ? 1 : 1 - d * 0.55) : 0; score += v; judge.textContent = v === 1 ? '칼편집!' : v ? '좋아요' : 'NG…'; flash(judge, v ? 'good' : 'bad'); v ? sfx.cut() : sfx.bad(); hold = 0.55; };
    b.onpointerdown = chop; const kd = (e) => { if (e.key === ' ' && !e.repeat) { e.preventDefault(); chop(); } }; addEventListener('keydown', kd); next(); let fr = -1;
    loop((dt, t) => {
      if (hold > 0) { if ((hold -= dt) <= 0) { if (++n >= N) { removeEventListener('keydown', kd); done(clamp(score / N)); return false; } next(); } }
      else { p += dir * sp * dt; if (p > 1 || p < 0) { p = clamp(p); dir *= -1; if (++pass >= 5) chop(); } }
      head.style.left = p * 100 + '%';
      if (Math.floor(t * 6) !== fr) { fr = Math.floor(t * 6); const c = cv.getContext('2d'); c.fillStyle = ['#9ed4ef', '#ffc54d', '#a9cba3', '#f7a48f'][n % 4]; c.fillRect(0, 0, 40, 26); drawHero(c, 12 + Math.round(Math.sin(t * 4) * 6), 4, { frame: hold > 0 ? 0 : fr % 4, dir: n % 3 === 1 ? 'left' : 'down', mood: 'happy', pal: root._pal }); }
    });
  },
};
export const MINI = { campus: [typing, lights, cable], reels: [dance, focus, cut] };
export { shuffle, pick, rnd };
