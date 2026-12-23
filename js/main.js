import { CONFIG as C } from './config.js?v=4';
import * as A from './art.js?v=4';
import { MINI, h, pix, icon, pick, shuffle } from './minigames.js?v=4';
import * as au from './audio.js?v=4';
const { sfx } = au, T = A.T, $ = (s) => document.querySelector(s), ui = $('#ui'), app = $('#app');
const won = (n) => Math.round(n).toLocaleString('ko-KR') + '원';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const KEY = 'youngwoo-adventure-v2';

/* ── 상태 ── */
const fresh = () => ({ step: 0, scene: 'room', x: 62, y: 80, dir: 'down', hp: C.startHp, stress: C.startStress, money: C.startMoney, day: 1, jobs: 0, best: 0, batt: 100, outfit: 'pajama', last: {}, won: false, gift: null, note: '', mate: false, tutHp: false, tutVenom: false });
if (new URLSearchParams(location.search).has('reset')) { localStorage.removeItem(KEY); history.replaceState(null, '', location.pathname); } // 테스트용: 주소 끝에 ?reset
let S = fresh(), started = false, busy = 0, sleeping = false;
const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && typeof s.money === 'number' ? { ...fresh(), ...s } : null; } catch { return null; } };
const save = () => { if (!started) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* 저장 불가 환경 */ } };
const venom = () => S.stress > C.venomAt;
const mood = () => (venom() ? 'venom' : S.hp <= 0 ? 'tired' : 'normal');
const pal = () => A.OUTFITS[S.outfit];
function change({ hp = 0, stress = 0, money = 0 }) {
  const was = venom();
  S.hp = Math.min(100, Math.max(0, S.hp + hp)); S.stress = Math.min(100, Math.max(0, S.stress + stress)); S.money = Math.max(0, S.money + money);
  if (!was && venom()) sfx.venom();
  hud(); save();
}
function hud() {
  const set = (id, v, bad) => { const e = $(id); e.querySelector('i').style.transform = `scaleX(${v / 100})`; e.querySelector('b').textContent = Math.ceil(v) + '%'; e.classList.toggle('low', bad); };
  set('#hp', S.hp, S.hp <= 20); set('#st', S.stress, venom());
  $('#won').textContent = won(S.money); $('.money small').textContent = '/ ' + won(C.goal); $('.money i').style.transform = `scaleX(${Math.min(1, S.money / C.goal)})`; $('#day').textContent = S.day + '일차';
  $('#fx').classList.toggle('venom', started && venom());
  const on = started && !S.gift; $('#hud').hidden = !on; $('#side').hidden = !on || S.step < 3;
  const g = $('#goal'); g.hidden = !on; app.style.setProperty('--gt', $('#hud').offsetHeight + 16 + 'px');
  $('#side').style.top = `calc(env(safe-area-inset-top,0px) + ${$('#hud').offsetHeight + 16}px)`; g.classList.add('l');
  g.textContent = ['이불을 정리하자', '욕실에서 씻자', '옷장에서 옷을 갈아입자'][S.step] || (S.hp <= 0 ? '배고프다… 밥부터 먹자' : venom() ? '표독한 상태! 쉬거나 먹자' : `선물까지 ${won(Math.max(0, C.goal - S.money))}`);
}

/* ── 대화창 · 패널 ── */
const face = (m, p, long) => pix(16, 16, (c) => A.drawHero(c, 0, 1, { mood: m, pal: p || pal(), long }), 'face' + (m === 'venom' ? ' v' : ''));
async function say(text, { name = C.hero, m = mood(), p, long, cat } = {}) {
  busy++; const list = Array.isArray(text) ? text : [text];
  for (const t of list) await new Promise((res) => {
    const d = h('div', 'talk'), w = h('div', 'win'), b = h('div', '', `<strong>${name}</strong><p></p>`), o = b.lastChild; w.append(cat ? pix(16, 16, (c) => A.drawCat(c, 1, 3), 'face') : face(m, p, long), b); d.append(w); ui.append(d);
    let i = 0; const iv = setInterval(() => { o.textContent = t.slice(0, ++i); if (i % 3 === 0) sfx.talk(); if (i >= t.length) clearInterval(iv); }, 26);
    const go = () => { if (i < t.length) { i = t.length; clearInterval(iv); o.textContent = t; return; } removeEventListener('keydown', k); d.remove(); res(); };
    const k = (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); go(); } }; addEventListener('keydown', k); d.onclick = go;
  });
  busy--;
}
// fill(panel, close)로 내용을 채우는 창. close(값)으로 닫힘
function panel(title, fill) {
  busy++;
  return new Promise((res) => { const s = h('div', 'shade'), p = h('div', 'win panel'); if (title) p.append(h('h2', '', title)); const close = (v) => { s.remove(); busy--; res(v); }; s.append(p); ui.append(s); fill(p, close); });
}
function buttons(p, close, list) { const b = h('div', 'btns'); list.forEach(([t, v, main]) => { const e = h('button', 'btn' + (main ? ' main' : ''), t); e.onclick = () => { sfx.tap(); close(v); }; b.append(e); }); p.append(b); }
const ask = (title, body, list, pre) => panel(title, (p, close) => { if (pre) p.append(pre); if (body) p.append(h('div', '', body)); buttons(p, close, list); });
async function fade(text, mid) { busy++; const f = $('#fade'); f.textContent = text || ''; f.classList.add('on'); await wait(text ? 1300 : 480); await mid?.(); f.classList.remove('on'); await wait(400); busy--; }

