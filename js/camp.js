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
  { id: 'mavi-hat', n: 'Mavi Hat: Kıyıdaki Sessizlik', role: 'Silahsız keşif', difficulty: 'Orta', d: 'Düşman kıyısının üç sektöründe istihbarat topla, devriyeden sıyrıl ve taşıyıcıya dön.', brief: 'Operasyon Mavi Hat. Fırtına kıyı radarlarını susturdu; çıkarma filosu karanlıkta ilerlemek zorunda. Silahsız uçağınla üç ayrı sektörde alçak irtifa keşfi yap. Telsizden her raporu geç, düşman devriyesi yaklaşınca rotanı boz ve veriyi gemiye ulaştır.', tasks: ['Uçak gemisinden gece devriyesine kalk', 'Üç keşif sektöründe 12 saniye istihbarat topla', 'Düşman önlemesinden kaç ve güverteye in'], type: 'recon', routeLabel: 'Keşif sektörü', routePattern: 'arc', routeTurn: -.24, routeStart: 4300, routeGap: 3900, scanSeconds: 12, from: 'gemi', unarmed: true, route: 3, pursuers: 2, skill: .7 },
  { id: 'sessiz-kacis', n: 'Sessiz Kaçış: Karanlık Sular', role: 'Silahsız kaçış', difficulty: 'Zor', d: 'Düşman hava sahasından üç sektörü aş, 90 saniyelik önlemeyi atlat ve gemiye dön.', brief: 'Kod adı Sessiz Kaçış. Keşif uçağın düşman radarında; iki avcı seni kıyıya sıkıştırmaya çalışıyor. Silahsızsın. Sektörleri sırayla geç, hız ve irtifayla takipçilerin atış hattını boz, sonrasında telsiz sessizliğini koruyarak taşıyıcıya dön.', tasks: ['Taşıyıcıdan kalk ve takipçileri üzerine çek', 'Üç kaçış sektörünü sırayla aş', '90 saniye önlemeyi atlatıp güverteye in'], type: 'escape', routeLabel: 'Kaçış sektörü', routePattern: 'zigzag', routeTurn: .35, routeStart: 3600, routeGap: 3500, from: 'gemi', unarmed: true, route: 3, time: 90, pursuers: 2, skill: .77 },
  { id: 'safak-kuryesi', n: 'Şafak Kuryesi: Kayıp Frekans', role: 'Silahsız intikal / istihbarat', difficulty: 'Zor', d: 'Dört telsiz sektöründe şifreli sinyali bul, düşman devriyesinden sıyrılıp gemiye dön.', brief: 'Öncü filonun son mesajı yarıda kesildi. Şifre anahtarı sende; kıyı boyunca dört röleyi sırayla dinleyip sinyalin kaynağını belirle. Her bölgede telsiz raporu tamamlanana kadar kal. Son sinyal düşman sahasının içinden geliyor; silahsız uçağınla geri çık.', tasks: ['Şafak öncesi uçak gemisinden kalk', 'Dört röle sektöründe 10 saniyelik dinleme yap', 'Önleme kolunu atlat ve şifre anahtarıyla geri in'], type: 'recon', routeLabel: 'Telsiz rölesi', routePattern: 'zigzag', routeTurn: -.48, routeStart: 3900, routeGap: 3500, scanSeconds: 10, from: 'gemi', unarmed: true, route: 4, pursuers: 2, skill: .72 },
  { id: 'ada-kurtarma', n: 'Ada Kurtarma: Son Sinyal', role: 'Silahsız arama-kurtarma', difficulty: 'Zor', d: 'Üç arama sahasını tara, kurtarma sinyalini doğrula, takipçileri atlat ve gemiye dön.', brief: 'Operasyon Son Sinyal. Ada gerisinden zayıf bir imdat çağrısı alındı; konum belirsiz ve düşman devriyesi bölgede. Üç arama sahasını sırayla tarayıp sinyali doğrula. Son bölgede bir dakika boyunca önlemeden kurtul, ardından alçak irtifadan ayrılıp taşıyıcıya dön.', tasks: ['Üç arama sahasında 14 saniye tarama yap', 'Bir dakika boyunca düşman önlemesinden kaç', 'Taşıyıcıya dön ve güvertede dur'], type: 'escape', routeLabel: 'Arama sahası', routePattern: 'arc', routeTurn: .52, routeStart: 4200, routeGap: 3800, scanSeconds: 14, from: 'gemi', unarmed: true, route: 3, time: 60, pursuers: 2, skill: .76 },
  { id: 'konvoy-refakati', n: 'Operasyon Demir Hat', role: 'Konvoy eskortu / hava savunması', difficulty: 'Zor', d: 'Konvoyun rotasını doğrula, saldırı kollarını üç aşamada püskürt ve müttefikleri sağ getir.', brief: 'Operasyon Demir Hat. İkmal konvoyu adalar arasındaki geçitte mahsur kaldı. İki kanat arkadaşınla önce yaklaşma sektörlerini tarayın; ardından bombardıman uçakları ve önleyiciler dalgalar halinde saldıracak. Konvoyu korurken eskort kolundan en az bir uçağı sağ tut ve taşıyıcıya dön.', tasks: ['İki yaklaşma sektöründe 7 saniye keşif yap', 'Üç düşman saldırı dalgasını durdur', 'Konvoyu ve en az bir kanat arkadaşını koru'], type: 'escort', routeLabel: 'Konvoy sektörü', routePattern: 'arc', routeStart: 4200, routeGap: 3600, scanSeconds: 7, from: 'gemi', route: 2, allies: 2, waves: [{ count: 2, skill: .66 }, { count: 3, skill: .72 }, { count: 3, skill: .78 }] },
  { id: 'dis-hat', n: 'Operasyon Dış Hat', role: 'Önleme / çok dalgalı savunma', difficulty: 'Zor', d: 'Radar temaslarını doğrula, üç takviye dalgasını karşıla ve dost devriyeyi kaybetmeden dön.', brief: 'Radar, taşıyıcı grubuna yaklaşan düşman filosunu üç ayrı kolda tespit etti. İlk temaslar keşif uçağı gibi görünüyor; son dalgada ağır önleyiciler gelecek. Kanat arkadaşınla temas noktalarını doğrula, irtifa ve mühimmatını yönet, sonra güverteye dön.', tasks: ['İki radar sektörünü sırayla doğrula', 'Üç dalgada dokuz düşman uçağını durdur', 'Dost devriye uçağını koruyarak taşıyıcıya in'], type: 'escort', routeLabel: 'Radar sektörü', routePattern: 'zigzag', routeStart: 4000, routeGap: 3600, scanSeconds: 6, from: 'gemi', route: 2, allies: 1, waves: [{ count: 2, skill: .76 }, { count: 3, skill: .82 }, { count: 4, skill: .87 }] },
  { id: 'kanat-kanada', n: 'Kanat Kanada: Temas Hattı', role: 'Müttefiklerle it dalaşı', difficulty: 'Zor', d: 'Dost filonun yardım çağrısına ulaş, iki sektörde formasyon kur ve saldırıları üç dalgada kır.', brief: 'Bir dost filosu ada geçidinde düşman avcılarıyla temas halinde. Üç kişilik kanadınla önce doğru sektöre intikal et; ardından düşman takviyeleri gelecek. Formasyonu koruyup tehditleri paylaşın, hasarlı dost uçakları yalnız bırakmadan taşıyıcıya dönün.', tasks: ['İki temas sektöründe kanadını topla', 'Üç düşman dalgasını birlikte dağıt', 'Müttefiklerden en az ikisini sağ getir'], type: 'dogfight', routeLabel: 'Temas sektörü', routePattern: 'arc', routeStart: 3900, routeGap: 3400, scanSeconds: 6, from: 'gemi', route: 2, allies: 3, waves: [{ count: 2, skill: .68 }, { count: 3, skill: .74 }, { count: 3, skill: .8 }] },
  { id: 'kesisme-noktasi', n: 'Operasyon Kesişme', role: 'Muharebe hava devriyesi', difficulty: 'Çok zor', d: 'Üç temas sahasını geç, dört düşman kolunu sırayla karşıla ve ağır hasarla da olsa geri dön.', brief: 'Düşmanlar adalar arasındaki geçidi kullanıyor. Operasyon dört safhalı: öncü kol, ana kuvvet, yüksek irtifa takviyesi ve son kaçış girişimi. Her çatışmadan sonra irtifa ve enerji avantajını yeniden kur; son kolu dağıtınca mühimmatın ve uçağın durumunu değerlendirip taşıyıcıya in.', tasks: ['Üç temas sahasında kanat arkadaşınla ilerle', 'Dört düşman dalgasını durdur', 'Taşıyıcıya yaklaş ve güvertede dur'], type: 'combat', routeLabel: 'Temas sahası', routePattern: 'zigzag', routeStart: 4300, routeGap: 3700, scanSeconds: 5, from: 'gemi', route: 3, waves: [{ count: 2, skill: .74 }, { count: 2, skill: .8 }, { count: 3, skill: .85 }, { count: 3, skill: .9 }] },
  { id: 'asin-izinde', n: 'Asın İzinde: Kızıl Kanat', role: 'As pilot / hava düellosu', difficulty: 'Çok zor', d: 'Düşman asının rotasını bul, üç çatışma safhasını atlat ve uçağını gemiye indir.', brief: 'Düşman filosunun deneyimli lideri Kızıl Kanat, devriye rotanı kesiyor. Önce iki temas sahasında izini doğrula. As yüksek hızla saldırıp ayrılacak; onu takip ederken korumaları da devreye girecek. Ası düşürürsen son bir takviye kolu gelecek. Acele etme, hedefi takip et ve hasarlı uçağınla güverteye dön.', tasks: ['İki temas sahasında asın izini doğrula', 'As pilotu ve iki koruma kolunu alt et', 'Son takviyeyi püskürtüp iniş yap'], type: 'combat', routeLabel: 'Temas sahası', routePattern: 'arc', routeStart: 4400, routeGap: 3700, scanSeconds: 6, from: 'gemi', route: 2, waves: [{ count: 1, skill: .98 }, { count: 2, skill: .85 }, { count: 3, skill: .88 }] },
  { id: 'harita-ve-kalkan', n: 'Operasyon Kalkan: Kıyı Koridoru', role: 'Keşif + hava muharebesi', difficulty: 'Zor', d: 'Üç sektörü tarayıp çıkarma koridorunu aç; iki düşman dalgasını püskürt ve filoya dön.', brief: 'Operasyon Kalkan başladı. Çıkarma filosu kıyıya ilerliyor fakat düşman avcıları koridoru kapatmış durumda. Kanat arkadaşınla üç sektörde radar ve kıyı savunma raporu topla. Son raporun ardından iki dalga düşman gelecek; ilkini filodan uzaklaştır, ikinci dalgayı müttefiklerinle karşıla ve güverteye sağ dön.', tasks: ['Kanat arkadaşınla üç sektörde 9 saniye keşif yap', 'İki takviye dalgasını durdur', 'En az bir müttefiki koruyup taşıyıcıya in'], type: 'sortie', routeLabel: 'Keşif sektörü', routePattern: 'arc', routeTurn: -.62, routeStart: 4300, routeGap: 3800, scanSeconds: 9, from: 'gemi', route: 3, allies: 2, waves: [{ count: 3, skill: .76 }, { count: 4, skill: .82 }] },
  { id: 'kiyi-devriyesi', n: 'Operasyon Kıyı Kapanı', role: 'Önleme / çok aşamalı muharebe', difficulty: 'Zor', d: 'Üç kıyı sektörünü doğrula, keşif kolunu yakala, ardından takviyeleri durdur ve iniş yap.', brief: 'Düşman keşif uçakları çıkarma sahasının koordinatlarını toplamaya çalışıyor. Üç kıyı sektöründe radar izi ara. Temas kurunca iki avcıyı durdur; düşman takviye çağrısı gönderecek. İkinci kolu karşıla, mühimmatını yönet ve uçak gemisine kontrollü dön.', tasks: ['Üç kıyı sektöründe 8 saniye tarama yap', 'İlk düşman kolunu önle', 'Takviye dalgasını durdurup güverteye in'], type: 'sortie', routeLabel: 'Kıyı sektörü', routePattern: 'zigzag', routeTurn: .78, routeStart: 4000, routeGap: 3600, scanSeconds: 8, from: 'gemi', route: 3, waves: [{ count: 2, skill: .72 }, { count: 3, skill: .8 }] },
  { id: 'son-guverte-nobeti', n: 'Son Güverte Nöbeti: Kırmızı Alarm', role: 'Taşıyıcı savunması', difficulty: 'Çok zor', d: 'Alarm sektörlerini doğrula, üç yönden gelen saldırıları durdur ve hareketli güverteye dön.', brief: 'Kırmızı alarm. Düşman filosu taşıyıcı grubuna çok yaklaştı; saldırılar dalgalar halinde farklı yönlerden gelecek. Önce iki yaklaşma sektörünü tarayıp yönlerini belirle. Taşıyıcıya ulaşmalarına izin verme; mühimmatını son dalgaya sakla ve alçak, hareketli güverteye kontrollü iniş yap.', tasks: ['İki yaklaşma sektöründe 6 saniye radar taraması yap', 'Üç yönden gelen yedi düşman uçağını durdur', 'Taşıyıcıyı koruyup güverteye güvenle in'], type: 'combat', routeLabel: 'Alarm sektörü', routePattern: 'zigzag', routeStart: 2500, routeGap: 2600, scanSeconds: 6, from: 'gemi', allies: 2, route: 2, waves: [{ count: 2, skill: .84 }, { count: 2, skill: .88 }, { count: 3, skill: .92 }] },
  { id: 'topcu-nobeti', n: 'Çelik Kalkan', role: 'Gemi uçaksavar topçusu', difficulty: 'Orta', d: 'Uçağa binmeden muhrip uçaksavarına geç; üç yaklaşma kolunu gemi grubuna ulaşmadan durdur.', brief: 'Uçuş güvertesi hasarlı. Muhripteki Oerlikon topunu devral; yaklaşan uçakların önüne ateş et, kısa seri kullan ve her dalga arasında hedef sektörünü değiştir.', tasks: ['Muhrip uçaksavar mevziisine geç', 'Üç dalgadaki düşmanları gemilere yaklaşmadan vur', 'Mühimmat ve gemi grubunu koru'], type: 'aa', from: 'gemi', waves: [{ count: 3, skill: .62, roles: ['raider', 'interceptor', 'survivor'] }, { count: 3, skill: .7, roles: ['interceptor', 'raider', 'raider'] }, { count: 4, skill: .76, roles: ['interceptor', 'survivor', 'raider', 'raider'] }] },
  { id: 'konvoy-topcu-refakati', n: 'Gece Konvoyu', role: 'Uçaksavar savunması', difficulty: 'Zor', d: 'Konvoyun yanında kalan muhripten iki yönden gelen uçakları düşür; dost gemileri vurma.', brief: 'Alacakaranlıkta konvoy radarda iki ayrı saldırı kolu yakaladı. Muhrip topunda sektörünü çevir, hedefin önüne nişan al ve dost uçakların ateş hattını kesme. Konvoyu koruyabilirsen görev tamamlanır.', tasks: ['Muhripte topçu mevziisini devral', 'İki yönden gelen saldırı kollarını durdur', 'Konvoy gemileri batmadan savunmayı tamamla'], type: 'aa', from: 'gemi', waves: [{ count: 4, skill: .74, roles: ['raider', 'raider', 'interceptor', 'survivor'] }, { count: 5, skill: .82, roles: ['interceptor', 'interceptor', 'raider', 'survivor', 'raider'] }] },
];
export class Camp {
  constructor(api) { Object.assign(this, api); this.T = []; this.on = null; this.hint = ''; }
  list() { return L; } missions() { return MISSIONS; } done() { try { return JSON.parse(localStorage.getItem('su3') || '{}'); } catch { return {}; } }
  profile() { try { const p = JSON.parse(localStorage.getItem('su7') || '{}'); return p && typeof p === 'object' ? p : {}; } catch { return {}; } }
  loc(x, z) { const s = this.s; return [s.x + x * s.c + z * s.s, s.z - x * s.s + z * s.c]; }
  land(x, z) { for (let i = 0; i < 60; i++) { const a = i * 2.4, r = i * 26, [X, Z] = this.loc(x + Math.cos(a) * r, z + Math.sin(a) * r), h = W.height(X, Z); if (h < 3) continue; const g = Math.hypot(W.height(X + 8, Z) - h, W.height(X, Z + 8) - h) / 8; if (g < .16 + i * .006 && !this.T.some(q => Math.hypot(q.pos.x - X, q.pos.z - Z) < 40)) return new V3(X, h, Z); } return null; }
  put(k, pos, a = 0) { const D = { Hedef_Pano: [90, 4.6, 4.4], Hedef_Ucak: [120, 5, 2], Hedef_Tank: [260, 3.4, 1.4], Balon: [45, 5.6, 0], halka: [1, 27, 0] }[k]; let m; if (k === 'halka') { m = new THREE.Group(); const r = new THREE.Mesh(new THREE.TorusGeometry(27, .75, 10, 72), this.rm ??= new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.1, .16), transparent: true, opacity: .92 })); m.add(r); } else { m = this.ord[k].clone(); if (k === 'Balon') { const h = pos.y - W.height(pos.x, pos.z), c = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, h, 4), new THREE.MeshBasicMaterial({ color: 0x22262a })); c.position.y = -9.4 - (h - 9.4) / 2; c.scale.y = (h - 9.4) / h; m.add(c); } } m.rotation.y = a; this.g.scene.add(m); const o = { k, m, pos: pos.clone(), hp: D[0], mx: D[0], r: D[1], cy: D[2], a, b0: pos.y, v: 0 }; this.T.push(o); this.seat(o); return o; }
  seat(o) { o.m.position.set(o.pos.x - this.org.x, o.pos.y, o.pos.z - this.org.z); } shift() { this.T.forEach(o => this.seat(o)); }
  stop() { this.T.forEach(o => this.g.scene.remove(o.m)); this.T = []; if (this.aa && this.G.P?.body?.b) this.G.P.body.b.setGravityScale(1, true); if (this.aa && this.G.P?.m) { this.G.P.m.visible = true; this.G.P.god = false; } this.on = null; this.aa = null; this.hint = ''; this.mark = null; }
  lesson(id) { return L.find(l => l.id === id); }
  mission(id) { return MISSIONS.find(m => m.id === id); }
  wave() {
    const S = this.state, M = this.op, spec = M.waves?.[S.wave + 1];
    if (!spec) return false;
    S.wave++;
    for (let i = 0; i < spec.count; i++) {
      const e = this.spawn(1, this.foe(), 2100 + i * 260, spec.skill);
      e.skill = Math.max(e.skill, cl(spec.skill + (Math.random() - .5) * .08, .4, .98));
      e.aiRole = spec.roles?.[i] || (i % 3 === 0 ? 'interceptor' : i % 3 === 1 ? 'raider' : 'survivor');
    }
    return true;
  }
  start(id) {
    const G = this.G; this.s = W.site(0, 0); this.on = this.lesson(id) || this.mission(id); this.op = this.mission(id); this.st = 0; this.t0 = G.t; this.end = 0; this.k0 = 0; this.state = null; this.aa = null; this.awardResult = null; this.variant = { heading: (Math.random() - .5) * .28, spacing: .88 + Math.random() * .24, side: (Math.random() - .5) * 520, turbulence: this.op ? Math.random() * .45 : 0 }; const P = G.P, s = this.s, air = (x, z, y, tx, tz) => { const [X, Z] = this.loc(x, z), [TX, TZ] = this.loc(tx, tz); P.pos.set(X, Math.max(y + s.h, W.height(X, Z) + 260), Z); const d = new V3(TX - X, 0, TZ - Z).normalize(); P.q.setFromUnitVectors(new V3(0, 0, 1), d); P.v.copy(d).multiplyScalar(110); P.axes(); this.look(d.x, d.y, d.z); };
    if (this.op) {
      const carrier = G.ships.find(q => q.k === 'carrier' && !q.dead);
      if (!carrier) { this.say('Görev başlatılamadı', 'Bu bölgede uçak gemisi bulunamadı'); this.finish(false); this.on = this.op = null; return; }
      this.state = { phase: 'launch', passed: 0, elapsed: 0, prev: P.pos.clone(), wave: -1, objectives: [] };
      if (this.op.unarmed) {
        P.noWeapons = true;
        P.guns.forEach(q => { q.ammo = 0; });
        P.rk.forEach(q => { q.m.visible = false; });
        P.rk = [];
        P.weigh();
      }
      if (this.op.type === 'aa') {
        const ship = G.ships.find(q => q.k === 'muhrip' && !q.foe && !q.dead), gun = ship?.tp.L.find(q => q.k === 'Oerl');
        if (!ship || !gun) { this.say('Görev başlatılamadı', 'Uçaksavar topu hazır değil'); this.finish(false); this.on = this.op = null; return; }
        this.aa = { ship, q: gun, yaw: 0, elev: .28, shots: 0 };
        this.state = { phase: 'combat', passed: 0, elapsed: 0, prev: P.pos.clone(), wave: -1 };
        P.noWeapons = true; P.m.visible = false; P.god = true; P.thr = 0; P.body.b.setGravityScale(0, true);
        this.wave();
        this.say(this.op.n, 'Muhrip uçaksavarındasın: fareyle nişan al, sol tıkla kısa seri ateş et');
        return;
      }
      const routeHeading = carrier.h + (this.op.routeTurn || 0) + this.variant.heading, fwd = new V3(Math.sin(routeHeading), 0, Math.cos(routeHeading)), right = new V3(fwd.z, 0, -fwd.x), count = this.op.route || 0;
      for (let i = 0; i < count; i++) {
        const d = ((this.op.routeStart || 1700) + i * (this.op.routeGap || 2200)) * this.variant.spacing, curve = (this.op.routeCurve || 750) + this.variant.side, side = this.op.routePattern === 'arc' ? Math.sin((i + 1) / (count + 1) * Math.PI) * curve : (i % 2 ? -1 : 1) * curve, pos = carrier.pos.clone().addScaledVector(fwd, d).addScaledVector(right, side);
        pos.y = Math.max(W.height(pos.x, pos.z) + 550, 650 + i * 80);
        this.state.objectives.push({ pos, radius: this.op.routeRadius || 950, duration: this.op.scanSeconds || 0, maxAltitude: this.op.maxAltitude || 2600 });
      }
      for (let i = 0; i < (this.op.allies || 0); i++) { const ally = this.spawn(0, P.id, 1200 + i * 180, .72); ally.aiRole = 'guardian'; }
      this.state.allyStart = this.op.allies || 0;
      this.say(this.op.n, 'Kalkış için gaz ver. Görev göstergesini ve kanat arkadaşlarını takip et');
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
  complete() {
    if (this.end) return;
    const elapsed = this.G.t - this.t0, D = this.done(); D[this.on.id] = !D[this.on.id] || elapsed < D[this.on.id] ? Math.round(elapsed * 10) / 10 : D[this.on.id];
    try { localStorage.setItem('su3', JSON.stringify(D)); } catch { }
    const allies = this.G.planes.filter(q => q.team === 0 && !q.player && !q.dead && !q.gone).length;
    const clean = this.op.type === 'aa' ? this.G.kills >= this.op.waves.reduce((n, w) => n + w.count, 0) * .6 : this.G.P.hp > this.G.P.s.hp * .55 && allies >= (this.state.allyStart || 0);
    const stars = clean ? 3 : this.G.P.hp > this.G.P.s.hp * .25 ? 2 : 1, xp = 100 + stars * 60 + this.G.kills * 20, profile = this.profile();
    profile.rep = (profile.rep || 0) + xp; profile.runs = (profile.runs || 0) + 1; profile.completed = (profile.completed || 0) + 1; profile.kills = (profile.kills || 0) + this.G.kills; profile.missions ||= {};
    const previous = profile.missions[this.on.id] || { stars: 0, best: 0, runs: 0, attempts: 0, failures: 0 };
    profile.missions[this.on.id] = { stars: Math.max(previous.stars || 0, stars), best: !previous.best || elapsed < previous.best ? Math.round(elapsed) : previous.best, runs: (previous.runs || 0) + 1, attempts: (previous.attempts || 0) + 1, failures: previous.failures || 0 };
    profile.badges = [...new Set([...(profile.badges || []), ...(profile.rep >= 500 ? ['Deniz Muhafızı'] : []), ...(profile.rep >= 1200 ? ['Filo Ası'] : [])])];
    try { localStorage.setItem('su7', JSON.stringify(profile)); } catch { }
    this.awardResult = { stars, xp, rep: profile.rep, kills: this.G.kills };
    this.end = this.G.t; this.finish(true);
  }
  recordFailure() {
    if (!this.op || this.end) return;
    const profile = this.profile(); profile.runs = (profile.runs || 0) + 1; profile.failures = (profile.failures || 0) + 1; profile.kills = (profile.kills || 0) + this.G.kills; profile.missions ||= {};
    const previous = profile.missions[this.op.id] || { stars: 0, best: 0, runs: 0, attempts: 0, failures: 0 };
    profile.missions[this.op.id] = { ...previous, attempts: (previous.attempts || 0) + 1, failures: (previous.failures || 0) + 1 };
    try { localStorage.setItem('su7', JSON.stringify(profile)); } catch { }
    this.end = this.G.t;
  }
  missionUpdate(dt) {
    const G = this.G, P = G.P, S = this.state, M = this.op;
    if (!P || !S || this.end) return;
    if (M.type === 'aa') {
      if (!G.ships.some(q => q.k === 'carrier' && !q.dead)) { this.hint = 'Uçak gemisi kaybedildi; görev başarısız'; this.finish(false); return; }
      if (!this.aa || this.aa.ship.dead) { this.hint = 'Muhrip kaybedildi; savunma görevi başarısız'; this.finish(false); return; }
      const live = G.planes.filter(q => q.team === 1 && !q.dead && !q.gone);
      if (S.phase === 'combat') {
        if (live.length) {
          const target = live.reduce((a, b) => a.pos.distanceTo(this.aa.ship.pos) < b.pos.distanceTo(this.aa.ship.pos) ? a : b);
          this.mark = target.pos; this.hint = `Dalga ${S.wave + 1}/${M.waves.length} · ${live.length} uçak · ${G.kills} düşürüldü`;
        } else if (S.wave + 1 < M.waves.length) { S.phase = 'reinforcements'; S.elapsed = 0; this.mark = null; this.say('Yeni saldırı kolu tespit edildi', 'Tareti diğer sektöre çevir'); }
        else { this.complete(); return; }
      } else if (S.phase === 'reinforcements') {
        S.elapsed += dt; this.hint = `Yeni kol yaklaşıyor: ${Math.max(0, 6 - Math.floor(S.elapsed))} sn`;
        if (S.elapsed >= 6) { this.wave(); S.phase = 'combat'; this.say('Saldırı kolu menzilde', 'Kısa seri ateş et ve hedefin önüne nişan al'); }
      }
      return;
    }
    const carrier = G.ships.find(q => q.k === 'carrier' && !q.dead);
    if (!carrier) { this.hint = 'Uçak gemisi kaybedildi; görev başarısız'; this.finish(false); return; }
    if (S.phase === 'launch') {
      this.hint = 'Uçak gemisinden kalkış yap';
      if (P.gnd) return;
      S.phase = M.route ? 'route' : M.type === 'recon' ? 'return' : 'combat';
      this.say('Havalandın', M.brief);
      for (let i = 0; i < (M.pursuers || 0); i++) {
        const e = this.spawn(1, this.foe(), 2300 + i * 280, M.skill || .7);
        e.skill = Math.max(e.skill, M.skill || .7);
        e.aiRole = i % 2 ? 'raider' : 'interceptor';
      }
      if (S.phase === 'combat') this.wave();
    }
    let live = G.planes.filter(q => q.team === 1 && !q.dead && !q.gone);
    if (M.route) {
      if (S.phase === 'route') {
        const objective = S.objectives[S.passed];
        if (objective) {
          this.mark = objective.pos;
          const distance = Math.hypot(P.pos.x - objective.pos.x, P.pos.z - objective.pos.z);
          const agl = P.pos.y - W.height(P.pos.x, P.pos.z);
          if (distance <= objective.radius && agl <= objective.maxAltitude) {
            if (!S.inZone) {
              S.inZone = true;
              S.objectiveElapsed = 0;
              this.say(`${M.routeLabel} bölgesine girildi`, M.scanSeconds ? 'Telsiz raporu aktarılıyor; bölge içinde kal' : 'Bölge taraması başladı');
            }
            S.objectiveElapsed += dt;
            const remaining = Math.max(0, Math.ceil(objective.duration - S.objectiveElapsed));
            this.hint = objective.duration
              ? `${M.routeLabel} ${S.passed + 1}/${M.route} · tarama ${remaining} sn · irtifa ${Math.round(agl)} m`
              : `${M.routeLabel} ${S.passed + 1}/${M.route} · sektör doğrulandı`;
            if (S.objectiveElapsed >= objective.duration) {
              S.passed++;
              S.inZone = false;
              S.objectiveElapsed = 0;
              this.say(`${M.routeLabel} ${S.passed}/${M.route} doğrulandı`, S.passed < M.route ? 'Sonraki sektöre yönel' : 'Görev emri güncelleniyor');
              if (S.passed >= M.route) {
                if (M.type === 'recon') {
                  S.phase = 'return'; this.mark = carrier.pos; this.say('İstihbarat tamamlandı', 'Raporu taşıyıcıya ulaştır ve güverteye in');
                } else if (M.type === 'escape') {
                  S.phase = 'evade'; S.elapsed = 0; this.mark = null; this.say('Kaçış koridoru tamamlandı', 'Önleme kolunu atlat ve dost filoya ulaş');
                } else {
                  S.phase = 'combat'; this.wave(); this.say('Temas! Düşman kolu yaklaşıyor', 'Kanat arkadaşınla saldırıyı durdur');
                }
              } else this.mark = S.objectives[S.passed].pos;
            }
          } else {
            S.inZone = false;
            S.objectiveElapsed = 0;
            this.hint = `${M.routeLabel} ${S.passed + 1}/${M.route} · işaretli sektöre yaklaş`;
          }
        }
      } else if (S.phase === 'evade') {
        S.elapsed += dt; this.hint = `Düşmanlardan kaç: ${Math.ceil(M.time - S.elapsed)} sn`;
        if (S.elapsed >= M.time) { S.phase = 'return'; this.mark = carrier.pos; this.say('Takip atlatıldı', 'Uçak gemisine dön ve güverteye in'); }
      }
      if (M.type === 'recon' && live.length && S.phase !== 'return') this.hint += ` · ${live.length} düşman yakında`;
    }
    live = G.planes.filter(q => q.team === 1 && !q.dead && !q.gone);
    if (M.type === 'combat' || M.type === 'escort' || M.type === 'dogfight' || M.type === 'sortie') {
      const wingmen = G.planes.filter(q => q.team === 0 && !q.player && !q.dead && !q.gone);
      if (M.type === 'escort' && S.phase !== 'launch' && !wingmen.length) {
        this.hint = 'Eskort kolu kaybedildi; görev başarısız';
        this.finish(false);
        return;
      }
      if (S.phase === 'combat') {
        if (live.length) {
          this.mark = live.reduce((a, b) => a.pos.distanceTo(P.pos) < b.pos.distanceTo(P.pos) ? a : b).pos;
          this.hint = `Düşman dalgası ${S.wave + 1}/${M.waves.length}: ${live.length} uçak kaldı`;
          if (M.type === 'escort') this.hint += ` · eskort ${wingmen.length} uçak`;
        } else if (S.wave + 1 < M.waves.length) {
          S.phase = 'reinforcements'; S.elapsed = 0; this.mark = carrier.pos;
          this.say('Yeni düşman kolu tespit edildi', 'İrtifanı koru; takviye birazdan geliyor');
        } else {
          S.phase = 'return'; this.mark = carrier.pos;
          this.say('Hava sahası temiz', 'Uçak gemisine dön ve güverteye in');
        }
      } else if (S.phase === 'reinforcements') {
        S.elapsed += dt; this.mark = carrier.pos;
        this.hint = `Takviye dalgası yaklaşıyor: ${Math.max(0, 5 - Math.floor(S.elapsed))} sn`;
        if (S.elapsed >= 5) { this.wave(); S.phase = 'combat'; this.say('Takviye geldi', 'Düşman kolunu durdur'); }
      }
    }
    if (S.phase === 'return') {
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
