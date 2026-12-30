// Sonsuz dünya fonksiyonu: Blender'da üretilen 6 haritayı döndürüp, aynalayıp, kaydırarak
// üçgen kafeste harmanlar. Ana iş parçacığı ve worker'lar aynı dosyayı kullanır.
(function (G) {
  const SZ = 24000, E = 17000, IS3 = 0.57735026919, FN = 1024;
  const NAMES = ['volkan', 'atol', 'fiyort', 'ova', 'kanyon', 'alp'];
  const TITLES = ['Volkanik Adalar', 'Mercan Atolleri', 'Fiyortlar', 'Nehirli Ovalar', 'Kanyon Çölü', 'Karlı Alpler'];
  //            volkan atol fiyort ova kanyon alp
  const ROUGH = [3.2, 1, 5, 1.3, 3, 5.5], ARID = [.12, .1, 0, .16, 1, 0], SNOW = [2500, 4000, 1080, 2300, 4000, 1220], FOR = [.95, .75, .85, .55, 0, .8], FARM = [.35, 0, .12, 1, 0, .1];
  const W = { NAMES, TITLES, maps: null, SZ };
  function hash(a, b, s) { let h = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(s, 83492791)) | 0; h ^= h >>> 16; h = Math.imul(h, 0x7feb352d); h ^= h >>> 15; h = Math.imul(h, 0x846ca68b); h ^= h >>> 16; return h >>> 0; }
  const rnd = (a, b, s) => hash(a, b, s) / 4294967296;
  const GX = new Float32Array(64), GY = new Float32Array(64); for (let i = 0; i < 64; i++) { GX[i] = Math.cos(i * Math.PI / 32); GY[i] = Math.sin(i * Math.PI / 32); }
  function gn(x, y, s) {
    const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, u = a * a * a * (a * (a * 6 - 15) + 10), v = b * b * b * (b * (b * 6 - 15) + 10);
    const h0 = hash(X, Y, s) & 63, h1 = hash(X + 1, Y, s) & 63, h2 = hash(X, Y + 1, s) & 63, h3 = hash(X + 1, Y + 1, s) & 63;
    const n0 = GX[h0] * a + GY[h0] * b, n1 = GX[h1] * (a - 1) + GY[h1] * b, n2 = GX[h2] * a + GY[h2] * (b - 1), n3 = GX[h3] * (a - 1) + GY[h3] * (b - 1);
    const p = n0 + (n1 - n0) * u, q = n2 + (n3 - n2) * u; return 1.5 * (p + (q - p) * v);
  }
  const ss = (a, b, x) => { let t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  const cells = new Map();
  function pick(i, j) {
    if (i === 0 && j === 0) return 0;
    if (Math.abs(i) <= 1 && Math.abs(j) <= 1 && i !== -j) return rnd(i, j, 5) < .5 ? 1 : 0;
    if (Math.abs(i) <= 1 && Math.abs(j) <= 1) return i > 0 ? 2 : 3;
    const c = gn(i * .31 + 9.3, j * .31 + 4.1, 90) + (rnd(i, j, 6) - .5) * .35, t = gn(i * .23 + 1.7, j * .23 + 8.2, 91) + (rnd(i, j, 7) - .5) * .3, r = rnd(i, j, 8);
    if (c < .02) return r < .62 ? 0 : 1;
    if (c < .17) return t > .1 ? (r < .7 ? 3 : 0) : (r < .7 ? 2 : 3);
    return t > .14 ? 4 : t < -.12 ? 5 : r < .5 ? 3 : r < .75 ? 5 : 2;
  }
  function cell(i, j) {
    const k = i * 1048576 + j; let c = cells.get(k); if (c) return c;
    const a = rnd(i, j, 1) * Math.PI * 2, o = i === 0 && j === 0;
    c = { m: pick(i, j), c: o ? 1 : Math.cos(a), s: o ? 0 : Math.sin(a), f: !o && rnd(i, j, 2) < .5 ? -1 : 1, x: o ? .47 * SZ : rnd(i, j, 3) * SZ, z: o ? .40 * SZ : rnd(i, j, 4) * SZ, h: .85 + .35 * rnd(i, j, 9) };
    if (cells.size > 6000) cells.clear(); cells.set(k, c); return c;
  }
  // kübik B-spline (yakın) veya çift doğrusal (uzak) örnekleme
  function samp(H, x, z, smooth, N) {
    const K = N / SZ; x *= K; z *= K; const X = Math.floor(x), Z = Math.floor(z), a = x - X, b = z - Z, M = N - 1;
    if (!smooth) { const p = (Z & M) * N, q = ((Z + 1) & M) * N, i = X & M, j = (X + 1) & M; return (H[p + i] * (1 - a) + H[p + j] * a) * (1 - b) + (H[q + i] * (1 - a) + H[q + j] * a) * b; }
    const a2 = a * a, a3 = a2 * a, b2 = b * b, b3 = b2 * b, wx0 = (1 - 3 * a + 3 * a2 - a3) / 6, wx1 = (4 - 6 * a2 + 3 * a3) / 6, wx2 = (1 + 3 * a + 3 * a2 - 3 * a3) / 6, wx3 = a3 / 6;
    const w0 = (1 - 3 * b + 3 * b2 - b3) / 6, w1 = (4 - 6 * b2 + 3 * b3) / 6, w2 = (1 + 3 * b + 3 * b2 - 3 * b3) / 6, w3 = b3 / 6, i0 = (X - 1) & M, i1 = X & M, i2 = (X + 1) & M, i3 = (X + 2) & M; let r = 0;
    for (let k = 0; k < 4; k++) { const o = ((Z - 1 + k) & M) * N; r += (k === 0 ? w0 : k === 1 ? w1 : k === 2 ? w2 : w3) * (H[o + i0] * wx0 + H[o + i1] * wx1 + H[o + i2] * wx2 + H[o + i3] * wx3); } return r;
  }
  const out = { h: 0, flow: 0, arid: 0, snow: 0, forest: 0, farm: 0, m: 0, pad: 0, lava: 0 }, IX = [0, 0, 0], JX = [0, 0, 0], WT = [0, 0, 0];
  // step: örnek aralığı (m). Aralıktan ince ayrıntı atlanır. full=false → yalnız yükseklik
  W.raw = function (x, z, step, full) {
    const wx = x + gn(x / 5200, z / 5200, 7) * 3400 + gn(x / 1700, z / 1700, 17) * 700, wz = z + gn(x / 5200, z / 5200, 8) * 3400 + gn(x / 1700, z / 1700, 18) * 700;
    const a = wx / E - wz / E * IS3, b = wz / E * 2 * IS3, i = Math.floor(a), j = Math.floor(b), fx = a - i, fy = b - j, t = 1 - fx - fy;
    if (t > 0) { IX[0] = i; JX[0] = j; WT[0] = t; IX[1] = i; JX[1] = j + 1; WT[1] = fy; IX[2] = i + 1; JX[2] = j; WT[2] = fx; }
    else { IX[0] = i + 1; JX[0] = j + 1; WT[0] = -t; IX[1] = i + 1; JX[1] = j; WT[1] = 1 - fy; IX[2] = i; JX[2] = j + 1; WT[2] = 1 - fx; }
    let s = 0; for (let k = 0; k < 3; k++) { const w = WT[k]; WT[k] = w * w * Math.sqrt(w); s += WT[k]; }
    let h = 0, r = 0, fl = 0, ar = 0, sn = 0, fo = 0, fa = 0, bm = 0, bw = 0;
    for (let k = 0; k < 3; k++) {
      const w = WT[k] / s; if (w < .002) continue; const c = cell(IX[k], JX[k]), m = c.m, px = (x * c.c - z * c.s) * c.f + c.x, pz = x * c.s + z * c.c + c.z, H = W.maps[m];
      let v = samp(H.h, px, pz, step < 60, H.n) * .125 - 300; h += w * (v > 0 ? v * c.h : v); r += w * ROUGH[m]; if (full) { fl += w * samp(H.f, px, pz, false, FN); ar += w * ARID[m]; sn += w * SNOW[m]; fo += w * FOR[m]; fa += w * FARM[m]; if (w > bw) { bw = w; bm = m; } }
    }
    const am = r * ss(1, 90, Math.abs(h) + 0) + .25; let L = 62, A = 1, d = 0;
    for (let k = 0; k < 4 && L > step * 1.6; k++) { const n = gn(x / L, z / L, 30 + k); d += A * (k < 3 ? .55 - 1.7 * Math.abs(n) : n); L *= .47; A *= .52; }
    h += d * am; out.h = h;
    if (full) { out.flow = fl / 255; out.arid = ar; out.snow = sn; out.farm = fa; out.forest = fo; out.m = bm; } return out;
  };
  // ---- havalimanları: her 15 km'lik hücrede uygun düzlük aranır, arazi pist için tesviye edilir
  const VS = 15000, sites = new Map(), LP = []; for (const u of [-70, 180, 420]) for (const v of [-590, -300, 0, 300, 590]) LP.push([u, v]);
  W.site = function (i, j) {
    const k = i * 1048576 + j; let s = sites.get(k); if (s !== undefined) return s; const home = i === 0 && j === 0; s = null; let best = 1e9; const n = home ? 90 : 26;
    if (home || rnd(i, j, 50) < .72) for (let q = 0; q < n; q++) { const x = (i + .22 + .56 * rnd(i * 131 + q, j, 51)) * VS, z = (j + .22 + .56 * rnd(i * 131 + q, j, 52)) * VS, a = Math.floor(rnd(i * 131 + q, j, 53) * 16) * Math.PI / 8, c = Math.cos(a), t = Math.sin(a); let lo = 1e9, hi = -1e9, m = 0; for (const [u, v] of LP) { const h = W.raw(x + u * c + v * t, z - u * t + v * c, 80, false).h; if (h < lo) lo = h; if (h > hi) hi = h; m += h / LP.length; if (hi - lo > best) break; } let co = hi - lo; if (lo < 3) co += 60 + (3 - lo) * 4; if (m > 900) co += 80; if (co < best) { best = co; s = { x, z, a, c, s: t, h: Math.max(5.5, m), id: k }; } }
    if (best > (home ? 260 : 85)) s = null; sites.set(k, s); return s;
  };
  W.siteAt = (x, z) => W.site(Math.floor(x / VS), Math.floor(z / VS)); W.VS = VS;
  W.local = (s, x, z) => { const dx = x - s.x, dz = z - s.z; return [dx * s.c - dz * s.s, dx * s.s + dz * s.c]; };
  W.pad = function (s, x, z) { const dx = x - s.x, dz = z - s.z, u = Math.abs(dx * s.c - dz * s.s - 97) - 355, v = Math.abs(dx * s.s + dz * s.c) - 625, a = u > 0 ? u : 0, b = v > 0 ? v : 0; return a + b > 1200 ? 0 : 1 - ss(0, 420, Math.sqrt(a * a + b * b)); };
  // ---- keşif yerleri: her 6,5 km'lik hücrede en çok bir yer; arazi yapıya göre biçimlenir
  const PV = 6500, pois = new Map(), KD = { yanardag: 1, viyaduk: 2, gozlemevi: 3, cami: 4, koy: 5, deniz_kalesi: 6, batik: 7, fener: 8, piramit: 9, antik: 10, kale: 11, maden: 12, degirmen: 13, senlik: 14 };
  const AD = { kale: ['Kartal', 'Boz', 'Demir', 'Yıldırım', 'Şahin', 'Karahan', 'Taşlı', 'Akkule'], koy: ['Yosunlu', 'Martı', 'Kumluca', 'Balıklı', 'Zeytinli', 'Mercan', 'İncir', 'Poyraz'], fener: ['Poyraz', 'Lodos', 'Kızıl', 'Yalnız', 'Fırtına', 'Kuzey', 'Tuzla', 'Umut'], antik: ['Lyra', 'Arkas', 'Mira', 'Teos', 'Selas', 'Kalyra', 'Asteria', 'Nemea'], viyaduk: ['Dokuzgöz', 'Kemerli', 'Uzunayak', 'Bulut', 'Derin', 'Taşgeçit', 'Kartalkaya', 'Sisli'], degirmen: ['Rüzgârlı', 'Harman', 'Başak', 'Yeltepe', 'Ekinli', 'Samanlı', 'Güneşli', 'Çayırlı'], batik: ['Yıldız', 'Deniz Kızı', 'Umut', 'Kuzey', 'Albatros', 'Safir', 'Sadık', 'Poyraz'], cami: ['Göktaş', 'Selvili', 'Bulutlu', 'Kartalkaya', 'Ardıç', 'Yücetaş', 'Seyirtepe', 'Kaya'], gozlemevi: ['Samanyolu', 'Zirve', 'Çoban Yıldızı', 'Kutup', 'Ay', 'Ülker', 'Süreyya', 'Gökkuşağı'], maden: ['Altın', 'Bakır', 'Tozlu', 'Gümüş', 'Kuru', 'Kızıltepe', 'Akrep', 'Son'], piramit: ['Güneş', 'Ay', 'Jaguar', 'Yağmur', 'Yılan', 'Obsidyen', 'Rüzgâr', 'Yıldız'], deniz_kalesi: ['Kuzey', 'Demir', 'Sis', 'Gri', 'Nöbet', 'Tuz', 'Pas', 'Akıntı'], senlik: ['Bahar', 'Hasat', 'Yaz', 'Gökyüzü', 'Uçurtma', 'Çayır', 'Kiraz', 'Rüzgâr'], yanardag: ['Ateş', 'Duman', 'Kızıl', 'Kor', 'Kül', 'Alev', 'Kara', 'Gök'] };
  const SON = { kale: 'Kalesi', koy: 'Köyü', fener: 'Feneri', antik: 'Harabeleri', viyaduk: 'Viyadüğü', degirmen: 'Değirmenleri', batik: 'Batığı', cami: 'Camii', gozlemevi: 'Gözlemevi', maden: 'Madeni', piramit: 'Piramidi', deniz_kalesi: 'Deniz Kalesi', senlik: 'Şenliği', yanardag: 'Yanardağı' };
  W.POIS = Object.keys(KD); W.PV = PV; W.SON = SON;
  // [yarı en, yarı boy, geçiş]
  const FT = { kale: [58, 56, 130], antik: [70, 74, 130], degirmen: [60, 48, 110], maden: [66, 68, 120], piramit: [72, 60, 110], senlik: [58, 52, 110], fener: [27, 27, 60], gozlemevi: [49, 49, 170], deniz_kalesi: [44, 44, 160], batik: [30, 56, 110] };
  function shape(p, x, z) { // yerel x, z → [ağırlık, hedef yükseklik]
    const k = p.k, f = FT[k], ax = Math.abs(x), az = Math.abs(z);
    if (f) { const u = Math.max(0, ax - f[0]), v = Math.max(0, az - f[1]); let w = 1 - ss(0, f[2], Math.sqrt(u * u + v * v)), t = p.h; if (k === 'gozlemevi' && x > 46) { const c = 1 - ss(12, 85, Math.abs(z - 26)), l = p.h - 12 - (x - 52) * .522; const q = c * (1 - ss(152, 240, x)); return q > w * .5 ? [Math.max(q, w), l] : [w, p.h - Math.max(0, x - 46) * .4]; } return [w, t]; }
    if (k === 'koy') { const v = Math.max(0, az - 82), u = x < -72 ? -72 - x : x > 135 ? x - 135 : 0; return [1 - ss(0, 150, Math.hypot(u, v)), x < 41 ? p.h : x > 47 ? -7.5 - Math.max(0, x - 100) * .05 : p.h + (x - 41) / 6 * (-7.5 - p.h)]; }
    if (k === 'viyaduk') { const e = ss(150, 184, az); return [(1 - ss(9, 80, ax)) * (1 - ss(214, 330, az)), p.h - .3 - (1 - e) * p.dp]; }
    return [0, 0];
  }
  function cone(p, r, x, z) { const a = Math.atan2(z, x) + .22 * gn(x / 420, z / 420, 95), R = p.R, q = r / R; if (q >= 1) return -1e9; const rg = 1 + .055 * Math.sin(a * 7 + p.f) + .03 * Math.sin(a * 13 + p.f * 3); let h = p.b + p.H * Math.pow(1 - q, 1.75) * (.93 + .07 * rg) - Math.abs(Math.sin(a * 9 + p.f + q * 3)) * 46 * q * (1 - q) * 4 + gn(x / 210, z / 210, 96) * 34 * Math.min(1, q * 3) + gn(x / 70, z / 70, 97) * 12 * Math.min(1, q * 4); const c = 170 + 12 * Math.sin(a * 5 + p.f); if (r < c + 60) h = Math.min(h, p.lv + Math.max(0, (r - c * .72)) * 1.35 - 6); return h; }
  function poiW(p, X, Z, o, full) { // o.h değiştirir, ağırlığı döndürür
    const dx = X - p.x, dz = Z - p.z; if (p.k === 'yanardag') { const r = Math.hypot(dx, dz); if (r > p.R) return 0; const h = cone(p, r, dx, dz), w = 1 - ss(p.R * .55, p.R, r); const g = Math.max(o.h, h), s = r < 330 ? 1 - ss(230, 330, r) : 0; const d = h - o.h; if (d > 0 || s > 0) { o.h = g + (h - g) * s; if (full) { const k = ss(0, 60, d) * (1 - ss(p.R * .62, p.R * .95, r)); o.forest *= 1 - k * ss(.62, .42, r / p.R); o.farm *= 1 - k; o.arid *= 1 - k * .8; o.flow = o.flow * (1 - k) + k * .5; o.lava = k; } } return 0; }
    if (dx * dx + dz * dz > 250000) return 0; const [w, t] = shape(p, dx * p.c - dz * p.s, dx * p.s + dz * p.c); if (w <= 0) return 0; o.h += (t - o.h) * w; if (full) { o.farm *= 1 - ss(0, .5, w); o.flow *= 1 - w; } return ss(.45, .9, w);
  }
  const R_ = {}; const raw = (x, z, full) => { const o = W.raw(x, z, 60, full); R_.h = o.h; if (full) { R_.arid = o.arid; R_.farm = o.farm; R_.forest = o.forest; R_.snow = o.snow; R_.m = o.m; } return R_; };
  function clear(x, z, r) { for (const j of [-1, 0, 1]) for (const i of [-1, 0, 1]) { const s = W.site(Math.floor(x / VS) + i, Math.floor(z / VS) + j); if (s && Math.hypot(s.x - x, s.z - z) < r + 1350) return false; } return true; }
  const ORD = [['yanardag', .42], ['viyaduk', .62], ['koy', .6], ['deniz_kalesi', .45], ['piramit', .5], ['kale', .5], ['antik', .5], ['gozlemevi', .5], ['cami', .62], ['fener', .6], ['batik', .55], ['maden', .6], ['degirmen', .7], ['senlik', .6]];
  W.poi = function (i, j) {
    const key = i * 1048576 + j; let p = pois.get(key); if (p !== undefined) return p; p = null; const C = [], N = 12, at = (q, s) => rnd(i * 157 + q, j, s);
    if (rnd(i, j, 120) < .86) { for (let q = 0; q < N; q++) { const x = (i + .12 + .76 * at(q, 121)) * PV, z = (j + .12 + .76 * at(q, 122)) * PV, r = raw(x, z, true); C.push({ x, z, h: r.h, arid: r.arid, farm: r.farm, forest: r.forest, snow: r.snow, m: r.m }); }
      const st = Math.floor(rnd(i, j, 123) * 14); for (let q = 0; q < 14 && !p; q++) { const [k, pr] = q === 0 ? ORD[0] : ORD[1 + (st + q) % 13]; if (rnd(i * 31 + KD[k], j, 124) > pr) continue; p = place(k, C, i, j, at); if (p && !clear(p.x, p.z, k === 'yanardag' ? p.R : 420)) p = null; } }
    if (p) { p.id = 'y' + i + '_' + j; p.c = Math.cos(p.a); p.s = Math.sin(p.a); p.n = AD[p.k][Math.floor(rnd(i, j, 129) * 8)] + ' ' + SON[p.k]; } pois.set(key, p); return p;
  };
  const spread = (c, r, n = 6) => { let lo = c.h, hi = c.h; for (let a = 0; a < n; a++) { const h = raw(c.x + Math.cos(a * 6.283 / n) * r, c.z + Math.sin(a * 6.283 / n) * r).h; if (h < lo) lo = h; if (h > hi) hi = h; } return [lo, hi]; };
  function place(k, C, i, j, at) {
    if (k === 'yanardag') { const c = C.find(c => c.m === 0); if (!c) return null; const x = (i + .5) * PV + (at(1, 125) - .5) * 900, z = (j + .5) * PV + (at(2, 125) - .5) * 900, o = raw(x, z, true); if (o.m !== 0) return null; const R = 1900 + at(3, 125) * 500, b = Math.max(-60, Math.min(120, o.h - 40)); let mx = 0; for (let q = 0; q < 24; q++) mx = Math.max(mx, raw(x + Math.cos(q * 2.4) * R * (.1 + q * .022), z + Math.sin(q * 2.4) * R * (.1 + q * .022)).h); const H = Math.min(1240, Math.max(900 + at(4, 125) * 420, (mx - b) * 1.35 + 250)); return { k, x, z, a: 0, R, b, H, lv: b + H * .66, h: b + H * .8, f: at(5, 125) * 6.28 }; }
    let best = null, bs = 1e9; const cand = (c, a, h, s, e) => { if (s < bs) { bs = s; best = { k, x: c.x, z: c.z, a, h, ...e }; } };
    for (let q = 0; q < C.length; q++) { const c = C[q], a0 = Math.floor(at(q, 126) * 16) * Math.PI / 8; const wet = c.h < 1;
      if (k === 'viyaduk') { if (c.h > 1500) continue; for (let d = 0; d < 6; d++) { const a = d * Math.PI / 6, s = Math.sin(a), t = Math.cos(a), e1 = raw(c.x + s * 215, c.z + t * 215).h, e2 = raw(c.x - s * 215, c.z - t * 215).h, m = Math.max(c.h, 0), D = (e1 + e2) / 2, df = Math.abs(e1 - e2); if (df > 64 || Math.min(e1, e2) - m < 24) continue; const dp = Math.min(91, Math.max(40, D - c.h)); cand(c, a, D, df + Math.abs(D - m - 70) * .5, { dp }); } continue; }
      if (k === 'koy' || k === 'fener' || k === 'batik') { // kıyı ara: noktadan dışarı doğru yürü
        for (let d = 0; d < 8 && bs > 25; d++) { const s = Math.sin(d * .785 + a0), t = Math.cos(d * .785 + a0); let x = c.x, z = c.z, h = c.h; for (let g = 0; g < 9; g++) { const X = x + s * 130, Z = z + t * 130, H = raw(X, Z).h; if ((X / PV - i) < .09 || (X / PV - i) > .91 || (Z / PV - j) < .09 || (Z / PV - j) > .91) break; if ((h > 1) !== (H > 1)) { const l = h > 1 ? 1 : -1, sx = s * l, sz = t * l, f = Math.abs(h - 1) / (Math.abs(h - H) + .01), bx = x + s * 130 * f, bz = z + t * 130 * f; /* sx,sz: denize doğru */ const w1 = raw(bx + sx * 110, bz + sz * 110).h, w2 = raw(bx + sx * 240, bz + sz * 240).h, l1 = raw(bx - sx * 80, bz - sz * 80).h, l2 = raw(bx - sx * 170, bz - sz * 170).h; if (w1 < -1.5 && w2 < -2 && l1 > .5) { const a = Math.atan2(-sz, sx); if (k === 'koy') { const y1 = raw(bx + sz * 90, bz - sx * 90).h, y2 = raw(bx - sz * 90, bz + sx * 90).h; if (l2 < 60 && y1 < 45 && y2 < 45) cand({ x: bx - sx * 40, z: bz - sz * 40 }, a, 1.35, Math.abs(l1 - 6) + Math.abs(l2 - 10) * .4 + Math.abs(y1) * .3 + Math.abs(y2) * .3); } else if (k === 'fener') cand({ x: bx - sx * 8, z: bz - sz * 8 }, a + Math.PI / 2, Math.max(4.5, Math.min(34, l1 * .55)), 10 + l1 * .2); else cand({ x: bx + sx * 95, z: bz + sz * 95 }, a + Math.PI / 2 + .3, -3.4, Math.abs(w1 + 4)); } break; } x = X; z = Z; h = H; } } continue; }
      if (k === 'deniz_kalesi') { if (c.h < -9 && c.h > -95) { const [lo, hi] = spread(c, 160); if (hi < -6) cand(c, a0, -26, Math.abs(c.h + 26) + (hi - lo) * .2); } continue; } if (wet) continue;
      if (k === 'cami') { if (c.h < 60 || c.h > c.snow + 250) continue; const [lo, hi] = spread(c, 48); if (hi - lo < 66) cand(c, a0, (lo * 2 + c.h) / 3 + 46, 60 - (hi - lo), { py: 1 }); continue; }
      if (k === 'gozlemevi') { if (c.h < 260) continue; for (let g = 0, x = c.x, z = c.z, h = c.h; g < 7; g++) { let b = null; for (let d = 0; d < 6; d++) { const X = x + Math.cos(d * 1.047) * 120, Z = z + Math.sin(d * 1.047) * 120, H = raw(X, Z).h; if (H > h && Math.abs(X - (i + .5) * PV) < 2700 && Math.abs(Z - (j + .5) * PV) < 2700) { h = H; b = [X, Z]; } } if (!b) { c.x = x; c.z = z; c.h = h; break; }[x, z] = b; c.x = x; c.z = z; c.h = h; } let a = 0, lo = 1e9; for (let d = 0; d < 8; d++) { const h = raw(c.x + Math.cos(d * .785) * 150, c.z - Math.sin(d * .785) * 150).h; if (h < lo) { lo = h; a = d * .785; } } const [l2] = spread(c, 60); if (c.h - l2 < 75) cand(c, a, c.h - (c.h - l2) * .4, 400 - c.h * .3); continue; }
      const ok = { kale: c.h > 25 && c.h < 900 && c.arid < .6, antik: c.h > 12 && c.h < 600 && c.m !== 5, degirmen: c.farm > .3 && c.h > 6 && c.h < 500, maden: c.arid > .5 && c.h < 900, piramit: c.h > 8 && c.h < 700 && (c.arid > .5 || c.m === 0 || c.m === 1), senlik: c.farm > .25 && c.h > 5 && c.h < 500 }[k]; if (!ok) continue; const [lo, hi] = spread(c, 75), g = hi - lo; if (lo < 3 || g > (k === 'kale' ? 55 : 34)) continue; cand(c, a0, k === 'kale' ? (hi + c.h * 2) / 3 : (lo + hi + c.h) / 3, g - (k === 'kale' ? c.h * .02 : 0)); }
    return best;
  }
  W.poiAt = (x, z) => W.poi(Math.floor(x / PV), Math.floor(z / PV));
  W.base = p => p.k === 'deniz_kalesi' || p.k === 'batik' || p.k === 'yanardag' ? 0 : p.h; // modelin sıfır yüksekliği
  W.sample = function (x, z, step, full) {
    const s = W.siteAt(x, z), o = W.raw(x, z, step, full); o.pad = 0; o.lava = 0; if (step < 130) { const p = W.poiAt(x, z); if (p && !p.py) { const w = poiW(p, x, z, o, full); if (w > 0) o.pad = w; } else if (p && full && Math.hypot(p.x - x, p.z - z) < 62) o.pad = 1; }
    if (s) { const w = W.pad(s, x, z); if (w > 0) { o.h += (s.h - o.h) * w; o.pad = Math.max(w, o.pad); if (full) { o.forest *= 1 - ss(0, .5, w); o.farm *= 1 - ss(.3, .9, w); o.flow *= 1 - w; } } } return o;
  };
  W.height = (x, z) => W.sample(x, z, 4, false).h;
  W.forestMask = function (o, x, z, slope) {
    const n = gn(x / 1100, z / 1100, 60) + .55 * gn(x / 380, z / 380, 61) + .3 * gn(x / 120, z / 120, 62);
    return ss(.02, .22, n + (o.forest - .55) * 1.1 - ((o.pad || 0) > .02 ? 3 : 0)) * (o.forest > .05 ? 1 : 0) * ss(.85, .55, slope) * ss(5, 13, o.h) * ss(o.snow - 40, o.snow - 420, o.h) * (1 - ss(.25, .6, o.arid));
  };
  W.gn = gn; W.ss = ss; W.rnd = rnd; W.hash = hash; G.World = W;
})(self);
