"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { transaksi } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/require-admin";
import { skemaTandaiSelesai } from "../validasi/admin-pesanan";

/** Hasil tandaiPesananSelesai() untuk useActionState di halaman detail pesanan admin. */
export type HasilTandaiSelesai =
  | { ok: true; pesan: string }
  | { ok: false; pesan: string };

/**
 * Admin menandai pesanan toko yang sudah dibayar sebagai selesai (kode tugas 3.9).
 * Hanya admin. Gagal jika ID tidak valid, pesanan tidak ada, atau statusnya bukan
 * dibayar lagi (belum dibayar, sudah selesai, atau diubah dari tab lain).
 */
export async function tandaiPesananSelesai(
  _sebelumnya: HasilTandaiSelesai | null,
  formData: FormData,
): Promise<HasilTandaiSelesai> {
  // 1. Cek admin sebelum membaca isian apa pun (CONTRIBUTING 7.2).
  const cek = await requireAdmin();
  if (!cek.ok) return { ok: false, pesan: cek.pesan };

  // 2. Validasi isian (CONTRIBUTING 9.8). Status tujuan tidak dibaca dari form.
  const hasil = skemaTandaiSelesai.safeParse({
    idTransaksi: formData.get("idTransaksi"),
  });
  if (!hasil.success) {
    return {
      ok: false,
      pesan: hasil.error.issues[0]?.message ?? "Isian tidak valid.",
    };
  }
  const { idTransaksi } = hasil.data;

  // 3. Satu UPDATE bersyarat (CONTRIBUTING 6.2): hanya pesanan yang masih dibayar yang
  //    berubah. Satu-satunya status asal yang diizinkan adalah dibayar, jadi syarat ini
  //    sekaligus menolak pesanan yang belum dibayar dan kiriman dari tab yang usang.
  const [diubah] = await getDb()
    .update(transaksi)
    .set({ status: "selesai" })
    .where(
      and(
        eq(transaksi.idTransaksi, idTransaksi),
        eq(transaksi.status, "dibayar"),
      ),
    )
    .returning({ idTransaksi: transaksi.idTransaksi });
  if (!diubah) {
    return {
      ok: false,
      pesan:
        "Pesanan tidak ditemukan atau statusnya bukan Dibayar lagi. Muat ulang halaman.",
    };
  }

  // 4. Segarkan daftar, detail, dan riwayat pelanggan supaya status baru langsung terlihat.
  revalidatePath("/admin/pesanan-toko");
  revalidatePath(`/admin/pesanan-toko/${idTransaksi}`);
  revalidatePath("/toko/pesanan");
  return { ok: true, pesan: `Pesanan #${idTransaksi} ditandai selesai.` };
}
