import "server-only";
import { tanggalHariIniJakarta } from "@/lib/format-tanggal";

/**
 * Mendapatkan jam dan menit sekarang dalam format HH:MM di zona waktu Asia/Jakarta.
 */
export function jamSekarangJakarta(): string {
  const formatter = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = formatter.formatToParts(new Date());
  const hour = parts.find((p) => p.type === "hour")?.value.padStart(2, "0") ?? "00";
  const minute = parts.find((p) => p.type === "minute")?.value.padStart(2, "0") ?? "00";
  return `${hour}:${minute}`;
}

/**
 * Memeriksa apakah suatu event sudah lewat berdasarkan tanggal pelaksanaan dan waktu selesai menurut WIB.
 * Menggunakan perbandingan teks YYYY-MM-DD dan HH:MM murni tanpa new Date(string) atau parseInt (CONTRIBUTING 9.2).
 * Jika waktuSelesai null, event dianggap selesai di akhir hari (23:59).
 */
export function eventSudahLewat(event: {
  tanggalPelaksanaan: string;
  waktuSelesai: string | null;
}): boolean {
  const tglHariIni = tanggalHariIniJakarta();

  // Jika tanggal pelaksanaan di masa lalu (teks YYYY-MM-DD lebih kecil)
  if (event.tanggalPelaksanaan < tglHariIni) {
    return true;
  }

  // Jika tanggal pelaksanaan di masa depan
  if (event.tanggalPelaksanaan > tglHariIni) {
    return false;
  }

  // Jika tanggal pelaksanaan adalah hari ini
  const jamSekarang = jamSekarangJakarta();
  const jamSelesai = event.waktuSelesai ?? "23:59";

  return jamSekarang > jamSelesai;
}

/**
 * Status akhir event saat disimpan oleh admin.
 * Tidak lagi memaksa menjadi "lalu" (CONTRIBUTING 3.3).
 * Mengembalikan statusInput jika valid ("draft" atau "aktif"), default "draft".
 */
export function statusAkhirEvent(statusInput: string): "draft" | "aktif" {
  if (statusInput === "aktif") {
    return "aktif";
  }
  return "draft";
}