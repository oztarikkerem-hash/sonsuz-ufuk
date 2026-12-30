// Eğitim kampı: hedefler, halkalar ve adım adım dersler
import * as THREE from 'three';
import { key } from './ui.js';
const W = window.World, V3 = THREE.Vector3, t = new V3(), cl = (x, a, b) => Math.max(a, Math.min(b, x));
const L = [
  { id: 'kalkis', n: 'İlk kalkış', d: 'Gaz ver, hızlan, burnu kaldır, 400 metreye tırman', from: 'us' },
  { id: 'manevra', n: 'Manevra halkaları', d: 'Kampın çevresindeki sekiz halkadan geç', from: 'hava' },
  { id: 'atis', n: 'Makineli atış', d: 'Panoları, ahşap uçakları ve balonları vur', from: 'hava' },
  { id: 'bomba', n: 'Bomba ve roket', d: 'Yer hedeflerini askı yüküyle yok et', from: 'hava', yuk: 3 },
  { id: 'savas', n: 'Hava savaşı', d: 'Önce ateş etmeyen, sonra ateş eden rakibi düşür', from: 'hava' },
  { id: 'inis', n: 'Piste iniş', d: 'Takım ve flap aç, piste konup dur', from: 'hava' },
  { id: 'gemi', n: 'Uçak gemisine iniş', d: 'Güvertedeki tele takıl', from: 'hava' },
];
const MISSIONS = [
  { id: 'mavi-hat', n: 'Mavi Hat Keşfi', d: 'Silahsız uçakla kıyı rotasındaki üç keşif kapısından geç ve uçak gemisine geri in.', type: 'recon', from: 'gemi', unarmed: true, route: 3, enemies: 1 },
  { id: 'sessiz-kacis', n: 'Sessiz Kaçış', d: 'Silahsızken iki avcıdan kaç, 75 saniye hayatta kal ve taşıyıcıya dön.', type: 'escape', from: 'gemi', unarmed: true, route: 1, enemies: 2, time: 75 },
  { id: 'konvoy-refakati', n: 'Konvoy Refakati', d: 'Kanat arkadaşlarınla düşmanları durdur; görev bitince taşıyıcıya güvenle in.', type: 'escort', from: 'gemi', allies: 2, enemies: 3 },
  { id: 'guverte-dogfayti', n: 'Güverte Düellosu', d: 'Uçak gemisinden kalk, müttefiklerinle dört düşman ası alt et ve tekrar güverteye in.', type: 'dogfight', from: 'gemi', allies: 2, enemies: 4 },
];
export class Camp {
  constructor(api) { Object.assign(this, api); this.T = []; this.on = null; this.hint = ''; }
  list() { return L; } missions() { return MISSIONS; } done() { try { return JSON.parse(localStorage.getItem('su3') || '{}'); } catch { return {}; } }
  loc(x, z) { const s = this.s; return [s.x + x * s.c + z * s.s, s.z - x * s.s + z * s.c]; }
  land(x, z) { for (let i = 0; i < 60; i++) { const a = i * 2.4, r = i * 26, [X, Z] = this.loc(x + Math.cos(a) * r, z + Math.sin(a) * r), h = W.height(X, Z); if (h < 3) continue; const g = Math.hypot(W.height(X + 8, Z) - h, W.height(X, Z + 8) - h) / 8; if (g < .16 + i * .006 && !this.T.some(q => Math.hypot(q.pos.x - X, q.pos.z - Z) < 40)) return new V3(X, h, Z); } return null; }
  put(k, pos, a = 0) { const D = { Hedef_Pano: [90, 4.6, 4.4], Hedef_Ucak: [120, 5, 2], Hedef_Tank: [260, 3.4, 1.4], Balon: [45, 5.6, 0], halka: [1, 27, 0] }[k]; let m; if (k === 'halka') { m = new THREE.Group(); const r = new THREE.Mesh(new THREE.TorusGeometry(27, .75, 10, 72), this.rm ??= new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.1, .16), transparent: true, opacity: .92 })); m.add(r); } else { m = this.ord[k].clone(); if (k === 'Balon') { const h = pos.y - W.height(pos.x, pos.z), c = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, h, 4), new THREE.MeshBasicMaterial({ color: 0x22262a })); c.position.y = -9.4 - (h - 9.4) / 2; c.scale.y = (h - 9.4) / h; m.add(c); } } m.rotation.y = a; this.g.scene.add(m); const o = { k, m, pos: pos.clone(), hp: D[0], mx: D[0], r: D[1], cy: D[2], a, b0: pos.y, v: 0 }; this.T.push(o); this.seat(o); return o; }
  seat(o) { o.m.position.set(o.pos.x - this.org.x, o.pos.y, o.pos.z - this.org.z); } shift() { this.T.forEach(o => this.seat(o)); }
  stop() { this.T.forEach(o => this.g.scene.remove(o.m)); this.T = []; this.on = null; this.hint = ''; this.mark = null; }
  lesson(id) { return L.find(l => l.id === id); }
  mission(id) { return MISSIONS.find(m => m.id === id); }
  start(id) {
    const G = this.G; this.s = W.site(0, 0); this.on = this.lesson(id) || this.mission(id); this.op = this.mission(id); this.st = 0; this.t0 = G.t; this.end = 0; this.k0 = 0; this.state = null; const P = G.P, s = this.s, air = (x, z, y, tx, tz) => { const [X, Z] = this.loc(x, z), [TX, TZ] = this.loc(tx, tz); P.pos.set(X, Math.max(y + s.h, W.height(X, Z) + 260), Z); const d = new V3(TX - X, 0, TZ - Z).normalize(); P.q.setFromUnitVectors(new V3(0, 0, 1), d); P.v.copy(d).multiplyScalar(110); P.axes(); this.look(d.x, d.y, d.z); };
    if (this.op) {
      const carrier = G.ships.find(q => q.k === 'carrier' && !q.dead);
      if (!carrier) { this.say('Görev başlatılamadı', 'Bu bölgede uçak gemisi bulunamadı'); this.finish(false); this.on = this.op = null; return; }
      this.state = { phase: 'launch', passed: 0, elapsed: 0, prev: P.pos.clone() };
      if (this.op.unarmed) {
        P.noWeapons = true;
        P.guns.forEach(q => { q.ammo = 0; });
        P.rk.forEach(q => { q.m.visible = false; });
        P.rk = [];
        P.weigh();
      }
      const fwd = new V3(Math.sin(carrier.h), 0, Math.cos(carrier.h)), right = new V3(fwd.z, 0, -fwd.x), count = this.op.route || 0;
      for (let i = 0; i < count; i++) {
        const d = 1700 + i * 2200, side = (i % 2 ? -1 : 1) * 450, pos = carrier.pos.clone().addScaledVector(fwd, d).addScaledVector(right, side);
        pos.y = Math.max(W.height(pos.x, pos.z) + 550, 650 + i * 80);
        this.put('halka', pos, Math.atan2(fwd.x, fwd.z));
      }
      for (let i = 0; i < this.op.allies; i++) this.spawn(0, P.id, 1200 + i * 180, .78);
      for (let i = 0; i < this.op.enemies; i++) { const e = this.spawn(1, this.foe(), 1900 + i * 240, .82 + Math.min(.15, i * .025)); e.skill = Math.max(e.skill, .78); }
      this.say(this.op.n, 'Kalkış için gaz ver. Müttefiklerin ve görev göstergesini takip et');
      return;
    }
    if (id === 'manevra') { const N = 8; for (let i = 0; i < N; i++) { const a = i / N * 6.283 + .4, R = 1500 + 260 * Math.sin(i * 2.1), [X, Z] = this.loc(-160 + Math.cos(a) * R, Math.sin(a) * R); const a2 = (i + .02) / N * 6.283 + .4, [X2, Z2] = this.loc(-160 + Math.cos(a2) * R, Math.sin(a2) * R); this.put('halka', new V3(X, Math.max(W.height(X, Z), s.h) + 230 + 95 * Math.sin(i * 1.7), Z), Math.atan2(X2 - X, Z2 - Z)); } air(-160 + 1500 * Math.cos(.15) , 1500 * Math.sin(.15) - 750, 260, -160 + 1500 * Math.cos(.4), 1500 * Math.sin(.4)); }
    if (id === 'atis') { for (const [k, x, z] of [['Hedef_Pano', -620, -300], ['Hedef_Pano', -660, 0], ['Hedef_Pano', -620, 300], ['Hedef_Ucak', -900, -160], ['Hedef_Ucak', -900, 160]]) { const p = this.land(x, z); if (p) this.put(k, p, k === 'Hedef_Pano' ? s.a - Math.PI / 2 : s.a + 1); } for (let i = 0; i < 4; i++) { const [X, Z] = this.loc(-900 - i * 260, -700 + i * 470); this.put('Balon', new V3(X, Math.max(W.height(X, Z), 0) + 210 + i * 35, Z), i); } air(900, 0, 420, -700, 0); }
    if (id === 'bomba') { for (const [k, x, z] of [['Hedef_Tank', -700, -200], ['Hedef_Tank', -760, -130], ['Hedef_Tank', -700, 60], ['Hedef_Ucak', -900, 220], ['Hedef_Ucak', -960, 320], ['Hedef_Tank', -1050, 0]]) { const p = this.land(x, z); if (p) this.put(k, p, s.a + x); } air(1300, 0, 520, -700, 0); }
    if (id === 'savas') { air(0, -1500, 700, 0, 1500); const e = this.spawn(1, this.foe(), 1500, 0); e.tame = 1; e.pos.y = P.pos.y + 60; }
    if (id === 'inis') { air(0, -3600, 330, 0, 0); P.thr = .5; P.v.multiplyScalar(.72); }
    if (id === 'gemi') { const c = G.ships.find(q => q.k === 'carrier'); if (c) { const h = c.h; P.pos.set(c.pos.x - Math.sin(h) * 3000, 260, c.pos.z - Math.cos(h) * 3000); const d = new V3(Math.sin(h), 0, Math.cos(h)); P.q.setFromUnitVectors(new V3(0, 0, 1), d); P.v.copy(d).multiplyScalar(78); P.axes(); P.thr = .5; this.look(d.x, 0, d.z); } }
    this.say(this.on.n, this.on.d);
  }
  shot(b, ox, oy, oz) { // mermi yolu ile hedef küresi
    if (!this.T.length || !b.o.player) return false; const dx = b.x - ox, dy = b.y - oy, dz = b.z - oz, l = dx * dx + dy * dy + dz * dz; for (const o of this.T) { if (o.k === 'halka' || o.hp <= 0) continue; const cx = o.pos.x - ox, cy = o.pos.y + o.cy - oy, cz = o.pos.z - oz, u = cl((cx * dx + cy * dy + cz * dz) / l, 0, 1), ex = cx - dx * u, ey = cy - dy * u, ez = cz - dz * u; if (ex * ex + ey * ey + ez * ez > o.r * o.r) continue; t.set(ox + dx * u, oy + dy * u, oz + dz * u); this.fx.chip(t, new V3(), 1, .5); this.fx.add(t.x, t.y, t.z, 0, 3, 0, .5, 2.4, .14, 9, 6, 2.4, 1, 1); this.G.hm = this.G.t; this.hurt(o, b.d); return true; } return false; }
  hurt(o, d) { if (o.hp <= 0) return; o.hp -= d; if (o.hp > 0) return; t.copy(o.pos); t.y += o.cy; if (o.k === 'Balon') { this.fx.boom(t, 1.6); o.v = -1; } else { this.fx.boom(t, .8); for (let i = 0; i < 26; i++) this.fx.chip(t, new V3(0, 6, 0), 1, .9, 14); o.m.visible = false; } this.snd.hit(600, .5 / (1 + this.G.P.pos.distanceTo(t) / 400), 1); this.G.score += 50; }
  near(p, r) { return this.T.some(o => o.k !== 'halka' && o.hp > 0 && o.pos.distanceToSquared(p) < (o.r + r) ** 2); }
  blast(c, R, D) { for (const o of this.T) if (o.k !== 'halka' && o.hp > 0) { const d = Math.max(0, o.pos.distanceTo(c) - o.r); if (d < R * 1.6) { this.hurt(o, D * (1 - d / (R * 1.6))); this.G.hm = this.G.t; } } }
  win() { if (this.end) return; const s = this.G.t - this.t0, D = this.done(), id = this.on.id; if (!D[id] || s < D[id]) D[id] = Math.round(s * 10) / 10; try { localStorage.setItem('su3', JSON.stringify(D)); } catch { } this.end = this.G.t; this.hint = 'Ders tamamlandı. ' + key('KeyP') + ': menü, ya da uçmaya devam et'; this.say('Ders tamamlandı', Math.round(s) + ' saniye'); this.mark = null; }
  complete() { if (this.end) return; const s = this.G.t - this.t0, D = this.done(); D[this.on.id] = Math.round(s * 10) / 10; try { localStorage.setItem('su3', JSON.stringify(D)); } catch { } this.end = this.G.t; this.finish(true); }
  missionUpdate(dt) {
    const G = this.G, P = G.P, S = this.state, M = this.op;
    if (!P || !S || this.end) return;
    const carrier = G.ships.find(q => q.k === 'carrier' && !q.dead);
    if (!carrier) { this.hint = 'Uçak gemisi kaybedildi; görev başarısız'; this.finish(false); return; }
    if (S.phase === 'launch') {
      this.hint = 'Uçak gemisinden kalkış yap';
      if (P.gnd) return;
      S.phase = 'outbound';
      this.say('Havalandın', M.type === 'recon' ? 'Keşif rotasındaki halkaları sırayla geç' : 'Hedefe ilerle; düşmanları ve hızını takip et');
    }
    const live = G.planes.filter(q => q.team === 1 && !q.dead && !q.gone);
    if (M.type === 'recon' || M.type === 'escape') {
      const rings = this.T.filter(q => q.k === 'halka' && q.hp > 0), ring = rings[0];
      if (ring) {
        this.mark = ring.pos;
        this.hint = M.type === 'recon' ? `Keşif noktası ${S.passed + 1}/${M.route}: halkadan geç` : 'İşaretli rotayı geç ve düşmanlardan kaç';
        const a = S.prev.clone().sub(ring.pos), b = P.pos.clone().sub(ring.pos), axial = a.x * Math.sin(ring.a) + a.z * Math.cos(ring.a), next = b.x * Math.sin(ring.a) + b.z * Math.cos(ring.a);
        if (Math.sign(axial) !== Math.sign(next) && Math.abs(axial) < 48 && Math.abs(next) < 48 && b.length() < 48) {
          ring.hp = 0; ring.m.visible = false; S.passed++; this.say('Keşif noktası tamam', `${S.passed}/${M.route}`);
        }
      } else if (M.type === 'recon') {
        S.phase = 'return'; this.mark = carrier.pos; this.hint = 'Keşif tamamlandı; uçak gemisine dön ve güverteye in';
      } else if (S.phase === 'outbound') {
        S.phase = 'evade'; S.elapsed = 0; this.mark = null;
      } else if (S.phase === 'evade') {
        S.elapsed += dt; this.hint = `Düşmanlardan kaç: ${Math.ceil(M.time - S.elapsed)} sn`;
        if (S.elapsed >= M.time) { S.phase = 'return'; this.mark = carrier.pos; this.say('Takip atlatıldı', 'Uçak gemisine dön ve güverteye in'); }
      }
      if (live.length && M.type === 'recon') this.hint += ` · ${live.length} düşman yakında`;
    } else if (S.phase === 'outbound') {
      this.hint = live.length ? `Hava sahasını temizle: ${live.length} düşman kaldı` : 'Hava sahası temiz; uçak gemisine dön';
      if (!live.length) { S.phase = 'return'; this.mark = carrier.pos; this.say('Hava sahası temiz', 'Uçak gemisine dön ve güverteye in'); }
      else this.mark = live.reduce((a, b) => a.pos.distanceTo(P.pos) < b.pos.distanceTo(P.pos) ? a : b).pos;
    } else if (S.phase === 'return') {
      this.mark = carrier.pos; this.hint = 'Uçak gemisine dön, tele takıl ve güvertede dur';
    }
    if (S.phase === 'return' && P.gnd && P.S?.t === 'deck' && Math.abs(P.vf) < .6 && P.thr < .08) this.complete();
    S.prev.copy(P.pos);
  }
  update(dt) {
    const G = this.G, P = G.P; for (const o of this.T) { if (o.k === 'Balon') { if (o.hp > 0) { o.pos.y = o.b0 + Math.sin(G.t * .6 + o.a) * 2.5; o.m.rotation.y = o.a + Math.sin(G.t * .2 + o.a) * .3; } else if (o.m.visible) { o.v -= 6 * dt; o.pos.y += o.v * dt; o.m.rotation.x += dt * .5; this.fx.fire(t.copy(o.pos), new V3(0, o.v, 0), 2.4); this.fx.smoke(t, new V3(), 1, 2, 4); if (o.pos.y < Math.max(0, W.height(o.pos.x, o.pos.z))) o.m.visible = false; } } if (o.k === 'halka' || o.k === 'Balon') this.seat(o); }
    if (!this.on || !P || this.end) return; if (this.op) { this.missionUpdate(dt); return; } const id = this.on.id, live = this.T.filter(o => o.hp > 0), nx = () => live.sort((a, b) => a.pos.distanceTo(P.pos) - b.pos.distanceTo(P.pos))[0]; if (P.dead) { this.hint = 'Düştün. Ders baştan başlıyor'; this.mark = null; return; }
    if (id === 'kalkis') { const st = this.st; if (st === 0) { this.hint = key('KeyW') + ' tuşuna basılı tut: gazı tam aç'; if (P.thr > .9) this.st = 1; } else if (st === 1) { this.hint = 'Pistte düz kal. Fare ya da ' + key('KeyA') + ' / ' + key('KeyD') + ' ile yön ver'; if (P.V > (P.Vs || 45) * .92) this.st = 2; } else if (st === 2) { this.hint = 'Fareyi hafifçe yukarı it: burnu kaldır'; if (P.agl > 40 && !P.gnd) this.st = 3; } else { this.hint = 'İniş takımı toplanıyor. 400 metreye tırman'; if (P.agl > 400) this.win(); } }
    if (id === 'manevra') { const o = this.T.find(q => q.hp > 0); if (!o) { this.win(); return; } this.mark = o.pos; this.hint = 'Halka ' + (9 - live.length) + ' / 8: ortasından geç'; for (const q of this.T) q.m.scale.setScalar(q === o ? 1 + .04 * Math.sin(G.t * 5) : .8); const d = t.copy(P.pos).sub(o.pos), ax = d.x * Math.sin(o.a) + d.z * Math.cos(o.a), rr = Math.sqrt(Math.max(0, d.lengthSq() - ax * ax)); if (o.px !== undefined && Math.sign(ax) !== Math.sign(o.px) && Math.abs(ax) < 60) { if (rr < 28) { o.hp = 0; o.m.visible = false; this.snd.hit(2400, .5, .5, 6); this.say('Halka geçildi', ''); G.score += 20; } else this.say('Iska', 'Dönüp yeniden dene'); } o.px = ax; }
    if (id === 'atis' || id === 'bomba') { const o = nx(); if (!o) { this.win(); return; } this.mark = t.copy(o.pos).setY(o.pos.y + o.cy).clone(); this.hint = id === 'atis' ? 'Kalan hedef: ' + live.length + '. Artıyı hedefe getir, sol tıkla ateş et' : 'Kalan hedef: ' + live.length + '. Roket: ' + key('KeyR') + ', bomba: ' + key('KeyX') + '. Bombayı hedefin biraz önünde bırak'; if (id === 'bomba' && !P.rk.length && !G.ord.length) { if ((this.k0 += dt) > 4) { this.k0 = 0; P.arm(); this.say('Yük yenilendi', ''); } } }
    if (id === 'savas') { const e = G.planes.filter(q => q.team === 1 && !q.dead); if (e.length) { this.mark = null; this.hint = this.st ? 'Sarı daireye nişan al: hedefin gideceği yer orası' : 'Rakibin arkasına geç. Sarı daire önleme noktasıdır'; } else if (!this.st) { this.st = 1; const q = this.spawn(1, this.foe(), 2200, .15); q.tame = 0; this.say('İkinci rakip', 'Bu kez karşılık veriyor'); } else this.win(); }
    if (id === 'inis' || id === 'gemi') { const c = id === 'gemi' ? G.ships.find(q => q.k === 'carrier') : null, tp = c ? new V3(c.pos.x - Math.sin(c.h) * 78, 18, c.pos.z - Math.cos(c.h) * 78) : (() => { const [X, Z] = this.loc(0, -440); return new V3(X, this.s.h + 1, Z); })(); this.mark = P.gnd ? null : tp; const d = tp.distanceTo(P.pos), gl = Math.atan2(P.pos.y - tp.y, Math.hypot(P.pos.x - tp.x, P.pos.z - tp.z)) * 57.3; if (P.gnd) { this.hint = 'Gazı kes, ' + key('KeyB') + ' ile fren yap, tam dur'; if (Math.abs(P.vf) < .6 && P.S && (c ? P.S.t === 'deck' : P.S.t === 'pist' || P.S.t === 'us')) this.win(); } else if (P.gd) this.hint = key('KeyG') + ': iniş takımını aç, ' + key('KeyF') + ': flap'; else if (P.V > 62) this.hint = 'Gazı azalt: hız ' + Math.round(P.V * 3.6) + ', hedef 190 km/sa'; else if (P.V < 42 && P.agl > 10) this.hint = 'Çok yavaş: gaz ver'; else this.hint = d < 250 ? 'Gazı kes, burnu hafif yukarıda tut' : gl > 6.5 ? 'Yüksektesin, alçal' : gl < 2.2 ? 'Alçaktasın, gaz ver' : 'Süzülüş iyi, işarete doğru gel'; }
  }
}
