import "server-only";

import { redirect } from "next/navigation";
import { and, asc, eq, gte, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  dataLangganan,
  hariLibur,
  pengajuanLangganan,
  users,
} from "@/lib/db/schema";
import { kondisiLanggananAktif } from "@/lib/langganan";
import { requireAdmin } from "@/lib/require-admin";
import type { PetaHariLibur } from "../jadwal";
import { isAturanHariLibur, type AturanHariLibur } from "../types";

// Query halaman admin "Jadwal Pelanggan" (kode tugas 2.7): pelanggan aktif beserta
// pola jadwal tetap dari kesepakatan yang ditunjuk data_langganan.pengajuan_id (2.8).
// Pola hanya bisa diubah admin, jadi seluruh berkas ini hanya untuk admin.

/** Jenis pelanggan yang dikenal, sama dengan CHECK pengajuan_langganan (2.1). */
export type JenisPelangganPola = "mou" | "reguler" | null;

/** Satu pelanggan aktif dengan kesepakatan yang berlaku, untuk daftar dan form ubah pola. */
export type PelangganPolaAktif = {
  idPengajuan: number;
  namaInstansi: string;
  namaPelanggan: string | null;
  jenisPelanggan: JenisPelangganPola;
  /** Pola hari 1 = Senin sampai 5 = Jumat; kosong jika pengajuan belum punya pola. */
  hariPengambilan: number[];
  jamMulai: string | null;
  jamSelesai: string | null;
  tanggalAkhir: string | null;
  /**
   * Versi baris pengajuan saat halaman dibuka, dalam bentuk ISO mikrodetik UTC.
   * Dikirim balik oleh form dan dicocokkan di ubahPolaJadwal(), supaya perubahan
   * dari tab lain tidak tertimpa (skenario KJG-27 langkah 8).
   */
  diperbaruiPada: string;
};

/** Jenis pelanggan dari database ke tipe sempit; nilai asing berarti data rusak. */
function keJenisPelanggan(nilai: string | null): JenisPelangganPola {
  if (nilai === null) return null;
  if (nilai === "mou" || nilai === "reguler") return nilai;
  throw new Error(`Jenis pelanggan tidak dikenal: ${nilai}`);
}

/**
 * Pelanggan dengan langganan aktif (kondisiLanggananAktif(), CONTRIBUTING 9.7)
 * yang punya penunjuk kesepakatan (data_langganan.pengajuan_id), beserta polanya.
 * Hanya admin; belum login dialihkan ke login, bukan admin ke beranda.
 * Gagal (dilempar) jika jenis pelanggan di database tidak dikenal.
 */
export async function getPelangganPolaAktif(): Promise<PelangganPolaAktif[]> {
  // 1. Cek admin sebelum membaca data (CONTRIBUTING 7.2).
  const cek = await requireAdmin();
  if (!cek.ok) redirect(cek.status === 401 ? "/auth/login" : "/");

  // 2. Hanya kolom yang dipakai tampilan; pengajuan harus milik pelanggan yang sama.
  const daftar = await getDb()
    .select({
      idPengajuan: pengajuanLangganan.idPengajuan,
      namaInstansi: pengajuanLangganan.namaInstansi,
      namaPelanggan: users.namaPelanggan,
      jenisPelanggan: pengajuanLangganan.jenisPelanggan,
      hariPengambilan: pengajuanLangganan.hariPengambilan,
      jamMulai: pengajuanLangganan.jamMulai,
      jamSelesai: pengajuanLangganan.jamSelesai,
      tanggalAkhir: dataLangganan.tanggalAkhirLangganan,
      // Teks ISO mikrodetik UTC, bukan Date: timestamptz menyimpan mikrodetik,
      // sedangkan Date di JS hanya milidetik sehingga nilainya tidak akan cocok.
      diperbaruiPada: sql<string>`to_char(${pengajuanLangganan.diperbaruiPada} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`,
    })
    .from(dataLangganan)
    .innerJoin(users, eq(users.idUser, dataLangganan.userId))
    .innerJoin(
      pengajuanLangganan,
      and(
        eq(pengajuanLangganan.idUser, dataLangganan.userId),
        eq(pengajuanLangganan.idPengajuan, dataLangganan.pengajuanId),
      ),
    )
    .where(kondisiLanggananAktif())
    .orderBy(asc(pengajuanLangganan.namaInstansi));

  // 3. Pola kosong tetap ditampilkan supaya admin bisa mengisinya; jam null berarti
  //    "menyesuaikan WW" dan hanya boleh untuk pelanggan reguler.
  return daftar.map((baris) => ({
    ...baris,
    jenisPelanggan: keJenisPelanggan(baris.jenisPelanggan),
    hariPengambilan: baris.hariPengambilan ?? [],
  }));
}

/**
 * Hari libur mulai tanggal `mulai`, untuk menghitung ulang kunjungan setelah pola
 * diubah admin (2.7). Libur setelah akhir rentang ikut dibaca karena hasil geser
 * boleh jatuh setelahnya. Dipakai ubahPolaJadwal() setelah requireAdmin(), jadi
 * jangan dipanggil dari tempat lain tanpa cek admin.
 * Gagal (dilempar) jika aturan hari libur di database tidak dikenal.
 */
export async function bacaPetaHariLibur(mulai: string): Promise<PetaHariLibur> {
  const daftar = await getDb()
    .select({ tanggal: hariLibur.tanggal, aturan: hariLibur.aturan })
    .from(hariLibur)
    .where(gte(hariLibur.tanggal, mulai));

  const peta = new Map<string, AturanHariLibur>();
  for (const { tanggal, aturan } of daftar) {
    if (!isAturanHariLibur(aturan)) {
      throw new Error(`Aturan hari libur tidak dikenal: ${aturan}`);
    }
    peta.set(tanggal, aturan);
  }
  return peta;
}
