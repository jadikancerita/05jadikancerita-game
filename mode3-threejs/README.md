# Jadikan Cerita Studio — Three.js Modular POC

Mesin produksi animasi storytelling vertikal `9:16` berbasis **Three.js ES Modules** (tanpa npm build, siap GitHub Pages).

## Isi POC (Tahap 1–5)
- **Master Character v1** (`src/characters/character-config.js`, `character-master.js`): rig hierarkis lengkap (`hips`, `torso`, `neck`, `head`, `face` bernama, `shoulder`, `upperArm`, `lowerArm`, `hand`, `hip`, `upperLeg`, `knee`, `lowerLeg`, `foot`), peci putih, kaus abu-biru, celana putih, sandal gelap, bayangan kaki anak `root`.
- **Animation & Expression Library** (`animation-library.js`, `expression-library.js`): `idle` & `run` non-destruktif dengan `PoseBlender` crossfade + ekspresi wajah + kedip otomatis.
- **2D Parallax Engine 6 Lapis** (`src/environments/parallax-engine.js`): `sky`, `far`, `middle`, `near`, `ground` (+ apron 2.5D depan), dan `foreground` bertekstur `CanvasTexture` seamless (`RepeatWrapping`).
  - `city-night.js` (kota malam neon, bintang, grid, ubin neon)
  - `village-day.js` (perkampungan Indonesia siang, gunung, pohon kelapa, rumah genteng, pagar bambu)
- **Property Library mandiri** (`src/properties/property-library.js`): `terminal_404`, `bug_drone`, `bulb`, `coffee_cup` (uap bergerak), `wood_sign`. Semua `glowSprite` dan `PointLight` berada di dalam grup prop.
- **Episode System** (`src/episodes/episode-runner.js`, `episode-001.js`): data murni tanpa kode `THREE.*`. Looping 24 detik (`city-night` run/idle → `village-day` run/idle).

## Cara Menjalankan (Penting: ES Modules butuh HTTP server)
ES Modules tidak bisa dibuka langsung dari `file://`. Pilih salah satu:
1. **GitHub Pages:** upload isi folder `studio-threejs/` ke repo/branch Pages → buka URL.
2. **Termux / Lokal:**
   ```bash
   cd studio-threejs
   python3 -m http.server 8080
   ```
   Lalu buka `http://localhost:8080` di Chrome Android.
3. **Mode Offline (tanpa CDN, opsional):** jalankan `bash setup_vendor.sh` agar `three.module.min.js` disimpan di `vendor/three/`.

## Kontrol Uji POC di Layar
- `AUTO EP` / `MANUAL`: berpindah antara timeline otomatis 24 detik vs kendali manual.
- `BG: CITY` / `BG: VILLAGE`: uji pindah background tanpa me-rebuild karakter.
- `IDLE` / `RUN`: uji transisi animasi mulus.
- `QLT: BAL` / `QLT: LOW`: preset performa Android (`LOW` = DPR `1.0`, tanpa shadow map & tanpa `PointLight` prop).
- `DBG: ON` / `OFF`: tampilkan **FPS**, **draw calls**, **geometries**, **textures**, dan garis putus-putus **safe zone 9:16**.
- `II PAUSE` / `▶ PLAY` (`Space`), `UI ▼` (`H`).

## Ceklis Verifikasi Android (Wajib sebelum Tahap Berikutnya)
1. Tidak ada pesan error di layar maupun *console*.
2. Identitas karakter (peci, kaus, celana, sandal, wajah) tetap persis sama saat berpindah `CITY ↔ VILLAGE`.
3. Nilai `GEO` & `TEX` di panel `DBG: ON` stabil (tidak terus naik) saat menekan `BG: CITY` ↔ `BG: VILLAGE` sebanyak 10 kali.
4. Uji `QLT: LOW` bila terasa patah-patah di HP berspesifikasi rendah.
