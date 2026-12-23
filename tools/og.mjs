// 게임 그림 코드로 카카오톡 링크 미리보기 이미지와 아이콘을 만듭니다: node tools/og.mjs
import zlib from 'node:zlib'; import fs from 'node:fs';
import * as A from '../js/art.js';
class Cv { constructor(w, h) { this.w = w; this.h = h; this.d = Buffer.alloc(w * h * 4); this.fillStyle = '#000'; }
  fillRect(x, y, w, h) { let s = this.fillStyle.slice(1); if (s.length === 4) return; if (s.length === 3) s = [...s].map((a) => a + a).join(''); const v = parseInt(s, 16);
    for (let j = Math.max(0, Math.round(y)); j < Math.min(this.h, Math.round(y + h)); j++) for (let i = Math.max(0, Math.round(x)); i < Math.min(this.w, Math.round(x + w)); i++) this.d.writeUInt32BE(((v << 8) | 255) >>> 0, (j * this.w + i) * 4); }
  blit(s, sx, sy, dx, dy, w, h, k) { for (let j = 0; j < h * k; j++) for (let i = 0; i < w * k; i++) { const a = ((sy + (j / k | 0)) * s.w + sx + (i / k | 0)) * 4; if (s.d[a + 3]) s.d.copy(this.d, ((dy + j) * this.w + dx + i) * 4, a, a + 4); } }
  png(f) { const raw = Buffer.alloc((this.w * 4 + 1) * this.h); for (let y = 0; y < this.h; y++) this.d.copy(raw, y * (this.w * 4 + 1) + 1, y * this.w * 4, (y + 1) * this.w * 4);
    const ch = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length); b.copy(o, 4); o.writeUInt32BE(zlib.crc32(b), b.length + 4); return o; };
    const h = Buffer.alloc(13); h.writeUInt32BE(this.w); h.writeUInt32BE(this.h, 4); h[8] = 8; h[9] = 6;
    fs.writeFileSync(f, Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), ch('IHDR', h), ch('IDAT', zlib.deflateSync(raw)), ch('IEND', Buffer.alloc(0))])); } }
const m = new Cv(320, 480); A.drawCampus(m); A.TREES.forEach((t) => A.drawTree(m, t.x * 16 - 4, t.y * 16 - 16, t.k));
if (process.argv[2]) { const o = new Cv(640, 960); o.blit(m, 0, 0, 0, 0, 320, 480, 2); o.png(process.argv[2] + '/map.png'); const r = new Cv(144, 176); A.drawRoom(r, { made: false }); const q = new Cv(576, 704); q.blit(r, 0, 0, 0, 0, 144, 176, 4); q.png(process.argv[2] + '/room.png'); A.drawHall(r); A.drawTripod(r, 96, 96); q.blit(r, 0, 0, 0, 0, 144, 176, 4); q.png(process.argv[2] + '/hall.png'); }
const og = new Cv(1200, 630); og.blit(m, 118, 185, 0, 0, 200, 105, 6);
const h = new Cv(16, 21); A.drawHero(h, 0, 0, { mood: 'happy', pal: A.OUTFITS.hoodie }); og.blit(h, 0, 0, 180, 300, 16, 21, 14);
const k = new Cv(16, 16); A.ICONS.cake(k); og.blit(k, 0, 0, 420, 370, 16, 16, 12); og.png('og.png');
const ic = new Cv(180, 180); ic.fillStyle = '#9ed4ef'; ic.fillRect(0, 0, 180, 180); ic.blit(h, 0, 0, 10, 14, 16, 16, 10); ic.png('icon.png');
