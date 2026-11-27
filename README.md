# AQUA — Monitoring tandon air 3D

Dashboard monitoring ketinggian air berbasis HTML, CSS, JavaScript, dan Three.js, dengan visualisasi tandon serta rangkaian ESP32 yang dapat dieksplorasi dalam 3D. Sistem hanya melakukan monitoring, tanpa pompa, relay, solenoid valve, atau aktuator lainnya. Firmware dan infrastruktur Wokwi tidak diubah.

[Buka dashboard](https://temankamu.github.io/iot-water-tank-3d/) · [Repository GitHub](https://github.com/TemanKamu/iot-water-tank-3d)

## Fitur dan teknologi

- Tandon transparan dengan volume air sesuai kalibrasi, sensor HC-SR04 tetap, gelombang ultrasonik, model ESP32, breadboard, resistor, dan kabel.
- Navigasi 3D melalui OrbitControls, termasuk rotasi, zoom, pan, dan reset kamera.
- Angka ketinggian, jarak, persentase, status air/sensor, waktu pembaruan, dan grafik riwayat sesi.
- State machine sesuai MicroPython, median lima percobaan, hysteresis, serta retensi nilai valid ketika sensor error atau stale.
- Demo Mode berlabel simulasi dan adapter Live Mode yang siap menerima paket dari backend. Adapter belum terhubung ke sensor real-time.
- Layout responsif untuk desktop dan mobile.

Visualisasi memakai Three.js; build produksi memakai Vite. Tes logika menggunakan Node.js Test Runner, sedangkan pengujian browser menggunakan Playwright.

## Menjalankan

Memerlukan Node.js 20.19+ atau 22.12+ dan browser dengan WebGL.

```sh
npm ci
npm run dev
```

Buka http://127.0.0.1:5173/iot-water-tank-3d/. Untuk memeriksa build produksi, jalankan `npm run build` lalu `npm run preview` dan buka http://127.0.0.1:4173/iot-water-tank-3d/. Folder `dist` adalah hasil build yang dipublikasikan. Dependency dibundel lokal; tidak memerlukan CDN saat aplikasi berjalan. Riwayat berada di memori, maksimum 120 pengukuran, direset ketika berganti mode.

## Cara menggunakan

- Demo Mode diberi label DATA SIMULASI. Geser jarak 5–30 cm atau pilih preset. Setiap perubahan dan setiap dua detik mengirim siklus lima sampel identik, tanpa noise palsu. Checkbox mensimulasikan lima kegagalan pembacaan.
- Drag untuk rotasi, scroll/pinch untuk zoom, klik kanan/dua jari untuk pan. Reset camera mengembalikan posisi awal. Animasi gelombang berhenti jika sensor error/stale dan menghormati preferensi reduced motion.
- Live Mode belum memiliki transport backend. Tidak ada koneksi real-time yang diklaim atau dibuat. Tampilan awal menunggu data, tanpa mengambil angka demo.

## Adapter live

Di Live Mode, transport backend dapat memanggil:

```js
window.aqua.live.push({
  samples: [17.4, 17.5, null, 17.6, 17.5],
  timestamp: new Date().toISOString()
});
// Atau hasil median yang SUDAH dihitung firmware:
window.aqua.live.push({
  distance: 17.5,
  filtered: true,
  timestamp: new Date().toISOString()
});
```

`samples` harus tepat lima elemen, masing-masing angka cm atau null untuk gagal. Sampel valid 2–400 cm. Median mengabaikan sampel invalid dan mengambil elemen indeks floor(n/2), sesuai firmware termasuk jumlah valid genap. `filtered:true` wajib untuk nilai tunggal agar tidak mengaplikasikan median kedua kali. Tanpa timestamp digunakan waktu penerimaan browser; timestamp ISO harus valid, meningkat, dan tidak lebih dari lima detik di masa depan. Timestamp lama >10 detik ditandai STALE. Error tidak mengganti nilai, status air, waktu valid terakhir, atau riwayat. Belum ada data ditampilkan sebagai tanda pisah. Integrator bertanggung jawab menyediakan transport, autentikasi, dan waktu perangkat yang sinkron; tidak ada kredensial dalam frontend.

## Arsitektur dan kalibrasi

- `src/logic.js`: validasi, median per siklus, kalibrasi, state machine, retensi data dan stale.
- `src/adapters.js`: sumber demo serta kontrak push live.
- `src/scene.js`: geometri, air, pencahayaan, gelombang, kamera dan OrbitControls.
- `src/app.js`: penghubung UI, riwayat SVG dan mode data.
- `reference/main.py`, `reference/diagram.json`: salinan sumber Wokwi untuk audit, tidak dieksekusi atau dimodifikasi.

Persentase = clamp((30 − jarak) / 25 × 100, 0, 100). Tinggi = persen / 100 × 25 cm. Dasar y=0, maksimum air y=25, muka transduser tetap y=30. Air berubah langsung sesuai angka pengukuran; silinder dan permukaan menggunakan nilai tinggi yang sama. Model sensor/papan diperbesar untuk keterbacaan dan tata letak disesuaikan 3D, sementara topologi serta nilai resistor mengikuti diagram. Volume menunjukkan tinggi, bukan liter karena diameter tandon aktual tidak ditentukan. Untuk jarak valid di luar kalibrasi, tinggi diklem sementara angka jarak tetap aktual; garis 3D mengikuti permukaan yang telah diklem.

Status mulai NORMAL. Masuk HAMPIR HABIS pada ≤20%, keluar pada ≥25%. Masuk HAMPIR PENUH pada ≥80%, keluar pada ≤75%. Pemeriksaan ulang setelah keluar memungkinkan perpindahan langsung antardua ekstrem pada satu siklus.

Rangkaian: HC-SR04 VCC→5V, GND bersama; TRIG→GPIO26 (biru), ECHO→R1 2,2 kΩ→titik GPIO27 (emas), R2 3,3 kΩ dari titik tersebut ke GND (hitam). ESP32 DevKit C V4 dan breadboard setengah ukuran. Koneksi serial monitor hanya bagian simulator, bukan koneksi backend dashboard.

## Verifikasi

```sh
npm test
npm run build
# Jalankan server dev di terminal lain, lalu:
npm run test:ui
```

Tes UI memakai Playwright dengan Chrome terpasang (`channel: 'chrome'`) serta software WebGL. Untuk memakai Chromium Playwright, jalankan `npx playwright install chromium` dan set `PLAYWRIGHT_CHANNEL=chromium`. `BASE_URL` dapat diarahkan ke preview atau URL produksi; `TEST_OUTPUT_DIR` memilih folder bukti. Secara default screenshot ditulis ke `docs/screenshots/` dan hasil terstruktur ke `docs/ui-results.json`. Tes ini membutuhkan akses tulis.

## Deployment GitHub Pages

Repository publik menggunakan branch `main` dengan workflow `.github/workflows/deploy.yml`. Setiap push menjalankan `npm ci`, seluruh tes logika, build produksi, dan tes browser pada hasil build di subpath repository. Jika semua pemeriksaan lulus, artifact `dist` diterbitkan melalui GitHub Pages. Workflow juga dapat dijalankan manual dari tab Actions.

`vite.config.js` menetapkan `base: '/iot-water-tank-3d/'` agar stylesheet dan JavaScript dimuat dari subpath yang benar. Model 3D dibuat secara prosedural, tanpa file model eksternal. Hanya hasil build yang masuk artifact Pages; source referensi dan laporan tes tetap berada di repository. Dependency, cache, `.env`, dan hasil build lokal dikecualikan dari Git.

Contoh pengujian URL produksi melalui PowerShell:

```powershell
$env:BASE_URL='https://temankamu.github.io/iot-water-tank-3d/'
$env:TEST_OUTPUT_DIR='test-results/production'
npm run test:ui
```

GitHub Pages melayani frontend statis. Pengukuran perangkat nyata tetap memerlukan backend/transport IoT tersendiri; jangan menyimpan kredensial backend dalam source frontend.

Lihat [laporan verifikasi](docs/VERIFICATION.md), [desktop](docs/screenshots/desktop.png), dan [mobile](docs/screenshots/mobile.png). Integrasi perangkat fisik/backend belum diuji karena belum tersedia.

Referensi audit: [proyek Wokwi](https://wokwi.com/projects/481772094276866049), [OrbitControls Three.js](https://threejs.org/docs/#examples/en/controls/OrbitControls). Dependency dipatok melalui package.json dan package-lock.json.