/* ── 아침 준비 ── */
function popGame(title, body, cls, n, bg) {
  return panel(title, (p, close) => {
    p.append(h('p', '', body)); const box = h('div', 'popbox'); box.style.background = bg; if (cls === 'bub') box.append(pix(16, 16, (c) => A.drawHero(c, 0, 1, { pal: pal(), mood: 'happy' }))); p.append(box); let left = n;
    for (let i = 0; i < n; i++) { const b = h('button', cls); b.setAttribute('aria-label', cls === 'bub' ? '거품' : '주름'); b.style.left = 6 + (i % 4) * 23 + Math.random() * 4 + '%'; b.style.top = 6 + Math.floor(i / 4) * 32 + Math.random() * 6 + '%'; b.onpointerdown = () => { b.remove(); sfx.tap(); if (--left === 0) { sfx.ok(); setTimeout(close, 350); } }; box.append(b); }
  });
}
const steps = [
  async () => { await popGame('이불 정리', '구겨진 주름을 전부 눌러서 펴세요.', 'wr', 8, '#2f6fc4'); S.step = 1; save(); hud(); await say('반듯하다. 오늘 할 일의 절반은 끝낸 기분이야.', { m: 'happy' }); },
  async () => { await popGame('씻기', '거품을 전부 눌러서 헹궈내세요.', 'bub', 12, '#9ed4ef'); S.step = 2; save(); hud(); await say('으 차가워! …그래도 잠은 확 깼다.', { m: 'happy' }); },
  async () => {
    S.outfit = await panel('오늘은 뭘 입을까?', (p, close) => { const o = h('div', 'outs'); [['hoodie', '파란 후드'], ['padding', '검정 패딩'], ['coat', '갈색 코트']].forEach(([k, n]) => { const b = h('button'); b.append(pix(16, 21, (c) => A.drawHero(c, 0, 0, { pal: A.OUTFITS[k], mood: 'happy' })), n); b.onclick = () => { sfx.ok(); close(k); }; o.append(b); }); p.append(o); });
    S.step = 3; save(); hud(); await say(['좋아, 준비 끝!', `목표는 ${won(C.goal)}. 알바를 해서 모아보자.`, '돈은 융합교육관에서 벌 수 있어.\n교내 근로랑 릴스 찍기, 둘 다 거기서 해.', '배고프면 위쪽 식당가로 가자.', '현관으로 나가볼까?']);
  },
];

/* ── 알바 ── */
async function work(kind) {
  if (S.hp <= 0) return say(['배고파서 손이 떨려…', '밥부터 먹어야 일할 수 있겠어.'], { m: 'tired' });
  if (venom()) return say([pick(['지금 나한테 일을 시키겠다고?', '말 걸지 마. 문다.', '하… 진짜… 하…']), '(영우가 표독해졌다. 자거나, 먹거나, 폰을 보자.)']);
  const j = C.jobs[kind], pay = kind === 'campus' ? `고정 급여 <b>${won(j.pay)}</b>\n시간 제한은 없지만, 끝까지 완수해야 받습니다.` : `성적에 따라 <b>${won(j.min)} ~ ${won(j.max)}</b>`;
  if (!await ask(j.name, `<p>${kind === 'campus' ? '융합교육관 근로장학생 업무입니다.' : '융합교육관 촬영 세트에서 릴스를 한 편 찍습니다.'}\n${pay}</p><div class="fx"><span class="dn">체력 −${j.hp}</span><span class="dn">스트레스 +${j.stress}</span></div>`, [['시작하기', 1, 1], ['다음에', 0]])) return;
  const g = pick(MINI[kind].filter((x) => x.name !== S.last[kind])); S.last[kind] = g.name;
  if (!await ask(g.name, `<p>${g.desc}</p>`, [['준비 완료', 1, 1]])) return;
  busy++; au.stopBgm();
  const root = h('div', 'mg', `<h2>${g.name}</h2>`), body = h('div'); body.style.cssText = 'flex:1;display:flex;flex-direction:column;gap:12px;min-height:0'; body._pal = pal(); root.append(body); ui.append(root);
  const n = h('div', 'count'); root.append(n); for (const k of [3, 2, 1]) { n.textContent = k; sfx.tap(); await wait(600); } n.remove();
  const res = await new Promise((done) => {
    if (kind === 'campus') { const q = h('button', 'quit', '포기'); q.onclick = async () => { if (await ask('일을 포기할까요?', '<p>급여를 받을 수 없어요.\n체력과 스트레스는 그대로예요.</p>', [['계속 일하기', 0, 1], ['포기하기', 1]])) done(null); }; root.append(q); }
    g.run(body, done);
  }); await wait(350); root.remove(); busy--; au.startBgm();
  if (res === null) return say('오늘은 여기까지… 급여는 못 받았다.', { m: 'tired' });
  const score = kind === 'campus' ? 1 : res;
  const earn = kind === 'campus' ? j.pay : Math.round((j.min + (j.max - j.min) * score ** 2) / 1000) * 1000;
  S.jobs++; if (kind === 'reels') S.best = Math.max(S.best, earn); change({ money: earn, hp: -j.hp, stress: j.stress }); sfx.coin();
  const tier = score > 0.85 ? 2 : score > 0.5 ? 1 : 0;
  const cm = kind === 'campus' ? (res.miss === 0 ? '실수가 하나도 없네요. 정규직 전환 생각 있어요?' : pick(['수고했어요. 다음에도 부탁해요.', '덕분에 일찍 퇴근하겠어요.'])) : ['댓글 3개. 그중 2개는 본인.', '알고리즘을 살짝 탔다!', '떡상! 전교생이 알아본다.'][tier];
  const views = Math.round(300 + score ** 3 * 1200000);
  await ask(kind === 'campus' ? '근로 완료!' : '업로드 완료!', `<div class="center"><p>${kind === 'reels' ? `성적 ${Math.round(score * 100)}점 · 조회수 ${views.toLocaleString('ko-KR')}회` : `${res.sec}초 만에 완수 · 실수 ${res.miss}번`}</p><div class="pay">+${won(earn)}</div><p>${cm}</p></div>`, [['확인', 1, 1]], face(score > 0.5 ? 'happy' : 'tired'));
  if (S.money >= C.goal) return ending();
  if (venom()) await say(['…', '하, 다 마음에 안 들어.', '(스트레스가 90%를 넘어 영우가 표독해졌다!)']);
  else if (S.hp <= 0) await say('꼬르륵… 더는 못 해. 밥 먹으러 가자.', { m: 'tired' });
}

