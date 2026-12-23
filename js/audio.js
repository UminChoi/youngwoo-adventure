let ac, muted = localStorage.getItem('yw-mute') === '1', bgmTimer;
export const isMuted = () => muted;
export function unlock() {
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch { /* 소리 없이 진행 */ }
}
export function toggleMute() { muted = !muted; localStorage.setItem('yw-mute', muted ? '1' : '0'); return muted; }
export function tone(f, d = 0.09, { type = 'square', vol = 0.05, at = 0, to } = {}) {
  if (!ac || muted || ac.state !== 'running') return;
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
}
const seq = (ns, step, o) => ns.forEach((n, i) => n && tone(n, step * 1.4, { ...o, at: i * step }));
export const sfx = {
  tap: () => tone(660, 0.05), talk: () => tone(420, 0.03, { vol: 0.02 }), ok: () => seq([660, 990], 0.07), bad: () => tone(180, 0.18, { type: 'sawtooth', to: 90 }),
  coin: () => seq([988, 1319, 1568], 0.08), eat: () => seq([330, 392, 330, 523], 0.09), sleep: () => seq([523, 440, 349, 262], 0.22, { type: 'triangle', vol: 0.09 }),
  venom: () => seq([220, 208, 196, 185], 0.12, { type: 'sawtooth' }), kick: () => tone(130, 0.12, { type: 'sine', vol: 0.22, to: 45 }), hat: () => tone(5200, 0.025, { vol: 0.012 }),
  msg: () => seq([784, 1175], 0.09, { type: 'triangle', vol: 0.09 }), cut: () => tone(1500, 0.05, { to: 400 }),
};
// 생일 축하 노래 (퍼블릭 도메인)
export function birthday() {
  stopBgm(); const G = 392, A = 440, B = 494, C = 523, D = 587, E = 659, F = 698, H = 784; let t = 0;
  [[G, .75], [G, .25], [A, 1], [G, 1], [C, 1], [B, 2], [G, .75], [G, .25], [A, 1], [G, 1], [D, 1], [C, 2], [G, .75], [G, .25], [H, 1], [E, 1], [C, 1], [B, 1], [A, 1.5], [F, .75], [F, .25], [E, 1], [C, 1], [D, 1], [C, 2]]
    .forEach(([f, l]) => { tone(f, l * 0.42, { at: t * 0.42, vol: 0.06 }); tone(f / 2, l * 0.42, { at: t * 0.42, type: 'triangle', vol: 0.05 }); t += l; });
}
export function startBgm() {
  if (bgmTimer) return; let i = 0;
  const mel = [523, 0, 659, 0, 784, 0, 659, 0, 698, 0, 659, 587, 523, 0, 0, 0, 587, 0, 698, 0, 880, 0, 698, 0, 784, 0, 659, 587, 523, 0, 0, 0], bass = [131, 165, 175, 131, 147, 175, 196, 131];
  bgmTimer = setInterval(() => { if (document.hidden) return; const n = mel[i % 32]; if (n) tone(n, 0.2, { type: 'triangle', vol: 0.022 }); if (i % 4 === 0) tone(bass[(i / 4) % 8 | 0], 0.4, { type: 'triangle', vol: 0.035 }); i++; }, 210);
}
export function stopBgm() { clearInterval(bgmTimer); bgmTimer = null; }
