# Sonsuz Ufuk

Calistirmak icin klasorde `python3 -m http.server 8000` yazip http://localhost:8000 adresini ac (dosyaya cift tiklamak calismaz). GitHub Pages'e oldugu gibi yuklenebilir.

GitHub Pages dagitimi `.github/workflows/pages.yml` ile `main` dalina her push'ta yapilir. Site adresi: https://oztarikkerem-hash.github.io/sonsuz-ufuk/

- `assets/P51_LOD0.glb`, `P51_LOD1.glb`: yedek P-51. Kendi modelini ayni adlarla koy; burun Blender'da -Y, kemikler: propeller, aileron_L/R, elevator, rudder, flap_L/R.
- `assets/map_*.png`: Blender haritalarinin yukseklik verisi (fark kodlu; cozumu js/gfx.js loadMap), flow_*.jpg = su akisi.
- `js/world.js`: haritalari birlestiren sonsuz dunya. `js/gfx.js`: isik, deniz, bulut, arazi. `js/main.js`: ucus, silah, yapay zeka. `js/planes.js`: ucak degerleri.
- `js/net.js`: cok oyunculu (WebRTC, PeerJS). `js/places.js`: havalimanlari ve gemiler. `assets/havalimani.glb`, `ucak_gemisi.glb`, `muhrip.glb`, `yuk_gemisi.glb` Blender'dan cikti.
- P-51 icin takim animasyonu: `Gear_Retract` adli eylem ve `gear_wheel_L` kemigi olmali.

## Fizik, garaj ve egitim
- `js/phys.js`: Rapier 3B (vendor/rapier.mjs, Apache-2.0). Kanat/kuyruk dilimli aerodinamik, yayli inis takimi, su, carpisma, yapisal kirilma.
- `js/fracWorker.js`: vurulan ucagi o anda parcalara keser. `assets/guts_*.glb`: yirtik yerlerden gorunen ic iskelet.
- `js/ui.js`: ayarlar, tus atama, garaj. `js/planes.js` icinde MODS: garaj secenekleri.
- `js/camp.js`: egitim dersleri. Sarjor boyu ve doldurma suresi: `planes.js` icinde `tuned` (ammo, rl).

## Kesif ve yapilar
- `js/world.js` icinde `poi`: 6,5 km'lik her hucrede en cok bir yer. `shape` araziyi yapiya gore duzler. `js/kesif.js`: yerlerin cizimi, defter, yanardag, balonlar.
- `assets/yerler1.glb`, `yerler2.glb` + `yerler.json` (carpisma kutulari), `assets/doga.glb` (agac, cali, cim, kaya). Modeller meshopt ile sikistirildi (vendor/meshopt_decoder.module.js).
- F-86 Sabre: `planes.js` icinde `SPEC.f86`. Pervanelilerin azami hizi `xd` degeriyle kisilir.
- F-4E Phantom: `planes.js` icinde `SPEC.f4e`. Iki motor `nx`, govde carpisma sekli `jc`, parcalanma noktalari `jl`, kamera uzakligi `cam`.

## Rota ve fotograf
- `js/rota.js`: serbest ucusta iki havalimani (kalkis ve varis) ve bitis kosulu. `js/foto.js`: fotograf makinesi (O), yildizlar, albumun kaydi (localStorage `su5`).
- Agirlik hissi: `main.js` icinde `hv` suzgeci ve kamera; ayarlardaki `agir` yalniz kamerayi etkiler.
- Ana menudeki `Gorevler`: 12 ayri sorti; silahsiz kiyi kesfi, kacis ve arama-kurtarma, birden cok dusman dalgali hava savunmasi, as pilotla duello ve kesif-sonrasi muharebe. Her kartta brifing ve gorev adimlari vardir. Rota isaretleri goreve gore degisir; eskort gorevlerinde kanat arkadaslarinin en az biri sag kalmalidir. Butun sortiler ucak gemisinde baslar ve guvertede guvenli durusla tamamlanir.
- `js/main.js`: dusman pilotlari hedef secimi, kursun onleme noktasi, tehdit analizi, kisa savunma manevrasi ve atis sonrasi acilma manevrasi uygular; yakin mesafede surekli daire cizmek yerine yeniden saldiriya hazirlanir.
- `js/phys.js`: suya temas eden ucak govdesi dalga yuzeyinin egimini hesaba katar; batma, surtunme, planing ve temas kuvvetleri ucagin hizina ve suya giris acisina gore degisir.

## Arazi grafikleri (Blender)
- `assets/zemin_a0-3.webp` (renk) ve `zemin_n0-3.webp` (R yukseklik, G/B kabartma): Blender'da modellenip ustten cekilmis 16 katman. Sira: cimen, orman, kaya, kum / kar, toprak, ucurum, funda / ekin, surulmus, bostan, bazalt / orman alti, moloz, dag yuzu, otlak. `js/gfx.js` icindeki `terrainMaterial` bunlari yerlestirir.
- `assets/doga.glb`: agaclar (`O` = orta, `U` = uzak surum), calilar, cicekler, kayalar ve `Falez1-3` ucurum kutleleri.

## Ek itki, kanat kopmasi, dengeleyici
- Gaz 0-1.1: 1'in ustu ek itki (`SPEC.ab` carpani, yoksa 1.1). F-4'te art yakici.
- `Plane.tear(yan)`: kanat ucu `phys.CUT` oraninda kopar; `planes.js` icinde `tearWing` modeli keser, `mendWing` onarir. Tek kanatla otomatik denge kapali, oyuncu A/D ile tutar.
- `Plane.steer`: ogretmen pilot. `lags()` ucagin gecikmesi; kazanclar bu gecikmeye gore ayarlanir, yoksa ucak sendeler.

## Gemiler ve murettebat
- `assets/gemiler.glb` (uc gemi ve uc top, Blender) + `assets/gemi.json` (toplarin ve murettebatin yerleri).
- `js/toplar.js`: toplarin nisani, geri tepmesi ve atisi. Hasar: `main.js` icinde `atesle`, `flak` ve `bullets`.
- `assets/insan/<Tip>.glb/.bin/.json` + `js/insan.js`: iskeletli murettebat (telsizci, topcu, kaptan...). Oyunda insan yalniz gemilerdedir.
- Beden temeli: MakeHuman (CC0). Giysi, donanim ve hareketler Blender'da yapildi.

## Akicilik
- `js/lod.js`: uc ayrinti kademesi. Orta kademe `js/lodWorker.js` icinde arka planda uretilir (vendor/meshopt_simplifier.js, MIT); uzak kademe `assets/uzak.glb`. Ayni malzemeli parcalar `birles` ile tek cizime iner, park etmis ucaklar tek cizimdir.
- On isitma: `main.js` icinde `isit1` ve `isit2`. Butun gorunumler menudeyken hazirlanir, oyunda takilma olmaz.
- `main.js` icinde `quality`: ekran kartinin olculen suresine gore cozunurluk. `gfx.js`: golge haritasi ve bulut donusumlu karelerde islenir (Ultra'da her kare).

## Fizik
- `js/phys.js`: 120 Hz. Gecikmeli akim kopmasi, pervane jiroskopu ve P etkisi, ses hizina yakin etkiler, `ruzgar` (turbulans, yamac ruzgari, yukselen hava, ondeki ucagin girdabi), surtunme cemberli tekerlek, 9 noktali su temasi ve kayma.
- `main.js` icinde `bullets`: hava direnci ve sekme. Patlama sesi mesafeye gore gec gelir.
