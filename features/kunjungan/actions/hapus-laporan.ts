"use server";

import { revalidatePath } from "next/cache";
import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { requireLogin } from "@/lib/require-login";
import { skemaHapusLaporan } from "../validasi/hapus-laporan";

type HasilHapus = { ok: true; pesan: string } | { ok: false; pesan: string };

/** Pelanggan menghapus laporan miliknya yang masih menunggu; lewati memulihkan status asalnya. */
export async function hapusLaporan(formData: FormData): Promise<HasilHapus> {
  const cek = await requireLogin();
  if (!cek.ok) return { ok: false, pesan: cek.pesan };

  const hasil = skemaHapusLaporan.safeParse({ idLaporan: formData.get("idLaporan") });
  if (!hasil.success) return { ok: false, pesan: hasil.error.issues[0]?.message ?? "Laporan tidak valid." };

  const perubahan = await getDb().execute(sql`
    WITH laporan AS (
      SELECT id_laporan, kunjungan_id, jenis, status_asal_kunjungan
      FROM laporan_kendala
      WHERE id_laporan = ${hasil.data.idLaporan}
        AND id_user = ${cek.idUser}
        AND status = 'menunggu'
    ), dipulihkan AS (
      UPDATE kunjungan_pengambilan k
      SET status = l.status_asal_kunjungan
      FROM laporan l
      WHERE l.jenis = 'lewati'
        AND l.status_asal_kunjungan IS NOT NULL
        AND k.id_kunjungan = l.kunjungan_id
        AND k.id_user = ${cek.idUser}
        AND k.status = 'dilewati'
      RETURNING k.id_kunjungan
    ), dihapus AS (
      DELETE FROM laporan_kendala l
      USING laporan t
      WHERE l.id_laporan = t.id_laporan
        AND l.id_user = ${cek.idUser}
        AND l.status = 'menunggu'
        AND (
          (t.jenis = 'kendala')
          OR EXISTS (SELECT 1 FROM dipulihkan p WHERE p.id_kunjungan = t.kunjungan_id)
        )
      RETURNING l.kunjungan_id
    )
    SELECT kunjungan_id FROM dihapus
  `);
  if (perubahan.rows.length === 0) return { ok: false, pesan: "Laporan sudah ditanggapi atau tidak ditemukan." };

  revalidatePath("/tracker/laporan");
  revalidatePath("/tracker");
  revalidatePath("/admin/kendala");
  return { ok: true, pesan: "Laporan dihapus." };
}
