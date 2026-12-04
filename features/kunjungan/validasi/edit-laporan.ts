import { z } from "zod";
import { PANJANG_PESAN_LAPORAN_MAKS } from "../types";
import { tanggalWajib } from "./jadwal";

const teks = z.string().trim().min(1, { error: "Pesan wajib diisi." })
  .max(PANJANG_PESAN_LAPORAN_MAKS, { error: "Pesan terlalu panjang." });
const id = z.coerce.number({ error: "Laporan tidak valid." }).int().positive();
const tanggal = z.union([tanggalWajib("Tanggal pengganti"), z.literal("")]);
const dasar = z.object({
  idLaporan: id,
  kunjunganId: id,
  pesanLama: z.string().min(1),
  pesan: teks,
});

/** Skema edit laporan pelanggan yang menunggu tanggapan admin. */
export const skemaEditLaporan = z.discriminatedUnion("jenis", [
  dasar.extend({ jenis: z.literal("kendala"), tanggalPenggantiLama: z.literal("") }),
  dasar.extend({
    jenis: z.literal("lewati"),
    tanggalPenggantiLama: tanggal,
    pengganti: z.enum(["tidak", "ya"]),
    tanggalPengganti: tanggal,
  }).superRefine((isian, konteks) => {
    if (isian.pengganti === "ya" && !isian.tanggalPengganti) {
      konteks.addIssue({ code: "custom", path: ["tanggalPengganti"], message: "Tanggal pengganti wajib diisi." });
    }
  }),
]);

type KunciGabungan<T> = T extends unknown ? keyof T : never;
export type IsianEditLaporan = KunciGabungan<z.input<typeof skemaEditLaporan>>;
