import { drawHero, drawCat, ICONS } from './art.js?v=3';
import { sfx } from './audio.js?v=3';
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

/* ── 교내 근로 ── */
const books = {
  name: '반납 도서 정리', desc: '책 등에 적힌 청구기호의 첫 숫자를 보고 알맞은 서가를 누르세요. 20초 안에 12권!',
  run(root, done) {
    const LIM = 20, GOAL = 12, ui = top(root, LIM);
    const kinds = [[0, '총류', '#6b7280', ['컴퓨터가 싫어지는 책', '검색만 잘해도 A+', '백과사전 요약의 요약']], [3, '사회과학', '#2f7fc1', ['월세의 이해', '조별과제 갈등론', '용돈의 경제학']], [6, '예술', '#e4573d', ['릴스 연출 입문', '셀카 각도의 미학', '춤은 장비빨']], [8, '문학', '#2f9e6b', ['기숙사에 눈이 내리면', '과제는 내일의 나에게', '새벽 두 시의 라면']]];
    const card = h('div', 'book'), shelves = h('div', 'shelves'); root.append(card, shelves); let n = 0, cur, miss = 0, over = false;
    const next = () => { const k = pick(kinds); cur = k[0]; card.style.setProperty('--c', pick(kinds)[2]); card.innerHTML = `<b>${pick(k[3])}</b><span>${cur}${rnd(9) + 1}${rnd(10)}.${rnd(9) + 1}</span>`; ui.count(`${n} / ${GOAL}권`); };
    kinds.forEach((k) => { const b = h('button', 'shelf', `<b>${k[0]}00</b><span>${k[1]}</span>`); b.style.setProperty('--c', k[2]); b.onpointerdown = () => { if (over) return; if (k[0] === cur) { n++; sfx.ok(); flash(b, 'good'); next(); } else { miss++; sfx.bad(); flash(b, 'bad'); } }; shelves.append(b); });
    next(); loop((dt, t) => { const left = LIM - t - miss; ui.time(left); if (n >= GOAL || left <= 0) { over = true; done(clamp(n / GOAL)); return false; } });
  },
};
const seats = {
  name: '사석화 단속', desc: '사람 없이 가방만 놓인 자리를 눌러 치우세요. 공부 중인 학생을 누르면 감점!',
  run(root, done) {
    const LIM = 20, ui = top(root, LIM), grid = h('div', 'seats'); root.append(grid); let hit = 0, bags = 0, wrong = 0, next = 0.2, over = false; const cells = [];
    const count = () => ui.count(`정리 ${hit}개${wrong ? ` · 실수 ${wrong}` : ''}`); count();
    for (let i = 0; i < 12; i++) { const el = h('button', 'seat'); el.setAttribute('aria-label', `좌석 ${i + 1}`); const c = { el, s: 0, ttl: 0 }; cells.push(c); grid.append(el);
      el.onpointerdown = () => { if (over || !c.s) return; if (c.s === 2) { hit++; sfx.ok(); flash(el, 'good'); } else { wrong++; sfx.bad(); flash(el, 'bad'); } c.s = 0; el.replaceChildren(); count(); }; }
    loop((dt, t) => {
      ui.time(LIM - t); if (t >= LIM) { over = true; done(clamp(hit / Math.max(1, bags - 1) - wrong * 0.06)); return false; }
      cells.forEach((c) => { if (c.s && (c.ttl -= dt) <= 0) { c.s = 0; c.el.replaceChildren(); } });
      if ((next -= dt) <= 0) { next = 0.72 - 0.32 * (t / LIM); const c = pick(cells.filter((x) => !x.s)); if (c) { const bag = Math.random() < 0.6; c.s = bag ? 2 : 1; c.ttl = bag ? 1.9 - 0.6 * (t / LIM) : 2.1; if (bag) bags++;
        c.el.replaceChildren(bag ? icon('bag') : pix(16, 15, (x) => drawHero(x, 0, 0, { pal: { H: pick(['#33283a', '#7a4a2b', '#b9793f']), C: pick(['#e4573d', '#2f9e6b', '#8a6fb0']) }, long: rnd(2) }), 'icon')); } }
    });
  },
};
const typing = {
  name: '학번 전산 입력', desc: '신청서에 적힌 번호를 키패드로 똑같이 입력하세요. 30초 안에 6장!',
  run(root, done) {
    const LIM = 30, GOAL = 6, ui = top(root, LIM), form = h('div', 'form'), pad = h('div', 'pad'); root.append(form, pad); let n = 0, code = '', typed = '', over = false;
    const what = ['도서 대출 신청서', '열람실 연장 신청서', '우산 대여 신청서', '사물함 배정 신청서', '프린터 고장 신고서', '분실물 수령 확인서'];
    const show = () => { form.innerHTML = `<small>${what[n % 6]}</small><b>${code}</b><div>${[...code].map((_, i) => `<i>${typed[i] || ''}</i>`).join('')}</div>`; };
    const next = () => { typed = ''; code = Array.from({ length: 6 }, () => rnd(10)).join(''); ui.count(`${n} / ${GOAL}장`); show(); };
    const press = (k) => { if (over) return; if (k === '←') typed = typed.slice(0, -1); else if (typed.length < 6) { if (code[typed.length] === k) { typed += k; sfx.tap(); } else { sfx.bad(); flash(form, 'bad'); return; } } show(); if (typed === code) { n++; sfx.ok(); if (n < GOAL) next(); else ui.count(`${n} / ${GOAL}장`); } };
    '123456789'.split('').concat('', '0', '').forEach((k) => { const b = h(k ? 'button' : 'span', 'key', k); if (k) b.onpointerdown = () => press(k); pad.append(b); });
    const kd = (e) => { if (/^\d$/.test(e.key)) press(e.key); }; addEventListener('keydown', kd);
    next(); loop((dt, t) => { ui.time(LIM - t); if (n >= GOAL || t >= LIM) { over = true; removeEventListener('keydown', kd); done(n / GOAL); return false; } });
  },
};