/* ── 처음 한 번만 뜨는 튜토리얼 카드 ── */
async function tutorial(kind) {
  drop(); keys.clear(); S[kind] = true; save(); const hp = kind === 'tutHp', full = [...C.foods].sort((a, b) => (hp ? b.hp - a.hp : b.stress - a.stress))[0], cheap = C.foods.find((f) => f.tab);
  const rows = hp ? [['spoon', '식당가에서 밥 먹기', `맵 위쪽 길. ${full.name}가 체력 +${full.hp}로 최고`], ['kimbap', '돈이 없다면', `${cheap.name}은 외상도 돼요`], ['bed', '잠과 폰은 소용없어요', '배고픔은 먹어야만 풀려요']]
    : [['bed', '기숙사에서 자기', '스트레스가 0이 되고 폰도 충전돼요'], ['spoon', '식당가에서 밥 먹기', `조금 줄어요. ${full.name}이 −${full.stress}로 최고`], ['phone', '폰 보기', `한 번에 −${C.phone.stress}, 배터리 ${C.phone.battery}% 사용`]];
  await panel(hp ? '튜토리얼: 체력이 0이 됐어요' : '튜토리얼: 영우가 표독해졌어요', (p, close) => {
    p.append(face(hp ? 'tired' : 'venom'), h('p', '', hp ? '배가 고프면 알바를 할 수 없고 걸음도 느려져요.' : `스트레스가 ${C.venomAt}%를 넘으면 표독한 상태가 돼서 알바를 할 수 없어요.`));
    rows.forEach(([i, t, d]) => { const r = h('div', 'item'); r.append(icon(i), h('span', '', t), h('small', '', d)); p.append(r); }); buttons(p, close, [['알겠어요', 1, 1]]);
  });
}

