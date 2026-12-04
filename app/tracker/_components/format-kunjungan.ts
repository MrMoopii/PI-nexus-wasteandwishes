import { namaHari, type KunjunganTracker } from "@/features/kunjungan/types";
import { formatTanggal, formatWaktu } from "@/lib/format-tanggal";

/** Tanggal kunjungan dengan nama hari Indonesia. */
export function teksTanggal(tanggal: string, hari: number): string {
  return `${namaHari(hari)}, ${formatTanggal(tanggal)}`;
}

/** Rentang jam kunjungan, atau keterangan netral jika jam belum ditetapkan. */
export function teksJam(jamMulai: string | null, jamSelesai: string | null): string {
  if (jamMulai !== null && jamSelesai !== null) {
    return formatWaktu(jamMulai, jamSelesai);
  }
  return "Jam menyesuaikan Waste and Wishes";
}

/** Angka dengan pemisah Indonesia dan paling banyak dua desimal. */
export function teksAngka(angka: number): string {
  return angka.toLocaleString("id-ID", { maximumFractionDigits: 2 });
}

/** Keterangan hasil atau kendala kunjungan untuk tampilan pelanggan. */
export function keteranganKunjungan(kunjungan: KunjunganTracker): string | null {
  const { jumlahEmber, beratKg, alasanKendala, tanggalPalingLambat } = kunjungan;
  const ember = jumlahEmber === null ? null : `${jumlahEmber} ember`;
  switch (kunjungan.status) {
    case "dijadwalkan":
      return null;
    case "diambil":
      return ember ? `${ember} sudah diambil. Berat menyusul setelah ditimbang.` : "Sudah diambil. Berat menyusul setelah ditimbang.";
    case "ditimbang":
      return [ember, beratKg === null ? null : `${teksAngka(beratKg)} kg`]
        .filter((bagian) => bagian !== null)
        .join(" · ");
    case "tertunda":
      return [
        alasanKendala ? `Ditunda: ${alasanKendala}.` : "Ditunda.",
        tanggalPalingLambat ? `Diambil paling lambat ${formatTanggal(tanggalPalingLambat)}.` : null,
      ].filter((bagian) => bagian !== null).join(" ");
    case "batal":
      return alasanKendala ? `Pengambilan dibatalkan: ${alasanKendala}.` : "Pengambilan dibatalkan.";
    case "dilewati":
      return "Dilewati atas permintaan Anda.";
  }
}
