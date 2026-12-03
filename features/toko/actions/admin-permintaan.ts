"use server";

import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { permintaanProduk } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/require-admin";
import { bolehTransisi } from "../aturan";
import { LABEL_STATUS_PERMINTAAN } from "../types";
import {
  skemaUbahStatus,
  type GalatIsianUbahStatus,
  type IsianUbahStatus,
  type NilaiIsianUbahStatus,
} from "../validasi/admin-permintaan";

/** Hasil ubahStatusPermintaan() untuk useActionState di halaman detail admin. */
export type HasilUbahStatus =
  | { ok: true; pesan: string }
  | {
      ok: false;
      pesan: string;
      galat?: GalatIsianUbahStatus;
      nilai?: NilaiIsianUbahStatus;
    };

const ISIAN_UBAH_STATUS: IsianUbahStatus[] = [
  "idPermintaan",
  "statusAsal",
  "status",
  "catatanAdmin",
];

/** Teks isian yang sudah diketik, dikembalikan ke form saat gagal. */
function nilaiDariForm(formData: FormData): NilaiIsianUbahStatus {
  const nilai: NilaiIsianUbahStatus = {};
  for (const nama of ISIAN_UBAH_STATUS) {
    const isian = formData.get(nama);
    if (typeof isian === "string") nilai[nama] = isian;
  }
  return nilai;
}

/**
 * Admin mengubah status permintaan produk (kode tugas 3.7).
 * Status tidak bisa lompat atau mundur: tujuan harus diizinkan dari
 * status asal yang dikirim form, dan UPDATE bersyarat
 * `WHERE status = statusAsal` menolak perubahan jika status sudah
 * berubah di tempat lain (CONTRIBUTING 6.2). Gagal jika isian salah,
 * status asal sudah berubah, atau transisinya tidak diizinkan.
 */
export async function ubahStatusPermintaan(
  _sebelumnya: HasilUbahStatus | null,
  formData: FormData,
): Promise<HasilUbahStatus> {
  // 1. Cek admin sebelum membaca isian apa pun (CONTRIBUTING 7.2).
  const cek = await requireAdmin();
  if (!cek.ok) return { ok: false, pesan: cek.pesan };

  // 2. Validasi isian (CONTRIBUTING 9.8). idUser dan peran tidak masuk
  //    skema; semuanya dari sesi.
  const nilai = nilaiDariForm(formData);
  const hasil = skemaUbahStatus.safeParse(nilai);
  if (!hasil.success) {
    return {
      ok: false,
      pesan: "Periksa kembali isian yang ditandai.",
      galat: z.flattenError(hasil.error).fieldErrors,
      nilai,
    };
  }
  const { idPermintaan, statusAsal, status, catatanAdmin } = hasil.data;

  // 3. Cek transisi diizinkan dari status asal (aturan.ts). Status asal
  //    berasal dari form; kalau dipalsukan, tidak ada baris yang berubah
  //    karena UPDATE-nya bersyarat status. Pesan memakai label status,
  //    bukan nilai database (3.17).
  if (!bolehTransisi(statusAsal, status)) {
    const dari = LABEL_STATUS_PERMINTAAN[statusAsal];
    const ke = LABEL_STATUS_PERMINTAAN[status];
    return {
      ok: false,
      pesan: `Status tidak bisa berubah dari ${dari} ke ${ke}.`,
      nilai,
    };
  }

  // 4. Satu UPDATE bersyarat (CONTRIBUTING 6.2): hanya ditulis jika status
  //    masih sesuai dengan statusAsal dari form, jadi perubahan di tempat
  //    lain tidak ditimpa. diperbarui_pada tidak diisi otomatis, jadi
  //    harus ditulis sendiri.
  const [diubah] = await getDb()
    .update(permintaanProduk)
    .set({
      status,
      catatanAdmin,
      // Kolom ini tidak otomatis; UPDATE tanpa now() berarti nilai lama
      // (lihat komentar skema, CONTRIBUTING 6.2).
      diperbaruiPada: sql`now()`,
    })
    .where(
      and(
        eq(permintaanProduk.idPermintaan, idPermintaan),
        eq(permintaanProduk.status, statusAsal),
      ),
    )
    .returning({ idPermintaan: permintaanProduk.idPermintaan });
  if (!diubah) {
    return {
      ok: false,
      pesan: "Status sudah berubah di tempat lain. Muat ulang halaman.",
      nilai,
    };
  }

  // 5. Segarkan halaman daftar dan detail supaya langsung terlihat. Pesan
  //    sukses juga memakai label status (3.17).
  revalidatePath("/admin/permintaan-produk");
  revalidatePath(`/admin/permintaan-produk/${idPermintaan}`);
  return {
    ok: true,
    pesan: `Status permintaan ${idPermintaan} diubah ke ${LABEL_STATUS_PERMINTAAN[status]}.`,
  };
}
