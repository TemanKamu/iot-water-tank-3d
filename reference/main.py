from machine import Pin, time_pulse_us
from time import sleep, sleep_us, sleep_ms

# ==================================
# KONFIGURASI PIN ESP32
# ==================================

TRIG_PIN = 26
ECHO_PIN = 27

trig = Pin(TRIG_PIN, Pin.OUT)
echo = Pin(ECHO_PIN, Pin.IN)

# ==================================
# KONFIGURASI TANDON AIR (KALIBRASI)
# ==================================

# Ganti dengan hasil ukur tandon asli saat praktek.
# JARAK_KOSONG : jarak sensor ke dasar tandon (air 0%)
# JARAK_PENUH  : jarak sensor ke level air maksimum (air 100%)
JARAK_KOSONG = 30.0
JARAK_PENUH = 5.0

# Ambang batas status air (dalam persen)
BATAS_HABIS = 20
BATAS_PENUH = 80

# Hysteresis (mencegah status bolak-balik)
HYSTERESIS = 5

# Jumlah pembacaan per siklus (untuk median)
JUMLAH_SAMPEL = 5

status_air = "NORMAL"

# ==================================
# FUNGSI MEMBACA SENSOR (1 KALI)
# ==================================

def baca_jarak_sekali():

    trig.value(0)
    sleep_us(2)

    trig.value(1)
    sleep_us(10)
    trig.value(0)

    try:
        durasi = time_pulse_us(echo, 1, 30000)

        if durasi < 0:
            return None

        jarak = (durasi * 0.0343) / 2

        if jarak < 2 or jarak > 400:
            return None

        return jarak

    except OSError:
        return None


# ==================================
# FUNGSI MEMBACA JARAK (MEDIAN)
# ==================================

def baca_jarak():

    hasil = []

    for _ in range(JUMLAH_SAMPEL):
        j = baca_jarak_sekali()
        if j is not None:
            hasil.append(j)
        sleep_ms(60)

    if len(hasil) == 0:
        return None

    hasil.sort()
    return hasil[len(hasil) // 2]


# ==================================
# FUNGSI MENGHITUNG LEVEL AIR
# ==================================

def hitung_level(jarak):

    rentang = JARAK_KOSONG - JARAK_PENUH

    persentase = (JARAK_KOSONG - jarak) / rentang * 100

    if persentase < 0:
        persentase = 0

    if persentase > 100:
        persentase = 100

    tinggi_air = persentase / 100 * rentang

    return tinggi_air, persentase


# ==================================
# FUNGSI MENENTUKAN STATUS AIR
# ==================================

def tentukan_status(persen):

    global status_air

    if status_air == "HAMPIR HABIS":
        if persen >= BATAS_HABIS + HYSTERESIS:
            status_air = "NORMAL"

    elif status_air == "HAMPIR PENUH":
        if persen <= BATAS_PENUH - HYSTERESIS:
            status_air = "NORMAL"

    else:
        if persen <= BATAS_HABIS:
            status_air = "HAMPIR HABIS"

        elif persen >= BATAS_PENUH:
            status_air = "HAMPIR PENUH"

    # Periksa kemungkinan perpindahan langsung
    if status_air == "NORMAL":
        if persen <= BATAS_HABIS:
            status_air = "HAMPIR HABIS"
        elif persen >= BATAS_PENUH:
            status_air = "HAMPIR PENUH"

    return status_air


# ==================================
# PROGRAM UTAMA
# ==================================

print("================================")
print(" SISTEM MONITORING TANDON AIR")
print("================================")

while True:

    jarak = baca_jarak()

    if jarak is not None:

        tinggi_air, persen = hitung_level(jarak)

        status = tentukan_status(persen)

        print("--------------------------------")
        print("Jarak Sensor :", round(jarak, 2), "cm")
        print("Tinggi Air   :", round(tinggi_air, 2), "cm")
        print("Persentase   :", round(persen, 2), "%")
        print("Status Air   :", status)

    else:
        print("Peringatan: Sensor gagal membaca!")

    sleep(2)