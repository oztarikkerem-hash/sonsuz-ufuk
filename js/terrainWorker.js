importScripts('world.js');
const W = self.World; let sun = [0, 1, 0];
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
function half(v) { f32[0] = v; const x = u32[0], s = (x >>> 16) & 0x8000, e = ((x >>> 23) & 255) - 112, m = x & 0x7fffff; if (e <= 0) return s; if (e > 30) return s | 0x7bff; return s | (e << 10) | (m >>> 13); }
function shadowAt(x, h, z) { // güneşe doğru yürüyüp dağ gölgesini bulur
  if (sun[1] > .95) return 1; const hl = Math.hypot(sun[0], sun[2]), dx = sun[0] / hl, dz = sun[2] / hl, ty = sun[1] / hl; let r = 1, d = 45;
  for (let i = 0; i < 13; i++) { const g = W.sample(x + dx * d, z + dz * d, 200, false).h, c = (h + 6 + ty * d - g) / (d * .055 + 4); if (c < r) r = c; if (r <= -.6) return 0; d *= 1.48; if (h + ty * d > 3600) break; }
  return Math.max(0, Math.min(1, r * .625 + .375));
}
function chunk(j) {
  const n = j.res, st = j.size / n, B = n + 3, H = new Float32Array(B * B), A = new Array(7); for (let k = 0; k < 7; k++) A[k] = new Float32Array(B * B);
  for (let z = 0; z < B; z++) for (let x = 0; x < B; x++) { const i = z * B + x, X = j.x + (x - 1) * st, Z = j.z + (z - 1) * st, inn = x > 0 && z > 0 && x < B - 1 && z < B - 1, o = W.sample(X, Z, st, inn); H[i] = o.h; if (inn) { A[0][i] = o.flow; A[1][i] = o.arid; A[2][i] = o.snow; A[3][i] = o.forest; A[4][i] = o.farm; A[5][i] = o.pad; A[6][i] = o.lava; } }
  const V = (n + 1) * (n + 1), S = 4 * n, P = new Float32Array((V + S) * 3), NN = new Int8Array((V + S) * 4), A1 = new Uint8Array((V + S) * 4), A2 = new Uint8Array((V + S) * 4), hs = Math.max(4, n >> 1), sh = new Float32Array((hs + 1) * (hs + 1)); let lo = 1e9, hi = -1e9;
  for (let z = 0; z <= hs; z++) for (let x = 0; x <= hs; x++) { const gx = Math.round(x * n / hs), gz = Math.round(z * n / hs); sh[z * (hs + 1) + x] = shadowAt(j.x + gx * st, Math.max(0, H[(gz + 1) * B + gx + 1]), j.z + gz * st); }
  const tmp = { h: 0, forest: 0, snow: 0, arid: 0, pad: 0 };
  for (let z = 0; z <= n; z++) for (let x = 0; x <= n; x++) {
    const v = z * (n + 1) + x, i = (z + 1) * B + x + 1, h = H[i]; if (h < lo) lo = h; if (h > hi) hi = h; P[v * 3] = x * st; P[v * 3 + 1] = h; P[v * 3 + 2] = z * st;
    const gx = (H[i + 1] - H[i - 1]) / (2 * st), gz = (H[i + B] - H[i - B]) / (2 * st), l = 127 / Math.sqrt(1 + gx * gx + gz * gz); NN[v * 4] = -gx * l; NN[v * 4 + 1] = l; NN[v * 4 + 2] = -gz * l;
    tmp.h = h; tmp.forest = A[3][i]; tmp.snow = A[2][i]; tmp.arid = A[1][i]; tmp.pad = A[5][i]; const slope = Math.hypot(gx, gz);
    A1[v * 4] = A[0][i] * 255; A1[v * 4 + 1] = A[1][i] * 255; A1[v * 4 + 2] = A[2][i] / 4000 * 255; A1[v * 4 + 3] = W.forestMask(tmp, j.x + x * st, j.z + z * st, slope) * 255;
    const q = x * hs / n, w = z * hs / n, X = Math.min(hs - 1, q | 0), Z = Math.min(hs - 1, w | 0), a = q - X, b = w - Z, o = Z * (hs + 1) + X; const s = (sh[o] * (1 - a) + sh[o + 1] * a) * (1 - b) + (sh[o + hs + 1] * (1 - a) + sh[o + hs + 2] * a) * b;
    const x0 = Math.max(0, x - 3), x1 = Math.min(n + 2, x + 5), z0 = Math.max(0, z - 3), z1 = Math.min(n + 2, z + 5), av = (H[(z + 1) * B + x0] + H[(z + 1) * B + x1] + H[z0 * B + x + 1] + H[z1 * B + x + 1]) / 4;
    A2[v * 4] = A[4][i] * 255; A2[v * 4 + 1] = s * 255; A2[v * 4 + 2] = Math.max(.35, Math.min(1, 1 - (av - h) / (st * 4 + 20) * .9)) * 255; A2[v * 4 + 3] = A[6][i] * 255;
  }
  let v = V; const drop = st * 2.2 + 3, put = i => { P[v * 3] = P[i * 3]; P[v * 3 + 1] = P[i * 3 + 1] - drop; P[v * 3 + 2] = P[i * 3 + 2]; for (let c = 0; c < 4; c++) { NN[v * 4 + c] = NN[i * 4 + c]; A1[v * 4 + c] = A1[i * 4 + c]; A2[v * 4 + c] = A2[i * 4 + c]; } v++; };
  for (let k = 0; k < n; k++) put(k); for (let k = 0; k < n; k++) put(k * (n + 1) + n); for (let k = 0; k < n; k++) put(n * (n + 1) + n - k); for (let k = 0; k < n; k++) put((n - k) * (n + 1));
  postMessage({ t: 'chunk', key: j.key, P, NN, A1, A2, lo, hi }, [P.buffer, NN.buffer, A1.buffer, A2.buffer]);
}
function trees(j) { // ağaçlar ve köyler
  const T = [[], [], [], [], [], [], [], [], []], st = 17, n = Math.floor(j.size / st);
  for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) {
    const gx = Math.round(j.x / st) + a, gz = Math.round(j.z / st) + b, X = (gx + W.rnd(gx, gz, 70)) * st, Z = (gz + W.rnd(gx, gz, 71)) * st, o = W.sample(X, Z, 8, true), h = o.h; if (h < 2.5 || h > o.snow) continue;
    const F_ = { forest: o.forest, snow: o.snow, arid: o.arid, pad: o.pad, m: o.m }; const r = W.rnd(gx, gz, 72), hx = W.sample(X + 6, Z, 8, false).h; const sl = Math.abs(hx - h) / 6; Object.assign(o, F_); o.h = h; if (o.pad > .6) continue;
    if (sl > .5 && !((gx ^ gz) & 1) && o.pad < .02 && o.lava < .2) { const qx = (hx - h) / 6, qz = (W.sample(X, Z + 6, 8, false).h - h) / 6, sm = Math.hypot(qx, qz); if (sm > .8 && W.rnd(gx, gz, 77) < Math.min(.8, (sm - .70) * 1.7)) { const s = (.55 + .75 * W.rnd(gx, gz, 78)) * Math.min(1.25, .65 + sm * .35), nx = -qx / sm, nz = -qz / sm; T[8].push(X - j.x - nx * 2.6 * s, h - 2.2 * s, Z - j.z - nz * 2.6 * s, s, Math.atan2(nx, nz) + (W.rnd(gx, gz, 79) - .5) * .7, Math.max(0, .95 - Math.atan(sm)) * .8); } }
    const f = W.forestMask(o, X, Z, sl), sc = .8 + .7 * W.rnd(gx, gz, 73);
    const r2 = W.rnd(gx, gz, 74), wet = h < 9; if (r2 < (sl > .55 ? .30 : sl > .3 ? .10 : o.arid > .5 ? .05 : .012) && !(o.pad > .02)) T[r2 < .003 || (sl > .55 && r2 < .06) ? 6 + (gx & 1) : 5].push(X - j.x + 5, W.sample(X + 5, Z + 4, 8, false).h, Z - j.z + 4, .5 + 1.5 * W.rnd(gx, gz, 75) * (sl > .5 ? 1.5 : 1)); else if (o.arid < .45 && !wet && sl < .8 && r2 > (f > .05 ? .45 : .93)) T[4].push(X - j.x - 5, W.sample(X - 5, Z + 5, 8, false).h - .1, Z - j.z + 5, .7 + .9 * W.rnd(gx, gz, 76));
    Object.assign(o, F_); if (h < 16 && sl < .3 && (o.m === 0 || o.m === 1)) { if (r < .22) T[2].push(X - j.x, h, Z - j.z, sc * .95); }
    else if (f > .12 && r < f * .98) T[h > o.snow - 750 || o.m === 2 || o.m === 5 ? 1 : 0].push(X - j.x, h - .3, Z - j.z, sc * 1.25);
    else if (r < .012 && sl < .5 && o.arid < .5) T[0].push(X - j.x, h - .3, Z - j.z, sc);
  }
  const V = 2600, ci = Math.floor((j.x + j.size / 2) / V), cj = Math.floor((j.z + j.size / 2) / V);
  for (let b = cj - 1; b <= cj + 1; b++) for (let a = ci - 1; a <= ci + 1; a++) {
    if (W.rnd(a, b, 80) > .6) continue; const cx = (a + .2 + .6 * W.rnd(a, b, 81)) * V, cz = (b + .2 + .6 * W.rnd(a, b, 82)) * V, c = W.sample(cx, cz, 20, true); if (c.pad > .02 || c.farm < .3 || c.h < 6 || c.arid > .5 || c.h > 700) continue; const num = 10 + W.rnd(a, b, 83) * 26, an = W.rnd(a, b, 84) * 3;
    for (let k = 0; k < num; k++) { const u = (k % 6 - 2.5) * 30 + (W.rnd(a * 99 + k, b, 85) - .5) * 14, v = (Math.floor(k / 6) - 2.5) * 34 + (W.rnd(a * 99 + k, b, 86) - .5) * 14, X = cx + u * Math.cos(an) - v * Math.sin(an), Z = cz + u * Math.sin(an) + v * Math.cos(an); if (X < j.x || Z < j.z || X >= j.x + j.size || Z >= j.z + j.size) continue; const q0 = W.sample(X, Z, 8, false), h = q0.h, pd = q0.pad, h2 = W.sample(X + 7, Z, 8, false).h; if (pd < .02 && h > 4 && Math.abs(h - h2) < 2.4) T[3].push(X - j.x, Math.min(h, h2) - .4, Z - j.z, 1 + .35 * W.rnd(k, a, 87)); }
  }
  const L = T.map(t => new Float32Array(t)); postMessage({ t: 'trees', key: j.key, L }, L.map(l => l.buffer));
}
function grass(j) { // kameranın çevresindeki çimen
  const L = [], n = Math.round(j.size / j.st); for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const gx = Math.round(j.x / j.st) + a, gz = Math.round(j.z / j.st) + b, X = (gx + W.rnd(gx, gz, 170)) * j.st, Z = (gz + W.rnd(gx, gz, 171)) * j.st, o = W.sample(X, Z, 4, true), h = o.h; if (h < 3.5 || h > o.snow - 60 || o.arid > .4 || o.lava > .1) continue; const s = W.siteAt(X, Z); let k = 1; if (o.pad > .3) { const ps = s ? W.pad(s, X, Z) : 0; if (ps < .3) { const p = W.poiAt(X, Z); if (o.pad > .97 && p && /koy|antik|piramit|gozlemevi|cami/.test(p.k)) continue; } else { const [u] = W.local(s, X, Z); if (u > -31 && u < 330) continue; k = .6; } } const f = o.farm, sl = Math.abs(W.sample(X + 2, Z, 4, false).h - h) / 2; if (sl > .42) continue; const c = W.gn(X / 38, Z / 38, 172); if (W.rnd(gx, gz, 173) > .62 + c * .7) continue; L.push(X - j.x, h - .04, Z - j.z, k * (.75 + .8 * W.rnd(gx, gz, 174)) * (1 + c * .5)); }
  const A = new Float32Array(L); postMessage({ t: 'grass', key: j.key, L: A }, [A.buffer]);
}
function sea(j) { const n = j.n, D = new Uint16Array(n * n), s = j.size / n; for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) D[z * n + x] = half(Math.max(-120, Math.min(60, W.sample(j.x + (x + .5) * s, j.z + (z + .5) * s, Math.max(4, s * .7), false).h))); postMessage({ t: 'sea', key: j.key, D, x: j.x, z: j.z, size: j.size, lv: j.lv }, [D.buffer]); }
onmessage = e => { const j = e.data; if (j.t === 'init') { W.maps = j.maps; sun = j.sun; } else if (j.t === 'sun') sun = j.sun; else if (j.t === 'chunk') chunk(j); else if (j.t === 'trees') trees(j); else if (j.t === 'grass') grass(j); else if (j.t === 'sea') sea(j); };
