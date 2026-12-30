// Tessendorf FFT okyanusu: JONSWAP spektrumu, 3 kademe, köpük birikimi (Jacobian)
const N = 128, L = [720, 131, 23], CUT = [[0, 2 * Math.PI / 131 * 5], [2 * Math.PI / 131 * 5, 2 * Math.PI / 23 * 5], [2 * Math.PI / 23 * 5, 1e9]], g = 9.81; let C = [], wind = 11, dir = .7, seed = 1;
const R = () => { seed = (Math.imul(seed, 1664525) + 1013904223) | 0; return (seed >>> 0) / 4294967296; }, gs = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(6.2831853 * R());
const rev = new Uint8Array(N), cw = new Float64Array(N / 2), sw = new Float64Array(N / 2); for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < 7; b++) if (i >> b & 1) r |= 64 >> b; rev[i] = r; } for (let i = 0; i < N / 2; i++) { cw[i] = Math.cos(2 * Math.PI * i / N); sw[i] = Math.sin(2 * Math.PI * i / N); }
function fft1(re, im, o, s) { for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { const a = o + i * s, b = o + j * s; let t = re[a]; re[a] = re[b]; re[b] = t; t = im[a]; im[a] = im[b]; im[b] = t; } }
  for (let m = 2; m <= N; m <<= 1) { const h = m >> 1, q = N / m; for (let k = 0; k < h; k++) { const c = cw[k * q], d = sw[k * q]; for (let i = k; i < N; i += m) { const a = o + i * s, b = o + (i + h) * s, x = re[b] * c - im[b] * d, y = re[b] * d + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } } }
function fft2(re, im) { for (let y = 0; y < N; y++) fft1(re, im, y * N, 1); for (let x = 0; x < N; x++) fft1(re, im, x, N); }
function init() {
  C = []; const F = 180000, wp = 22 * Math.pow(g * g / (wind * F), 1 / 3), al = .076 * Math.pow(wind * wind / (F * g), .22);
  for (let c = 0; c < 3; c++) { seed = 77 + c * 13; const dk = 2 * Math.PI / L[c], h0 = new Float32Array(N * N * 4), w = new Float32Array(N * N), kx = new Float32Array(N * N), kz = new Float32Array(N * N), tr = new Float32Array(N * N), ti = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, a = (x < N / 2 ? x : x - N) * dk, b = (y < N / 2 ? y : y - N) * dk, k = Math.hypot(a, b); kx[i] = a; kz[i] = b; w[i] = Math.sqrt(g * k); let A = 0; if (k > CUT[c][0] && k <= CUT[c][1] && k > 1e-6) { const om = w[i], sg = om <= wp ? .07 : .09, r = Math.exp(-((om - wp) ** 2) / (2 * sg * sg * wp * wp)), S = al * g * g / om ** 5 * Math.exp(-1.25 * (wp / om) ** 4) * Math.pow(3.3, r), th = Math.atan2(b, a) - dir, ct = Math.cos(th), D = (ct > 0 ? ct * ct : ct * ct * .06) * .64; A = Math.sqrt(2 * S * D * (g / (2 * om)) / k * dk * dk) * Math.exp(-k * k * .0004) * AMP; } tr[i] = gs() * A * .7071; ti[i] = gs() * A * .7071; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, j = ((N - y) % N) * N + (N - x) % N; h0[i * 4] = tr[i]; h0[i * 4 + 1] = ti[i]; h0[i * 4 + 2] = tr[j]; h0[i * 4 + 3] = -ti[j]; }
    C.push({ h0, w, kx, kz, foam: new Float32Array(N * N), re: [0, 1, 2, 3].map(() => new Float32Array(N * N)), im: [0, 1, 2, 3].map(() => new Float32Array(N * N)) }); }
}
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer); function half(v) { f32[0] = v; const x = u32[0], s = (x >>> 16) & 0x8000, e = ((x >>> 23) & 255) - 112; if (e <= 0) return s; if (e > 30) return s | 0x7bff; return s | (e << 10) | ((x & 0x7fffff) >>> 13); }
const CH = 1.22; let AMP = .8; let last = 0;
function step(t) {
  const dt = Math.min(.1, Math.max(0, t - last)); last = t; const out = [], tr = [];
  for (let c = 0; c < 3; c++) { const q = C[c], [r0, r1, r2, r3] = q.re, [i0, i1, i2, i3] = q.im;
    for (let i = 0; i < N * N; i++) { const w = q.w[i] * t, co = Math.cos(w), s = Math.sin(w), a = q.h0[i * 4], b = q.h0[i * 4 + 1], d = q.h0[i * 4 + 2], e = q.h0[i * 4 + 3], hr = a * co + b * s + d * co - e * s, hi = b * co - a * s + e * co + d * s, kx = q.kx[i], kz = q.kz[i], k = Math.hypot(kx, kz) || 1, ux = kx / k, uz = kz / k;
      // Dx=-i ux h, Dz=-i uz h ; iki gerçel alanı tek karmaşık FFT'de taşı
      r0[i] = hr; i0[i] = hi; const dxr = hi * ux, dxi = -hr * ux, dzr = hi * uz, dzi = -hr * uz; r1[i] = dxr - dzi; i1[i] = dxi + dzr; const sxr = -hi * kx, sxi = hr * kx, szr = -hi * kz, szi = hr * kz; r2[i] = sxr - szi; i2[i] = sxi + szr; const xx = kx * ux, zz = kz * uz; r3[i] = hr * xx - hi * zz; i3[i] = hi * xx + hr * zz; }
    for (let f = 0; f < 4; f++) fft2(q.re[f], q.im[f]);
    const D = new Uint16Array(N * N * 4), S = new Uint16Array(N * N * 4), dec = Math.exp(-dt * (c === 0 ? .22 : .5)), hh = c < 2 ? new Float32Array(N * N * 3) : null;
    for (let i = 0; i < N * N; i++) { const J = (1 - CH * r3[i]) * (1 - CH * i3[i]); let fo = q.foam[i] * dec; const add = Math.max(0, Math.min(1, ((c === 0 ? .70 : .56) - J) * 2.4)); if (add > fo) fo = add; q.foam[i] = fo; if (hh) { hh[i] = r0[i]; hh[i + N * N] = -r1[i] * CH; hh[i + 2 * N * N] = -i1[i] * CH; } D[i * 4] = half(-r1[i] * CH); D[i * 4 + 1] = half(r0[i]); D[i * 4 + 2] = half(-i1[i] * CH); D[i * 4 + 3] = half(fo); S[i * 4] = half(r2[i]); S[i * 4 + 1] = half(i2[i]); S[i * 4 + 2] = half(r2[i] * r2[i] + i2[i] * i2[i]); S[i * 4 + 3] = half(J); }
    out.push({ D, S, hh }); tr.push(D.buffer, S.buffer); if (hh) tr.push(hh.buffer); }
  postMessage({ out, t }, tr);
}
onmessage = e => { if (e.data.st !== undefined) { const f = C.map(c => c.foam); [wind, AMP] = [[6.5, .62], [11.5, .80], [17.5, 1.12]][e.data.st]; init(); f.forEach((x, i) => { C[i].foam = x; }); } if (e.data.t !== undefined) step(e.data.t); };