/* ── 회복 ── */
async function eat(m) {
  const tab = m.tab && S.money < m.price, can = tab || S.money >= m.price, ic = h('div', 'bigico'); ic.append(icon(m.icon));
  if (!await ask(m.name + (m.kind ? ` · ${m.kind}` : ''), `<div class="center"><p>${m.note}</p><div class="pay">${tab ? '외상' : won(m.price)}</div><p>가진 돈 ${won(S.money)}</p></div><div class="fx"><span class="up">체력 +${m.hp}</span><span class="up">스트레스 −${m.stress}</span></div>`, can ? [['먹는다', 1, 1], ['다음에', 0]] : [['돈이 모자라…', 0]], ic)) return;
  sfx.eat(); change({ hp: m.hp, stress: -m.stress, money: -Math.min(m.price, S.money) });
  await say(pick([`${m.kind || m.name}, 역시 맛있다.`, '하… 살 것 같다.', '배가 차니까 마음도 넓어진다.']), { m: venom() ? 'venom' : 'happy' });
}
// 영우의 관심사: 볼 때마다 3개 중 2개는 여기서 나옴
const FAVS = [
  ['heart', '치이카와도 풀 뽑기로 돈을 번다\n나도 알바하러 가야지'], ['heart', '오늘의 우사기 모음\n아무 말 없이 “우라!”만 38번'], ['heart', '치이카와 키링 언박싱\n가방에 벌써 세 개째'], ['heart', '하치와레에게 배우는 긍정력\n“어떻게든 돼라!”'], ['heart', '나와 닮은 치이카와 캐릭터는?\n표독한 날엔 모몽가'],
  ['disc', '일본 밴드 입문 플레이리스트\nBUMP OF CHICKEN부터 RADWIMPS까지'], ['guitar', '내한 공연 예매 성공 후기\n대기번호 4만 번의 기적'], ['guitar', '밴드부 합주 직캠\n기타 솔로에서 댓글창 폭발'], ['disc', '새벽에 듣는 일본 밴드 10곡\n8번 트랙에서 다들 운다고 함'], ['guitar', '뜻도 모르고 따라 부르다가\n일본어가 늘었다는 사람'],
];
const POSTS = [['cake', '오늘의 운세\n생일인 사람은 뭘 해도 됨'], ['camera', '고양이가 셔틀을 기다리는 영상\n좋아요 4.2만'], ['coffee', '아아 vs 뜨아 투표\n영하 9도에도 아아 압승'], ['book', '“시험 끝나면 하려던 일 목록”\n1. 잠'], ['mala', '마라탕 재료 추천\n댓글창에서 전쟁 중'], ['bag', '패딩 속에 간식을 11개 숨기는 법'], ['rice', '제육을 주 7회 먹은 사람의 후기\n“또 먹고 싶다”'], ['gift', '친구 선물 고르는 법\n일단 100만원을 벌게 한다']];
async function phone() {
  if (busy) return; if (S.batt < C.phone.battery) return say('배터리가 없네. 기숙사에서 자면서 충전해야겠다.');
  S.batt -= C.phone.battery; change({ stress: -C.phone.stress }); sfx.msg(); busy++;
  const s = h('div', 'shade'), scr = h('div', 'scr', `<header>배터리 ${S.batt}%</header>`), ph = h('div', 'phone'); ph.append(scr); s.append(ph); ui.append(s);
  const some = (a, n) => shuffle([...a]).slice(0, n), list = shuffle([...some(FAVS, 2), ...some(POSTS, 1)]); let post;
  await new Promise((res) => { let i = 0; const b = h('button', 'btn main', '다음 게시물'); const next = () => { post?.remove(); post = h('div', 'post'); post.append(icon(list[i][0]), h('p', '', list[i][1])); b.before(post); if (++i === 3) b.textContent = `폰 내려놓기 (스트레스 −${C.phone.stress})`; }; scr.append(b); next(); b.onclick = () => { sfx.tap(); i < 3 ? next() : res(); }; });
  s.remove(); busy--; hud();
}
async function sleep() {
  if (!await ask('침대', '<p>한숨 자고 일어날까요?\n스트레스가 0이 되고 폰이 충전됩니다.\n배고픔은 그대로예요.</p>', [['잔다', 1, 1], ['아직', 0]])) return;
  sfx.sleep(); sleeping = true; await wait(500); await fade(`${S.day + 1}일차`, () => { S.day++; S.batt = 100; S.x = 62; S.y = 80; S.dir = 'down'; sleeping = false; change({ stress: -100 }); });
  await say(S.hp <= 20 ? '개운하다! …근데 배고파.' : '개운하다! 오늘도 벌어보자.', { m: 'happy' });
}

async function mateBed() {
  if (S.mate) return say('비어 있는 룸메이트 침대다.');
  await say('룸메이트는 오늘 돌아오지 않을 것 같다', { m: 'happy' });
  if (S.stress <= 0) return say('(지금은 스트레스가 없다. 쌓였을 때 다시 와 보자.)');
  S.mate = true; change({ stress: -C.mateStress }); sfx.ok(); await say('영우의 스트레스가 살짝 감소했다', { m: 'happy' });
}

/* ── 엔딩 ── */
async function ending() {
  S.won = true; save(); busy++; au.stopBgm(); await wait(400);
  await say(['어… 잠깐만.', `통장에 ${won(S.money)}?!`, '(지잉— 메시지가 왔다.)'], { m: 'happy' });
  const s = h('div', 'shade'), scr = h('div', 'scr', `<header>${C.sender}</header>`), ph = h('div', 'phone'); ph.append(scr); s.append(ph); ui.append(s);
  for (const m of C.messages) { await wait(900); const e = h('div', 'msg'); e.textContent = m; scr.append(e); sfx.msg(); e.scrollIntoView({ block: 'end' }); }
  await wait(500); await new Promise((r) => { const b = h('button', 'btn main', '선물 고르러 가기'); b.style.marginTop = 'auto'; b.onclick = r; scr.append(b); b.scrollIntoView(); }); s.remove();
  while (S.gift === null) {
    const i = await panel('선물을 하나 골라주세요', (p, close) => { p.append(h('p', '', '한 번 확정하면 바꿀 수 없어요.')); C.gifts.forEach((x, k) => { const b = h('button', 'item'); b.append(icon(x.icon), h('span', '', x.name), h('small', '', x.desc)); b.onclick = () => { sfx.tap(); close(k); }; p.append(b); }); });
    const x = C.gifts[i]; let note = '';
    if (x.choices) note = await panel('어떤 캐릭터로 할까요?', (p, close) => { const l = h('div', 'chars'); x.choices.forEach((n) => { const b = h('button', 'btn', n); b.onclick = () => { sfx.tap(); close(n); }; l.append(b); }); p.append(l); buttons(p, close, [['다시 고르기', null]]); });
    if (x.input) note = await panel('그럼 뭐 갖고 싶은데?', (p, close) => {
      const t = h('input', 'wish'); t.type = 'text'; t.maxLength = 40; t.placeholder = '갖고 싶은 선물'; t.setAttribute('aria-label', '갖고 싶은 선물'); p.append(t);
      buttons(p, () => close(t.value.trim()), [['이걸로 정하기', 1, 1]]); const ok = p.querySelector('.btn'); ok.disabled = true; t.oninput = () => { ok.disabled = !t.value.trim(); }; buttons(p, close, [['다시 고르기', null]]);
    });
    if (note === null) continue;
    const c = h('div', 'pay wishText center'); c.textContent = giftName(i, note);
    if (await ask('이걸로 할까요?', '', [['이걸로 할래', 1, 1], ['다시 고르기', 0]], c)) { S.gift = i; S.note = note; }
  }
  save(); hud(); busy--; finale();
}
// 직접 입력한 글자가 들어가므로 화면에는 항상 textContent로 넣을 것
const giftName = (i, note) => { const x = C.gifts[i]; return x.input && note ? note : note ? `${x.name} (${note})` : x.name; };
function finale() {
  au.birthday(); const g = C.gifts[S.gift]; for (let i = 0; i < 36; i++) { const c = h('div', 'conf'); c.style.cssText = `left:${Math.random() * 100}%;background:${pick(['#ffd166', '#e4573d', '#7fd0f2', '#8ff0b8', '#fff'])};animation-duration:${2.5 + Math.random() * 3}s;animation-delay:${-Math.random() * 5}s`; ui.append(c); }
  panel(`${C.hero}야, 생일 축하해!`, (p) => {
    const name = giftName(S.gift, S.note), nm = h('div', 'pay wishText'), ic = h('div', 'bigico'); nm.textContent = name; ic.append(icon(g.icon)); p.classList.add('center'); p.append(ic, h('p', '', '고른 선물'), nm, h('p', '', `${S.day}일 동안 알바 ${S.jobs}번으로 ${won(S.money)} 달성${S.best ? `\n릴스 최고 수입 ${won(S.best)}` : ''}`));
    const b = h('div', 'btns'), sh = h('button', 'btn main', `${C.sender}에게 결과 보내기`), text = `김영우의 모험 클리어! 내가 고른 선물은 "${name}" 🎁 (${S.day}일차, ${won(S.money)})`;
    sh.onclick = async () => { au.unlock(); try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); sh.textContent = '복사했어요. 붙여넣어 보내주세요!'; } } catch (e) { if (e.name !== 'AbortError') sh.textContent = '이 화면을 캡처해서 보내주세요!'; } };
    b.append(sh); p.append(b);
  });
}

