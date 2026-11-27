# Hasil verifikasi

Tanggal: 27 November 2026. Lingkungan Windows, Node 24.12.0, Chrome 158.0.8127.88 melalui Playwright 1.56.1. Browser headless memakai software WebGL (SwiftShader). Resolusi desktop 1440×1100 dan mobile viewport 390×844.

| Kriteria | Status | Bukti |
|---|---|---|
| Audit main.py dan diagram.json Wokwi | PASS | Salinan `reference/`, temuan `DISCOVERY.md`; tidak ada perubahan sumber remote |
| Three.js tandon transparan, air, sensor, rangkaian, skala, gelombang, cahaya/bayangan | PASS | Render WebGL terdeteksi dan screenshot diinspeksi visual; model komponen bersifat ilustratif |
| Sensor tetap 30 cm, dasar 0, air maksimum 25 | PASS | Assertion `sensorY`, `surfaceY`, waterCenter pada tiga titik kalibrasi |
| Jarak 5 / 17,5 / 30 cm | PASS | Unit dan UI menghasilkan 100/50/0%, tinggi 25/12,5/0 cm |
| Ambang 20/80%, hysteresis 25/75% | PASS | Unit batas inklusif dan titik dekat batas; urutan slider UI |
| Perpindahan langsung antar ekstrem | PASS | Unit LOW→HIGH dan HIGH→LOW, serta UI 0→100→0% |
| Median lima percobaan | PASS | Unit termasuk sampel gagal, invalid dan median atas jumlah genap; demo dan kontrak live |
| Sensor gagal mempertahankan nilai valid | PASS | Unit serta checkbox UI; nilai, status, timestamp valid dan riwayat tidak diganti data kosong |
| Mode live tidak menciptakan koneksi palsu | PASS | Mode live menunggu tanpa pembacaan selama >2 detik; data masuk hanya lewat adapter push |
| Data stale dan pemulihan | PASS | Unit dan UI menunggu >10 detik; paket valid berikutnya memulihkan VALID |
| Angka dashboard dan volume 3D konsisten | PASS | Assertion persentase DOM, tinggi model, pusat volume, posisi permukaan dan sensor |
| OrbitControls rotasi, zoom, reset | PASS | Posisi kamera berubah saat drag/wheel dan kembali dengan toleransi <0,1 unit |
| Desktop dan mobile | PASS | Tidak ada overflow horizontal; slider dan scene diperiksa di viewport mobile; screenshot diinspeksi |
| Console browser | PASS | Tidak ada pageerror atau console error pada seluruh alur pengujian |
| Build produksi | PASS | `npm run build`, Vite 6.4.6; output `dist/` |
| Unit test | PASS | `npm test`: 11 tes, 0 gagal |
| Dependency audit | PASS | Setelah memperbarui Vite 6.4.1→6.4.6, npm install melaporkan 0 vulnerabilities |
| Backend/perangkat ESP32 fisik | NOT TESTED | Belum disediakan; tidak ada firmware atau infrastruktur yang diubah |
| Gesture sentuh pada perangkat mobile fisik | NOT TESTED | Layout dan interaksi slider diuji dalam viewport mobile desktop Chromium; pinch fisik belum diuji |
| Firefox, Safari, GPU fisik | NOT TESTED | Verifikasi dibatasi Chrome software WebGL |

## Perbaikan dari hasil pengujian

- Reset kamera awalnya masih terpengaruh momentum damping OrbitControls. Reset sekarang mengosongkan momentum sebelum memulihkan posisi dan target; tes ulang lulus.
- Resolusi slider menjadi 0,05 cm agar titik hysteresis 23,75 cm dan 11,25 cm dapat diuji tepat.
- Simbol UI yang rusak karena encoding Windows diperbaiki ke UTF-8 dan screenshot diperbarui.
- Warna kabel TRIG disesuaikan menjadi biru sesuai diagram Wokwi.

## Artefak dan batas

- `ui-results.json`: delapan kelompok uji UI, status dan console errors.
- `screenshots/desktop.png` dan `screenshots/mobile.png`: hasil render setelah perbaikan.
- `tests/logic.test.js` dan `tests/ui.js`: tes yang dapat dijalankan ulang.

Build menghasilkan peringatan ukuran bundle JavaScript sekitar 532 kB minified (135 kB gzip), terutama Three.js; build tetap berhasil. Tidak ada klaim pengujian koneksi perangkat nyata. Tampilan 3D merender komponen prosedural dengan topologi yang mengacu pada Wokwi, bukan model CAD dimensi produsen. Grafik dimulai dari pembacaan nyata dalam sesi demo/live, tidak diisi riwayat buatan.
