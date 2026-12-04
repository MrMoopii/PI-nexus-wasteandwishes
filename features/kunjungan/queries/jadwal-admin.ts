import "server-only";

import { asc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { kunjunganPengambilan, pengajuanLangganan } from "@/lib/db/schema";
import { tanggalHariIniJakarta } from "@/lib/format-tanggal";
import { requireAdmin } from "@/lib/require-admin";
import { isStatusKunjungan, type StatusKunjungan } from "../types";
import type { InputFilterJadwal } from "../validasi/jadwal-admin";

// Query halaman jadwal kunjungan admin (perbaikan kode tugas 2.2). Baris pertama
// import "server-only" supaya tidak terimpor ke komponen klien (CONTRIBUTING 4.2 no. 2).
// Halaman ini hanya membaca data; tidak ada aksi yang mengubah kunjungan.

/** Satu baris jadwal. Kolom yang dipakai kedua filter ada semua, tabel memilihnya. */
export type BarisJadwal = {
  idKunjungan: number;
  namaInstansi: string;
  tanggal: string;
  jamMulai: string | null;
  jamSelesai: string | null;
  status: StatusKunjungan;
};

/** Hasil halaman jadwal: filter yang akhirnya dipakai beserta barisnya. */
export type JadwalKunjungan = {
  mode: "tanggal" | "instansi";
  /** Tanggal yang ditampilkan (mode tanggal), atau nama instansi (mode instansi). */
  label: string;
  daftar: BarisJadwal[];
};

/** Kolom yang dipakai tampilan, sama untuk kedua filter. */
const kolomJadwal = {
  idKunjungan: kunjunganPengambilan.idKunjungan,
  namaInstansi: pengajuanLangganan.namaInstansi,
  tanggal: kunjunganPengambilan.tanggal,
  jamMulai: kunjunganPengambilan.jamMulai,
  jamSelesai: kunjunganPengambilan.jamSelesai,
  status: kunjunganPengambilan.status,
};

/** Status dari database bertipe string; status asing berarti data rusak. */
function keBarisJadwal(baris: {
  idKunjungan: number;
  namaInstansi: string;
  tanggal: string;
  jamMulai: string | null;
  jamSelesai: string | null;
  status: string;
}): BarisJadwal {
  if (!isStatusKunjungan(baris.status)) {
    throw new Error(`Status kunjungan tidak dikenal: ${baris.status}`);
  }
  return { ...baris, status: baris.status };
}

/**
 * Jadwal kunjungan untuk halaman admin. Filter tanggal (kosong berarti hari ini
 * WIB) menampilkan semua kunjungan pada tanggal itu; filter instansi menampilkan
 * semua kunjungan instansi itu, semua tanggal dan status.
 * Hanya admin; belum login dialihkan ke login, bukan admin ke beranda.
 */
export async function getJadwalKunjungan(
  filter: InputFilterJadwal,
): Promise<JadwalKunjungan> {
  // 1. Cek admin sebelum membaca data (CONTRIBUTING 7.2).
  const cek = await requireAdmin();
  if (!cek.ok) redirect(cek.status === 401 ? "/auth/login" : "/");

  // 2. Filter instansi: semua kunjungan instansi itu, urut tanggal lalu jam.
  if (filter.mode === "instansi" && filter.instansi) {
    const daftar = await getDb()
      .select(kolomJadwal)
      .from(kunjunganPengambilan)
      .innerJoin(
        pengajuanLangganan,
        eq(pengajuanLangganan.idPengajuan, kunjunganPengambilan.pengajuanId),
      )
      .where(eq(pengajuanLangganan.namaInstansi, filter.instansi))
      .orderBy(
        asc(kunjunganPengambilan.tanggal),
        asc(kunjunganPengambilan.jamMulai),
        asc(kunjunganPengambilan.idKunjungan),
      );

    return {
      mode: "instansi",
      label: filter.instansi,
      daftar: daftar.map(keBarisJadwal),
    };
  }

  // 3. Filter tanggal: semua kunjungan pada tanggal itu, urut jam lalu id.
  const tanggal = filter.tanggal ?? tanggalHariIniJakarta();
  const daftar = await getDb()
    .select(kolomJadwal)
    .from(kunjunganPengambilan)
    .innerJoin(
      pengajuanLangganan,
      eq(pengajuanLangganan.idPengajuan, kunjunganPengambilan.pengajuanId),
    )
    .where(eq(kunjunganPengambilan.tanggal, tanggal))
    .orderBy(
      asc(kunjunganPengambilan.jamMulai),
      asc(kunjunganPengambilan.idKunjungan),
    );

  return { mode: "tanggal", label: tanggal, daftar: daftar.map(keBarisJadwal) };
}

/**
 * Nama instansi yang punya kunjungan, untuk pilihan dropdown filter. Hanya admin.
 * Diambil dari pengajuan yang dirujuk kunjungan, jadi instansi tanpa kunjungan
 * tidak muncul.
 */
export async function getDaftarInstansi(): Promise<string[]> {
  // 1. Cek admin sebelum membaca data (CONTRIBUTING 7.2).
  const cek = await requireAdmin();
  if (!cek.ok) redirect(cek.status === 401 ? "/auth/login" : "/");

  // 2. DISTINCT nama instansi dari kunjungan yang ada, urut abjad.
  const baris = await getDb()
    .selectDistinct({ namaInstansi: pengajuanLangganan.namaInstansi })
    .from(kunjunganPengambilan)
    .innerJoin(
      pengajuanLangganan,
      eq(pengajuanLangganan.idPengajuan, kunjunganPengambilan.pengajuanId),
    )
    .orderBy(asc(pengajuanLangganan.namaInstansi));

  return baris.map((item) => item.namaInstansi);
}
