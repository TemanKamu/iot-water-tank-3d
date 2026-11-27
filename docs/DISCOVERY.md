# Audit dan rencana implementasi

Audit 27 November 2026: workspace kosong; Node 24.12.0, npm 11.6.2, Playwright CLI dan Chrome tersedia. Tidak ada firmware lokal atau infrastruktur yang perlu diubah. Halaman publik Wokwi dibaca dan main.py serta diagram.json diambil dari record sumber Next.js; salinan referensi disimpan lokal.

## Temuan sumber

main.py memakai GPIO26/27, timeout echo 30.000 µs, konstanta kecepatan suara 0,0343 cm/µs, menolak jarak <2 atau >400 cm. Lima percobaan per siklus dengan jeda 60 ms, median atas sampel valid; seluruh sampel gagal menghasilkan None. Siklus utama tidur dua detik. Data serial hanya teks, tidak terdapat HTTP/MQTT/WebSocket backend. Tidak ada aktuator.

Kalibrasi kosong 30 cm dan penuh 5 cm, rentang 25 cm. State awal NORMAL, ambang inklusif 20/80 dengan hysteresis 5 poin. Pemeriksaan kedua pada status NORMAL memastikan lompatan langsung antar ekstrem.

diagram.json memuat breadboard-half bb1, board-esp32-devkit-c-v4 esp, HC-SR04 ultrasonic1, resistor r1=2200 dan r2=3300. Sensor distance awal simulator sumber 5 cm. Dashboard demo memilih 14,5 cm sebagai contoh awal berlabel simulasi; bukan pembacaan Wokwi.

## Rencana yang dilaksanakan

1. Salin sumber referensi dan audit aturan serta topologi.
2. Implementasikan fungsi murni dan model monitoring terpisah dari transport.
3. Bangun scene Three.js dengan kalibrasi sumbu y yang eksplisit dan sensor tetap.
4. Hubungkan UI, grafik riwayat, simulasi error, dan adapter live tanpa transport palsu.
5. Jalankan uji unit, build, uji browser, inspeksi screenshot, lalu perbaiki temuan dan dokumentasikan batas verifikasi.