/* ── 장소 ── */
const door = (id) => { const b = A.BUILDINGS.find((x) => x.id === id); return [(b.x + b.w / 2) * T, (b.y + b.h) * T + 6]; };
const goTo = (scene, x, y, dir) => fade('', () => { Object.assign(S, { scene, x, y, dir }); save(); });
const goOut = (id) => { const [x, y] = door(id); return goTo('campus', x, y + 8, 'down'); };
const PLACES = [
  { at: door('dorm'), label: '기숙사 들어가기', ic: 'bed', key: '기숙사', run: () => goTo('room', 72, 146, 'up') },
  { at: door('edu'), label: '융합교육관 들어가기', ic: 'door', key: '융합교육관', run: () => goTo('hall', 72, 146, 'up') },
  ...C.foods.map((m, i) => ({ at: A.FOOD_SPOTS[i], label: `${m.name} 가기`, ic: m.icon, key: m.name, food: 1, run: () => eat(m) })),
];
const HALLS = [
  { at: [40, 88], r: 24, label: '교내 근로 하기', ic: 'book', mark: 22, run: () => work('campus') },
  { at: [113, 66], r: 26, label: '릴스 찍기', ic: 'camera', mark: 12, run: () => work('reels') },
  { at: [32, 146], r: 14, label: '테이블 보기', run: () => say('누가 두고 간 메모가 있다.\n“연속으로 일하면 표독해짐 주의”') },
  { at: [72, 154], r: 17, label: '밖으로 나가기', run: () => goOut('edu') },
];
const NPCS = [
  { s: 'hall', x: 4.6, y: 2.9, n: '근로 선배', H: '#7a4a2b', C: '#2f9e6b', long: 1, t: [`교내 근로는 언제나 ${won(C.jobs.campus.pay)}이야.\n대신 끝까지 해내야 받을 수 있어.`, '생일이라며? 축하해! 근데 강의실 불은 끄고 가.'] },
  { s: 'hall', x: 7.8, y: 7.4, n: '릴스 장인', H: '#b9793f', C: '#e4573d', t: [`릴스는 성적이 전부야.\n대박 나면 한 편에 ${won(C.jobs.reels.max)}까지 봤어.`, '대신 스트레스가 장난 아니지. 연속으로 찍다간 표독해진다?'] },
  { s: 'campus', x: 8.2, y: 7.6, n: '배부른 학생', H: '#33283a', C: '#f0a13a', t: ['걷기만 해도 배는 조금씩 고파져.\n배 채우는 데는 찌개찌개가 최고야.', '스트레스 받을 땐 백소정 돈까스지.'] },
  { s: 'campus', x: 11.5, y: 19.4, n: '캠퍼스 고양이', cat: 1, t: ['냐아.', '(생일을 축하한다는 뜻인 것 같다.)'] },
].map((n) => ({ ...n, x: n.x * T, y: n.y * T, i: 0 }));
const ROOMS = [
  { at: [58, 62], r: 26, run: () => (S.step === 0 ? steps[0]() : S.step < 3 ? say('다시 누우면 안 돼. 오늘은 할 일이 있어.') : sleep()), label: () => (S.step === 0 ? '이불 정리하기' : S.step < 3 ? '침대' : '잠자기') },
  { at: [120, 44], r: 22, label: () => '씻기', run: () => (S.step === 1 ? steps[1]() : say(S.step < 1 ? '이불부터 정리하고 씻자.' : '이미 뽀송뽀송해.')) },
  { at: [80, 54], r: 20, label: () => '옷장 열기', run: () => (S.step === 2 ? steps[2]() : say(S.step < 2 ? '아직 옷 갈아입을 때가 아니야.' : '오늘 옷은 이걸로 정했어.')) },
  { at: [56, 124], r: 18, label: () => '룸메이트 침대 보기', run: mateBed },
  { at: [106, 104], r: 20, label: () => '책상 보기', run: () => say('노트북에 메모가 붙어 있다.\n“100만원 모으면 선물 있음”') },
  { at: [72, 154], r: 17, label: () => '밖으로 나가기', run: () => (S.step < 3 ? say(`잠옷 바람으로 나갈 순 없지.\n${$('#goal').textContent}!`) : goOut('dorm')) },
];
function near() {
  let best = null, bd = 1e9; const chk = (o, x, y, r) => { const d = Math.hypot(S.x - x, S.y - y); if (d < r && d - r < bd) { bd = d - r; best = o; } };
  if (S.scene === 'room') { if (S.step < 3) { const o = ROOMS[S.step]; chk(o, ...o.at, o.r + 14); if (best) return best; } ROOMS.forEach((o) => chk(o, ...o.at, o.r)); }
  else { (S.scene === 'hall' ? HALLS : PLACES).forEach((o) => chk(o, ...o.at, o.r || 24)); NPCS.filter((n) => n.s === S.scene).forEach((n) => chk({ label: '말 걸기', run: async () => { await say(n.t[n.i % n.t.length], { name: n.n, m: 'normal', p: { H: n.H, h: n.H, C: n.C, c: n.C }, long: n.long, cat: n.cat }); n.i++; } }, n.x, n.y, 21)); }
  return best;
}

