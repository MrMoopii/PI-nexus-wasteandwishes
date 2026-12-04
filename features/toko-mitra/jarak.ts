// Fungsi murni untuk halaman /toko-terdekat (kode tugas 3.5): tanpa database,
// tanpa sesi, dan tanpa API browser, jadi bisa dipakai di komponen klien dan
// diuji tanpa menjalankan aplikasi.

/**
 * Satu titik dalam derajat desimal, seperti kolom latitude dan longitude toko.
 */
export type Koordinat = { latitude: number; longitude: number };

// Jari-jari rata-rata bumi. Haversine menganggap bumi bulat; selisihnya dengan
// jarak di peta paling banyak sekitar 0,6%, cukup untuk mengurutkan toko.
const JARI_JARI_BUMI_KM = 6371;

function keRadian(derajat: number): number {
  return (derajat * Math.PI) / 180;
}

/**
 * Jarak garis lurus (km) antara dua titik dengan rumus Haversine. Bukan jarak
 * tempuh lewat jalan, jadi bisa lebih pendek dari rute di Google Maps.
 */
export function jarakKm(dari: Koordinat, ke: Koordinat): number {
  const selisihLat = keRadian(ke.latitude - dari.latitude);
  const selisihLng = keRadian(ke.longitude - dari.longitude);
  const a =
    Math.sin(selisihLat / 2) ** 2 +
    Math.cos(keRadian(dari.latitude)) *
      Math.cos(keRadian(ke.latitude)) *
      Math.sin(selisihLng / 2) ** 2;
  // Pembulatan bisa membuat a sedikit di atas 1, dan asin(>1) menghasilkan NaN.
  return 2 * JARI_JARI_BUMI_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

/**
 * Daftar toko dari yang terdekat dengan lokasi, masing-masing dengan jaraknya.
 * Toko yang jaraknya sama tetap dalam urutan semula (urut nama dari query).
 */
export function urutkanTerdekat<T extends Koordinat>(
  daftar: readonly T[],
  lokasi: Koordinat,
): { toko: T; jarakKm: number }[] {
  return daftar
    .map((toko) => ({ toko, jarakKm: jarakKm(lokasi, toko) }))
    .sort((a, b) => a.jarakKm - b.jarakKm);
}
