# Publikasi GitHub Pages

Repository: https://github.com/TemanKamu/iot-water-tank-3d

Dashboard: https://temankamu.github.io/iot-water-tank-3d/

## Konfigurasi

- Branch publikasi: `main`, tanpa force push.
- Pages source: GitHub Actions (`build_type: workflow`).
- Build: Vite 6.4.6, Node.js 24, dependency dari `package-lock.json` melalui `npm ci`.
- Base path: `/iot-water-tank-3d/` dalam `vite.config.js`.
- Artifact yang diterbitkan: hanya `dist/`. Model 3D dibuat prosedural di browser, sehingga tidak ada file model eksternal yang perlu diunggah.
- Workflow: `.github/workflows/deploy.yml`, otomatis setiap push ke main dan dapat dijalankan manual. Action resmi dipatok ke commit SHA.
- Runner dipatok ke Ubuntu 24.04 karena Playwright 1.56.1 belum mendukung Ubuntu 26.04 yang dipakai `ubuntu-latest` saat publikasi.
- Izin job build hanya baca repository; job deploy memakai `pages: write` dan `id-token: write`. Tidak memerlukan token atau secret tambahan dalam source.

## Audit sebelum publikasi — 27 November 2026

Autentikasi GitHub CLI menunjukkan akun TemanKamu dengan izin admin. Repository target sudah tersedia, publik dan kosong; direktori lokal belum memiliki Git. Git lokal diinisialisasi pada main dan remote menunjuk repository tersebut.

Audit 19 file teks source/dokumentasi/konfigurasi tidak menemukan pola credential hardcoded, private key, atau file `.env`. Ini merupakan pemeriksaan pola, bukan jaminan terhadap seluruh bentuk secret. `.gitignore` mengecualikan node_modules, dist, file environment, cache, log, dan hasil tes sementara. Tidak ada credential yang dimasukkan ke repository atau artifact deployment. `npm audit` melaporkan nol kerentanan pada dependency terkunci.

`npm ci`, 11 pengujian logika, dan production build berhasil. Sembilan kelompok tes Playwright pada build produksi lokal di `http://127.0.0.1:4173/iot-water-tank-3d/` lulus: kalibrasi/geometri, hysteresis dan perpindahan ekstrem, kegagalan sensor, orbit/zoom/reset, kontrak live dan stale, layout desktop, layout mobile, pemuatan asset pada subpath, dan console browser. Pemeriksaan network memastikan script dan stylesheet mendapat HTTP 200 dari subpath yang benar.

Build memberi peringatan bundle JavaScript sekitar 532 kB minified/135 kB gzip. Peringatan tidak menggagalkan build. Desain dan fitur monitoring tetap dipertahankan.

## Memverifikasi URL produksi

Status Actions saja belum membuktikan halaman berfungsi. Setelah workflow sukses, jalankan suite pada URL produksi:

```powershell
$env:BASE_URL='https://temankamu.github.io/iot-water-tank-3d/'
$env:TEST_OUTPUT_DIR='test-results/production'
npm run test:ui
```

Hasil JSON dan screenshot tersimpan dalam folder hasil yang dipilih, terpisah dari bukti lokal sebelumnya. `ui-results.json` mencatat URL, waktu, browser, status asset, sembilan kelompok pengujian, dan error console/network. Bukti sesi deployment aktual dilaporkan pada handoff setelah pengujian produksi dilakukan; dokumen ini menjelaskan konfigurasi dan audit pra-publikasi.

## Keterbatasan

GitHub Pages hanya menyajikan frontend statis. Demo Mode memakai data simulasi yang jelas dilabeli; Live Mode menunggu paket adapter dan belum terhubung ke backend sensor. Tidak ada pompa, relay, solenoid valve, aktuator, maupun pengendalian otomatis. Firmware dan infrastruktur IoT Wokwi tidak diubah.

Browser QA menggunakan Chrome/Chromium headless dan software WebGL, desktop 1440×1100 serta viewport mobile 390×844. Perangkat sentuh fisik, GPU fisik, Safari/Firefox, dan ESP32/backend nyata belum diverifikasi.

Rujukan konfigurasi: [panduan Vite untuk Pages](https://vite.dev/guide/static-deploy.html#github-pages) dan [GitHub Pages API](https://docs.github.com/en/rest/pages/pages).