/* ── 조작 ── */
const world = $('#world'), stick = $('#stick'), act = $('#act'), keys = new Set(); let joy = null, target = null;
world.addEventListener('pointerdown', (e) => { au.unlock(); if (busy || !started || joy) return; const r = app.getBoundingClientRect(); joy = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; try { world.setPointerCapture(e.pointerId); } catch { /* 무시 */ } stick.hidden = false; stick.style.left = e.clientX - r.left + 'px'; stick.style.top = e.clientY - r.top + 'px'; stick.firstChild.style.transform = ''; });
world.addEventListener('pointermove', (e) => { if (!joy || e.pointerId !== joy.id) return; const dx = e.clientX - joy.x, dy = e.clientY - joy.y, d = Math.hypot(dx, dy) || 1, m = Math.min(38, d); joy.dx = d > 8 ? dx / d : 0; joy.dy = d > 8 ? dy / d : 0; stick.firstChild.style.transform = `translate(${dx / d * m}px,${dy / d * m}px)`; });
const drop = (e) => { if (joy && (!e || e.pointerId === joy.id)) { joy = null; stick.hidden = true; } };
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => world.addEventListener(t, drop));
const doAct = async () => { if (busy || !target) return; au.unlock(); sfx.tap(); drop(); const t = target; busy++; act.hidden = true; try { await t.run(); } finally { busy--; hud(); save(); } };
act.onclick = doAct;
addEventListener('keydown', (e) => { if (busy) return; const k = e.key.toLowerCase(); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) { keys.add(k); e.preventDefault(); } if ((k === ' ' || k === 'enter') && !e.repeat && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); doAct(); } });
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => { keys.clear(); drop(); });
document.addEventListener('contextmenu', (e) => { if (e.target.tagName !== 'INPUT') e.preventDefault(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
const solid = (x, y) => { const f = { room: A.roomSolid, hall: A.hallSolid, campus: A.campusSolid }[S.scene]; return [[-4, -4], [4, -4], [-4, 1], [4, 1]].some(([a, b]) => f(Math.floor((x + a) / T), Math.floor((y + b) / T))) || NPCS.some((n) => n.s === S.scene && Math.abs(n.x - x) < 9 && Math.abs(n.y - y) < 6); };
let walk = 0, moving = false;
function move(dt) {
  let dx = joy?.dx || 0, dy = joy?.dy || 0; const k = (a, b) => (keys.has(a) || keys.has(b) ? 1 : 0);
  if (!joy) { dx = k('arrowright', 'd') - k('arrowleft', 'a'); dy = k('arrowdown', 's') - k('arrowup', 'w'); const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; }
  moving = false; if (!dx && !dy) return; S.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
  const v = (S.hp <= 0 ? 48 : 78) * dt, ox = S.x, oy = S.y; if (!solid(S.x + dx * v, S.y)) S.x += dx * v; if (!solid(S.x, S.y + dy * v)) S.y += dy * v;
  const d = Math.hypot(S.x - ox, S.y - oy); if (d < 0.01) return; moving = true; walk += d;
  if (S.scene === 'campus') { const was = Math.ceil(S.hp); S.hp = Math.max(0, S.hp - d / T * C.walkCost); if (Math.ceil(S.hp) !== was) { hud(); save(); } }
}

/* ── 그리기 ── */
const layer = (w, hh, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; fn(c.getContext('2d')); return c; };
const MW = A.MAP.w * T, MH = A.MAP.h * T, campus = layer(MW, MH, A.drawCampus), trees = [0, 1].map((k) => layer(24, 32, (c) => A.drawTree(c, 0, 0, k))), tripod = layer(16, 34, (c) => A.drawTripod(c, 0, 17)), hall = layer(144, 176, A.drawHall);
const icons = Object.fromEntries(['bed', 'book', 'camera', 'door', ...C.foods.map((m) => m.icon)].map((k) => [k, layer(16, 16, A.ICONS[k])])), buf = layer(16, 22, () => {}), bc = buf.getContext('2d');
const person = (g, x, y, o) => { bc.clearRect(0, 0, 16, 22); if (o.cat) A.drawCat(bc, 0, 9); else A.drawHero(bc, 0, 0, o); g.fillStyle = '#1b234033'; g.fillRect(x - 6, y - 1, 12, 3); g.drawImage(buf, x - 8, y - 20); };
const snow = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), v: 0.05 + Math.random() * 0.09, s: Math.random() < 0.3 ? 2 : 1 }));
const g = world.getContext('2d'); let last = 0, time = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt; if (ui.querySelector('.mg')) return;
  const dpr = Math.min(3, devicePixelRatio || 1), cw = Math.round(world.clientWidth * dpr), ch = Math.round(world.clientHeight * dpr); if (world.width !== cw || world.height !== ch) { world.width = cw; world.height = ch; }
  if (started && !busy && S.step >= 3) { if (S.hp <= 0 && !S.tutHp) tutorial('tutHp'); else if (venom() && !S.tutVenom) tutorial('tutVenom'); }
  if (started && !busy) move(dt); else moving = false;
  const inHall = started && S.scene === 'hall', room = started && S.scene !== 'campus', k = Math.max(1, room ? Math.floor(cw / 146) : Math.floor(cw / (11.5 * T))), vw = cw / k, vh = ch / k;
  let cx, cy; if (room) { cx = 72 - vw / 2; cy = 88 - vh / 2; } else if (started) { cx = S.x - vw / 2; cy = S.y - 10 - vh / 2; } else { cx = 90 + Math.sin(time / 9) * 50; cy = 90 + Math.cos(time / 11) * 70; }
  if (!room) { cx = Math.max(0, Math.min(MW - vw, cx)); const topPad = started ? Math.min(70, vh * 0.2) : 0; cy = Math.max(-topPad, Math.min(MH - vh + topPad, cy)); } cx = Math.round(cx * k) / k; cy = Math.round(cy * k) / k;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = room ? '#33283a' : '#e6eef8'; g.fillRect(0, 0, cw, ch); g.imageSmoothingEnabled = false; g.setTransform(k, 0, 0, k, -cx * k, -cy * k);
  const me = { dir: S.dir, frame: moving ? Math.floor(walk / 7) % 4 : 0, pal: pal(), mood: mood() };
  const people = NPCS.filter((n) => started && n.s === S.scene).map((n) => [n.y, () => person(g, n.x, n.y, { cat: n.cat, pal: { H: n.H, h: n.H, C: n.C, c: n.C }, long: n.long, frame: 0 })]);
  const mark = (ic, x, y) => { y = Math.round(y + Math.sin(time * 4) * 2); x = Math.round(x); g.fillStyle = '#251f33'; g.fillRect(x - 12, y, 24, 22); g.fillRect(x - 3, y + 22, 6, 3); g.fillStyle = '#ffd166'; g.fillRect(x - 11, y + 1, 22, 20); g.drawImage(icons[ic], x - 8, y + 3); };
  const angry = () => { if (!venom()) return; g.fillStyle = '#d9243c'; for (let i = 0; i < 3; i++) g.fillRect(S.x - 8 + i * 7, S.y - 24 - (time * 14 + i * 4) % 9, 2, 3); };
  if (inHall) {
    g.drawImage(hall, 0, 0); const [tx, ty] = A.HALL.tripod;
    [...people, [ty * T + 15, () => g.drawImage(tripod, tx * T, ty * T - 17)], [S.y, () => person(g, S.x, S.y, me)]].sort((a, b) => a[0] - b[0]).forEach((o) => o[1]());
    angry(); HALLS.forEach((p) => p.ic && mark(p.ic, p.at[0], p.mark));
  } else if (room) { A.drawRoom(g, { made: S.step > 0 && !sleeping, sleeping, pal: pal() }); if (!sleeping) person(g, S.x, S.y, me);
    if (!busy) { const p = S.step < 3 ? ROOMS[[0, 1, 2][S.step]].at : ROOMS[4].at, [ax, ay] = [[32, 30], [120, 22], [80, 22]][S.step] || p, b = Math.round(Math.sin(time * 5) * 2); g.fillStyle = '#251f33'; g.fillRect(ax - 5, ay - 9 + b, 10, 5); g.fillRect(ax - 3, ay - 4 + b, 6, 3); g.fillStyle = '#ffd166'; g.fillRect(ax - 4, ay - 8 + b, 8, 3); g.fillRect(ax - 2, ay - 5 + b, 4, 2); g.fillRect(ax - 1, ay - 3 + b, 2, 1); } }
  else {
    g.drawImage(campus, 0, 0); const q = []; const vis = (x, y) => x > cx - 30 && x < cx + vw + 30 && y > cy - 10 && y < cy + vh + 50;
    A.TREES.forEach((t) => { const x = t.x * T, y = t.y * T + 15; if (vis(x, y)) q.push([y, () => g.drawImage(trees[t.k], x - 4, y - 31)]); });
    if (started) q.push(...people, [S.y, () => person(g, S.x, S.y, me)]);
    q.sort((a, b) => a[0] - b[0]).forEach((o) => o[1]());
    if (started) { angry(); PLACES.forEach((p) => mark(p.ic, p.at[0], p.at[1] - (p.food ? 44 : 52))); }
    if (started) { g.setTransform(1, 0, 0, 1, 0, 0); const fs = 12 * dpr; g.font = `${fs}px Galmuri11, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const lab = (t, x, y) => { x = Math.round((x - cx) * k); y = Math.round((y - cy) * k); if (y < -40 || y > ch + 40 || x < -200 || x > cw + 200) return; const w = g.measureText(t).width + 12 * dpr; g.fillStyle = '#1b2340'; g.fillRect(x - w / 2, y - 10 * dpr, w, 20 * dpr); g.fillStyle = '#fff'; g.fillText(t, x, y + dpr); }; A.BUILDINGS.forEach((b) => lab(b.name, (b.x + b.w / 2) * T, b.y * T + 11)); PLACES.forEach((p) => p.food && lab(p.key, p.at[0], p.at[1] - 11)); }
  }
  g.setTransform(1, 0, 0, 1, 0, 0); if (!room) { g.fillStyle = '#ffffffd0'; snow.forEach((s) => { s.y += s.v * dt; if (s.y > 1) { s.y = 0; s.x = Math.random(); } g.fillRect(((s.x + Math.sin(time + s.v * 90) * 0.02 - cx / 900) % 1 + 1) % 1 * cw, s.y * ch, s.s * k * 0.8, s.s * k * 0.8); }); }
  const t = started && !busy ? near() : null; if (t !== target || !!t === act.hidden) { target = t; act.hidden = !t; if (t) act.textContent = typeof t.label === 'function' ? t.label() : t.label; }
}

/* ── 메뉴 버튼 ── */
$('#bPhone').append(icon('phone')); $('#bMap').append(icon('map')); const snd = () => $('#bSnd').replaceChildren(icon(au.isMuted() ? 'mute' : 'sound')); snd();
$('#bPhone').onclick = phone; $('#bSnd').onclick = () => { au.toggleMute(); snd(); };
$('#bMap').onclick = () => { if (busy) return; sfx.tap(); panel('캠퍼스 지도', (p, close) => {
  const w = h('div', 'mapwrap'); w.append(pix(MW, MH, (c) => { c.drawImage(campus, 0, 0); A.TREES.forEach((t) => c.drawImage(trees[t.k], t.x * T - 4, t.y * T - 16)); })); const put = (t, x, y, cls) => { const s = h('span', cls, t); s.style.left = x / MW * 100 + '%'; s.style.top = y / MH * 100 + '%'; w.append(s); };
  PLACES.forEach((q, i) => put(q.key, q.at[0], q.at[1] - (q.food ? 14 + (i % 2) * 22 : 40), 'k')); const [x, y] = S.scene === 'room' ? door('dorm') : S.scene === 'hall' ? door('edu') : [S.x, S.y]; put('▼', x, y - 12, 'me'); p.append(w); buttons(p, close, [['닫기', 0, 1]]);
}); };

/* ── 시작 ── */
async function intro() {
  sleeping = true; busy++; await wait(500); await say(['Zzz…', '…', '헉, 몇 시야?'], { m: 'tired' }); sleeping = false; sfx.ok();
  await say(['오늘 내 생일이잖아!', `근데 통장 잔고가 ${won(S.money)}…`, `친구가 말했다.\n“${won(C.goal)} 모으면 선물 줄게.”`, '화면을 누른 채 끌면 움직일 수 있어.\n일단 이불부터 정리하자.'], { m: 'happy' }); busy--;
}
function title() {
  const sv = load(), t = h('div', 'title', `<h1><em>김영우</em>의<br>모험</h1><p>생일 선물까지 ${won(C.goal)}</p>`); t.append(pix(16, 21, (c) => A.drawHero(c, 0, 0, { mood: 'happy', pal: A.OUTFITS[sv && sv.step > 2 ? sv.outfit : 'hoodie'] }), 'hero'));
  const b = h('div', 'btns'); const go = (s) => { au.unlock(); sfx.ok(); S = s; t.remove(); started = true; hud(); save(); if (S.gift !== null && C.gifts[S.gift]) return finale(); au.startBgm(); if (S.money >= C.goal) return ending(); if (S.step === 0) intro(); };
  if (sv) { const c = h('button', 'btn main', sv.gift !== null ? '고른 선물 보기' : `이어하기 (${won(sv.money)})`); c.onclick = () => go(sv); b.append(c); }
  if (!sv || sv.gift === null) { const n = h('button', 'btn' + (sv ? '' : ' main'), sv ? '처음부터 시작' : '모험 시작'); n.onclick = async () => { if (sv && !await ask('처음부터 시작할까요?', '<p>지금까지 모은 돈이 사라집니다.</p>', [['처음부터', 1], ['취소', 0, 1]])) return; go(fresh()); }; b.append(n); }
  t.append(b); ui.append(t);
}
title(); hud(); requestAnimationFrame(frame);