/* ── 릴스 찍기 ── */
const dance = {
  name: '댄스 챌린지', desc: '내려오는 화살표가 아래 선에 닿는 순간, 같은 방향 버튼을 누르세요.',
  run(root, done) {
    const BEAT = 60 / 112, BEATS = 38, FALL = 1.45, LEN = BEATS * BEAT + 1.2, ui = top(root, LEN), stage = h('div', 'dance'), judge = h('div', 'judge'), lanes = h('div', 'lanes'), keys = h('div', 'dkeys');
    const cv = pix(24, 24, () => {}, 'dancer'); stage.append(cv, judge); root.append(stage, lanes, keys);
    const A = ['←', '↓', '↑', '→'], notes = []; let last = -1, over = false, now = 0, score = 0, combo = 0, beat = -1, pose = 0;
    const L = A.map((a, i) => { const l = h('div', 'lane'); lanes.append(l); const b = h('button', 'dkey', a); b.onpointerdown = () => press(i); keys.append(b); return l; });
    for (let b = 4; b < BEATS; b += 0.5) { const on = b % 1 === 0; if (Math.random() > (on ? 0.88 : 0.2)) continue; let l; do l = rnd(4); while (l === last); last = l; const el = h('div', 'note n' + l, A[l]); el.style.visibility = 'hidden'; L[l].append(el); notes.push({ l, t: b * BEAT, el }); }
    const total = notes.length;
    const say = (s, c) => { judge.textContent = s + (combo > 4 ? ` ${combo}콤보` : ''); flash(judge, c); };
    const end = (n, v) => { n.d = 1; n.el.remove(); score += v; };
    function press(i) { if (over) return; pose = i + 1; const n = notes.find((x) => !x.d && x.l === i && Math.abs(x.t - now) < 0.22); if (!n) return; const d = Math.abs(n.t - now); flash(keys.children[i], d < 0.14 ? 'good' : 'bad'); if (d < 0.075) { combo++; end(n, 1); say('완벽!', 'good'); sfx.tap(); } else if (d < 0.14) { combo++; end(n, 0.65); say('좋아', 'good'); sfx.tap(); } else { combo = 0; end(n, 0.15); say('삐끗', 'bad'); } }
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
      const dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1, v = Math.min(d, (125 + t * 7) * dt); sx += dx / d * v; sy += dy / d * v;
      if (Math.floor(t * 8) !== fr) { fr = Math.floor(t * 8); const c = s.getContext('2d'); c.clearRect(0, 0, 16, 22); drawHero(c, 0, 0, { dir: Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down', frame: d > 4 ? fr % 4 : 0, mood: 'happy', pal: root._pal }); }
      const inn = Math.abs(sx - fx) < 48 && Math.abs(sy - fy) < 50; if (inn) on += dt; f.classList.toggle('on', inn);
      s.style.transform = `translate(${sx - 24}px,${sy - 33}px)`; f.style.transform = `translate(${fx - 60}px,${fy - 65}px)`; cat.style.transform = `translate(${(t * 40) % (W + 60) - 50}px,${H * 0.7}px)`;
      ui.time(LIM - t); ui.count(`녹화 ${on.toFixed(1)}초`); if (t >= LIM) { a.onpointermove = null; done(clamp((on / LIM - 0.2) / 0.72)); return false; }
    });
  },
};
const cut = {
  name: '컷 편집', desc: '재생바가 노란 구간의 한가운데를 지날 때 CUT! 8번 자를 때마다 더 빨라집니다.',
  run(root, done) {
    const N = 8, bar = h('div', 'mg-top', '<div class="mg-count"></div>'), prev = h('div', 'preview'), tl = h('div', 'tline', '<u></u><i></i>'), judge = h('div', 'judge'), b = h('button', 'cutbtn', 'CUT'); root.append(bar, prev, judge, tl, b);
    const cv = pix(40, 26, () => {}, 'dancer'); prev.append(cv); const [zone, head] = tl.children; let n = 0, score = 0, p = 0, dir = 1, z = 0, w = 0, sp = 0, hold = 0, pass = 0;
    const next = () => { w = 0.24 - n * 0.016; z = 0.12 + Math.random() * (0.76 - w); sp = 0.62 + n * 0.12; p = 0; dir = 1; pass = 0; zone.style.left = z * 100 + '%'; zone.style.width = w * 100 + '%'; bar.firstChild.textContent = `${n + 1} / ${N}컷`; };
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
export const MINI = { campus: [books, seats, typing], reels: [dance, focus, cut] };
export { shuffle, pick, rnd };
