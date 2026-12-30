// Serbest uçuş rotası: iki havalimanı, varış işareti, süzülüş kapıları ve uçuş sonu
import * as THREE from 'three';
const W = window.World, V3 = THREE.Vector3, AD = ['Gökçe', 'Doruk', 'Akdeniz', 'Kuzgun', 'Turna', 'Şahinkaya', 'Yelken', 'Pınar', 'Boztepe', 'Ilıca', 'Karaca', 'Selvi', 'Martı', 'Yıldız', 'Çınar', 'Poyraz'];
export const ad = s => AD[(Math.abs(Math.round(s.x * 7.3 + s.z * 3.1)) % AD.length)];
// pistin iki ucundan yaklaşma eğimi (engelin gördüğü açı); küçük olan uç daha açık
const yol = (s, sg) => { let m = 0; for (let l = 500; l <= 4200; l += 185) for (const y of [-70, 0, 70]) { const S = Math.sin(s.a), C = Math.cos(s.a), h = W.height(s.x + S * sg * (520 + l) + C * y, s.z + C * sg * (520 + l) - S * y); m = Math.max(m, (h - s.h + 25) / l); } return m; };
const acik = s => s.yol ??= [yol(s, 1), yol(s, -1)];
export class Rota {
  // varış: uzaklığı uygun, yolu üstünde en çok keşif yeri olan havalimanı
  static pick(x, z, lo, hi, not) {
    const V = W.VS, i0 = Math.floor(x / V), j0 = Math.floor(z / V), R = Math.ceil(hi / V) + 1; let b = null, bs = -1e9, far = null, fd = 1e9;
    for (let j = j0 - R; j <= j0 + R; j++) for (let i = i0 - R; i <= i0 + R; i++) { const s = W.site(i, j); if (!s || s === not) continue; const d = Math.hypot(s.x - x, s.z - z); if (d < 5000) continue; if (Math.abs(d - (lo + hi) / 2) < fd) { fd = Math.abs(d - (lo + hi) / 2); far = s; } if (d < lo || d > hi) continue; const k = new Set(); for (let q = 0; q <= 1; q += 2500 / d) { const p = W.poiAt(x + (s.x - x) * q, z + (s.z - z) * q); if (p) k.add(p.k); } const sc = k.size * 1.5 - Math.abs(d - (lo + hi) / 2) / 6000 - Math.max(0, Math.min(...acik(s)) - .045) * 160 - Math.max(0, Math.max(...acik(s)) - .07) * 25 + (not && ad(not) === ad(s) ? -9 : 0); if (sc > bs) { bs = sc; b = s; } }
    return b || far;
  }
  constructor(A, B, t) { this.A = A; this.B = B; this.t0 = t; this.d = Math.hypot(A.x - B.x, A.z - B.z); this.km = 0; this.w = 0; this.top = 0; this.fast = 0; this.yer = 0; this.foto = []; this.mark = new V3(B.x, B.h + 40, B.z); }
  // piste yaklaşma ucu: uçağa yakın olan taraf
  end(p) { const B = this.B, s = Math.sin(B.a), c = Math.cos(B.a), [u, d] = acik(B); let sg = (p.x - B.x) * s + (p.z - B.z) * c < 0 ? -1 : 1; if ((sg > 0 ? u : d) > .055 && (sg > 0 ? d : u) < (sg > 0 ? u : d)) sg = -sg; return { x: B.x + s * sg * 520, z: B.z + c * sg * 520, s: s * sg, c: c * sg, h: B.h }; }
  update(P, dt, landed) { // true dönerse uçuş bitti
    if (P.dead) return false; this.km += P.v.length() * dt; this.top = Math.max(this.top, P.pos.y); this.fast = Math.max(this.fast, P.V); this.left = Math.hypot(P.pos.x - this.B.x, P.pos.z - this.B.z);
    if (P.gnd && P.S?.q === this.B && (P.S.t === 'pist' || P.S.t === 'us') && P.v.length() < 1.5 && P.thr < .25) { this.sink = landed ? landed.sk : 0; return (this.w += dt) > 1.6; } this.w = 0; return false;
  }
}
