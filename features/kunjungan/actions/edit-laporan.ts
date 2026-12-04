"use server";

import { revalidatePath } from "next/cache";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { hariLibur, kunjunganPengambilan, laporanKendala } from "@/lib/db/schema";
import { requireLogin } from "@/lib/require-login";
import { akhirLanggananAktif } from "../queries/pelanggan";
import { isHariKerja } from "../jadwal";
import { skemaEditLaporan, type IsianEditLaporan } from "../validasi/edit-laporan";
import { teksIsian, type GalatIsian } from "../validasi/jadwal";

const KUNJUNGAN = kunjunganPengambilan;
const PESAN_PERIKSA = "Periksa kembali isian yang ditandai.";

/** Hasil edit laporan dari Tracker. */
type HasilEdit = { ok: true; pesan: string } | { ok: false; pesan: string; galat?: GalatIsian<IsianEditLaporan> };

/** Pelanggan mengubah isi laporan miliknya yang masih menunggu; gagal jika sudah berubah atau ditanggapi. */
export async function editLaporan(_sebelumnya: HasilEdit | null, formData: FormData): Promise<HasilEdit> {
  const cek = await requireLogin();
  if (!cek.ok) return { ok: false, pesan: cek.pesan };

  const hasil = skemaEditLaporan.safeParse(teksIsian(formData, [
    "idLaporan", "jenis", "kunjunganId", "pesanLama", "tanggalPenggantiLama",
    "pesan", "pengganti", "tanggalPengganti",
  ]));
  if (!hasil.success) return { ok: false, pesan: PESAN_PERIKSA, galat: z.flattenError(hasil.error).fieldErrors };
  const isian = hasil.data;
  const [laporan] = await getDb().select({ id: laporanKendala.idLaporan })
    .from(laporanKendala).where(and(
      eq(laporanKendala.idLaporan, isian.idLaporan),
      eq(laporanKendala.idUser, cek.idUser),
      eq(laporanKendala.kunjunganId, isian.kunjunganId),
      eq(laporanKendala.jenis, isian.jenis),
      eq(laporanKendala.status, "menunggu"),
    )).limit(1);
  if (!laporan) return { ok: false, pesan: "Laporan sudah ditanggapi atau tidak ditemukan. Muat ulang halaman." };

  const tanggalPengganti = isian.jenis === "lewati" && isian.pengganti === "ya" && isian.tanggalPengganti
    ? isian.tanggalPengganti
    : null;
  if (tanggalPengganti !== null) {
    const akhir = await akhirLanggananAktif(cek.idUser);
    const [kunjungan] = await getDb().select({ tanggal: KUNJUNGAN.tanggal }).from(KUNJUNGAN)
      .where(and(eq(KUNJUNGAN.idKunjungan, isian.kunjunganId), eq(KUNJUNGAN.idUser, cek.idUser))).limit(1);
    if (!akhir || !kunjungan || !isHariKerja(tanggalPengganti) || tanggalPengganti <= kunjungan.tanggal || tanggalPengganti > akhir) {
      return { ok: false, pesan: "Tanggal pengganti tidak memenuhi syarat." };
    }
    const [libur] = await getDb().select({ tanggal: hariLibur.tanggal }).from(hariLibur)
      .where(eq(hariLibur.tanggal, tanggalPengganti)).limit(1);
    const [bentrok] = await getDb().select({ id: KUNJUNGAN.idKunjungan }).from(KUNJUNGAN)
      .where(and(eq(KUNJUNGAN.idUser, cek.idUser), eq(KUNJUNGAN.tanggal, tanggalPengganti))).limit(1);
    if (libur || bentrok) return { ok: false, pesan: "Tanggal pengganti adalah hari libur atau sudah memiliki kunjungan." };
  }
  const [diubah] = await getDb().update(laporanKendala).set({ pesan: isian.pesan, tanggalPengganti })
    .where(and(
      eq(laporanKendala.idLaporan, isian.idLaporan),
      eq(laporanKendala.idUser, cek.idUser),
      eq(laporanKendala.kunjunganId, isian.kunjunganId),
      eq(laporanKendala.jenis, isian.jenis),
      eq(laporanKendala.status, "menunggu"),
      isNull(laporanKendala.tanggapanAdmin),
      eq(laporanKendala.pesan, isian.pesanLama),
      isian.tanggalPenggantiLama ? eq(laporanKendala.tanggalPengganti, isian.tanggalPenggantiLama) : isNull(laporanKendala.tanggalPengganti),
    )).returning({ id: laporanKendala.idLaporan });
  if (!diubah) return { ok: false, pesan: "Laporan berubah atau sudah ditanggapi. Muat ulang halaman." };
  revalidatePath("/tracker/laporan");
  revalidatePath("/admin/kendala");
  return { ok: true, pesan: "Laporan diperbarui." };
}
