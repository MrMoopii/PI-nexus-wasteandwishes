"use server";

import { revalidatePath } from "next/cache";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import {
  ISIAN_TEKS_TOKO,
  skemaIdToko,
  skemaToko,
  type GalatIsianToko,
  type NilaiIsianToko,
} from "../validasi/admin";

// Aksi admin toko mitra (kode tugas 3.4): tambah, ubah, dan hapus toko. Toko
// dinonaktifkan lewat centang "Toko aktif" di form ubah (ubahToko()).
// Dipanggil lewat useActionState dari form klien di app/admin/toko-mitra/_components/.

/** Hasil aksi admin untuk useActionState; isian yang diketik dikembalikan saat gagal. */
export type HasilAksiToko =
  | { ok: true; pesan: string }
  | {
      ok: false;
      pesan: string;
      galat?: GalatIsianToko;
      nilai?: NilaiIsianToko;
    };

/** Teks isian form toko apa adanya, hanya untuk dikembalikan ke form saat gagal. */
function nilaiIsian(formData: FormData): NilaiIsianToko {
  const nilai: NilaiIsianToko = {};
  for (const nama of ISIAN_TEKS_TOKO) {
    const isian = formData.get(nama);
    if (typeof isian === "string") nilai[nama] = isian;
  }
  nilai.aktif = formData.get("aktif") === "on";
  nilai.produkIds = formData
    .getAll("produkIds")
    .filter((isian): isian is string => typeof isian === "string");
  return nilai;
}

/** Hasil gagal form toko dengan pesan per isian. */
function isianSalah(
  galat: GalatIsianToko,
  nilai: NilaiIsianToko,
): HasilAksiToko {
  return {
    ok: false,
    pesan: "Periksa kembali isian yang ditandai.",
    galat,
    nilai,
  };
}

/**
 * Array Postgres dari ID produk. Ditulis sebagai ARRAY[...]::int[], bukan daftar
 * di dalam kurung, karena dipakai untuk unnest() dan perbandingan <> ALL(...).
 * Daftar kosong menjadi ARRAY[]::int[]: semua produk toko akan dihapus.
 */
function arrayProduk(ids: number[]) {
  if (ids.length === 0) return sql`ARRAY[]::int[]`;
  return sql`ARRAY[${sql.join(
    ids.map((id) => sql`${id}`),
    sql`, `,
  )}]::int[]`;
}

/** Segarkan halaman admin dan halaman publik yang menampilkan toko. */
function segarkanHalaman(idToko?: number): void {
  revalidatePath("/admin/toko-mitra");
  if (idToko !== undefined) revalidatePath(`/admin/toko-mitra/edit/${idToko}`);
  // Halaman publik /toko-terdekat (3.5) membaca toko aktif.
  revalidatePath("/toko-terdekat");
}

/**
 * Admin menambah toko mitra beserta daftar produk yang dijual.
 * Hanya admin; gagal jika isian salah. Toko dan produknya ditulis dalam satu
 * perintah (CONTRIBUTING 6.2), dan hanya produk aktif yang ikut tersimpan.
 */
export async function tambahToko(
  _sebelumnya: HasilAksiToko | null,
  formData: FormData,
): Promise<HasilAksiToko> {
  // 1. Cek admin sebelum membaca isian apa pun (CONTRIBUTING 7.2).
  const cek = await requireAdmin();
  if (!cek.ok) return { ok: false, pesan: cek.pesan };

  // 2. Validasi isian (CONTRIBUTING 9.8); teks yang diketik ikut dikembalikan.
  const nilai = nilaiIsian(formData);
  const hasil = skemaToko.safeParse(nilai);
  if (!hasil.success) {
    return isianSalah(z.flattenError(hasil.error).fieldErrors, nilai);
  }
  const data = hasil.data;
  const produkIds = arrayProduk(data.produkIds);

  // 3. Satu perintah: buat toko, lalu isi produk_toko. Produk yang tidak aktif
  //    atau tidak ada dilewati join, dan ON CONFLICT mencegah baris ganda.
  const hasilSimpan = await getDb().execute<{
    id_toko: number;
    jumlah_produk: number;
  }>(sql`
    WITH toko_baru AS (
      INSERT INTO toko_mitra (
        nama_toko, alamat, latitude, longitude, link_maps, jam_buka, kontak,
        aktif
      )
      VALUES (
        ${data.namaToko}::text, ${data.alamat}::text,
        ${data.koordinat.latitude}::numeric, ${data.koordinat.longitude}::numeric,
        ${data.linkMaps}::text,
        ${data.jamBuka}::text, ${data.kontak}::text, ${data.aktif}::boolean
      )
      RETURNING id_toko
    ),
    sinkron AS (
      INSERT INTO produk_toko (toko_id, produk_id)
      SELECT toko_baru.id_toko, produk.id_produk
      FROM toko_baru
      CROSS JOIN unnest(${produkIds}) AS pilihan(id_produk)
      INNER JOIN produk
        ON produk.id_produk = pilihan.id_produk
       AND produk.status_produk = 'aktif'
      ON CONFLICT DO NOTHING
      RETURNING produk_id
    )
    SELECT toko_baru.id_toko, (SELECT count(*) FROM sinkron)::int AS jumlah_produk
    FROM toko_baru
  `);

  const baru = hasilSimpan.rows[0];
  if (!baru) {
    return { ok: false, pesan: "Gagal menyimpan toko. Silakan coba lagi." };
  }

  // 4. Segarkan daftar admin dan halaman publik.
  segarkanHalaman();
  return { ok: true, pesan: "Toko berhasil disimpan." };
}

/**
 * Admin mengubah toko mitra dan daftar produk yang dijualnya.
 * Hanya admin; gagal jika isian salah atau toko sudah tidak ada. Produk yang
 * tidak dicentang dihapus, yang baru dicentang ditambahkan, dalam satu perintah.
 */
export async function ubahToko(
  _sebelumnya: HasilAksiToko | null,
  formData: FormData,
): Promise<HasilAksiToko> {
  // 1. Cek admin sebelum membaca isian apa pun (CONTRIBUTING 7.2).
  const cek = await requireAdmin();
  if (!cek.ok) return { ok: false, pesan: cek.pesan };

  // 2. Validasi ID toko dari form (hidden input, bukan dari URL).
  const id = skemaIdToko.safeParse({ idToko: formData.get("idToko") });
  if (!id.success) {
    return {
      ok: false,
      pesan: id.error.issues[0]?.message ?? "Toko tidak valid.",
    };
  }
  const { idToko } = id.data;

  // 3. Validasi isian form (CONTRIBUTING 9.8).
  const nilai = nilaiIsian(formData);
  const hasil = skemaToko.safeParse(nilai);
  if (!hasil.success) {
    return isianSalah(z.flattenError(hasil.error).fieldErrors, nilai);
  }
  const data = hasil.data;
  const produkIds = arrayProduk(data.produkIds);

  // 4. Satu perintah: ubah toko, hapus produk yang tidak dicentang, tambahkan
  //    yang baru. CTE hapus dan sinkron dirujuk di SELECT akhir supaya keduanya
  //    benar-benar dijalankan (CONTRIBUTING 6.2).
  const hasilUbah = await getDb().execute<{
    id_toko: number;
    jumlah_dihapus: number;
    jumlah_ditambah: number;
  }>(sql`
    WITH ubah AS (
      UPDATE toko_mitra
      SET nama_toko = ${data.namaToko}::text,
          alamat = ${data.alamat}::text,
          latitude = ${data.koordinat.latitude}::numeric,
          longitude = ${data.koordinat.longitude}::numeric,
          link_maps = ${data.linkMaps}::text,
          jam_buka = ${data.jamBuka}::text,
          kontak = ${data.kontak}::text,
          aktif = ${data.aktif}::boolean
      WHERE id_toko = ${idToko}
      RETURNING id_toko
    ),
    hapus AS (
      DELETE FROM produk_toko
      WHERE toko_id = ${idToko}
        AND produk_id <> ALL(${produkIds})
      RETURNING produk_id
    ),
    sinkron AS (
      INSERT INTO produk_toko (toko_id, produk_id)
      SELECT ubah.id_toko, produk.id_produk
      FROM ubah
      CROSS JOIN unnest(${produkIds}) AS pilihan(id_produk)
      INNER JOIN produk
        ON produk.id_produk = pilihan.id_produk
       AND produk.status_produk = 'aktif'
      ON CONFLICT DO NOTHING
      RETURNING produk_id
    )
    SELECT ubah.id_toko,
      (SELECT count(*) FROM hapus)::int AS jumlah_dihapus,
      (SELECT count(*) FROM sinkron)::int AS jumlah_ditambah
    FROM ubah
  `);

  const diubah = hasilUbah.rows[0];
  if (!diubah) {
    return { ok: false, pesan: "Toko tidak ditemukan atau sudah dihapus." };
  }

  // 5. Segarkan daftar admin, halaman ubah, dan halaman publik.
  segarkanHalaman(idToko);
  return { ok: true, pesan: "Perubahan toko disimpan." };
}

/**
 * Admin menghapus toko mitra secara permanen beserta daftar produknya
 * (produk_toko). Untuk menyembunyikan sementara, pakai centang "Toko aktif" di
 * form ubah. Hanya admin; gagal jika toko sudah tidak ada.
 */
export async function hapusToko(
  _sebelumnya: HasilAksiToko | null,
  formData: FormData,
): Promise<HasilAksiToko> {
  // 1. Cek admin sebelum membaca isian apa pun (CONTRIBUTING 7.2).
  const cek = await requireAdmin();
  if (!cek.ok) return { ok: false, pesan: cek.pesan };

  // 2. Validasi ID toko dari form (CONTRIBUTING 9.8).
  const id = skemaIdToko.safeParse({ idToko: formData.get("idToko") });
  if (!id.success) {
    return {
      ok: false,
      pesan: id.error.issues[0]?.message ?? "Toko tidak valid.",
    };
  }
  const { idToko } = id.data;

  // 3. Satu perintah: hapus relasi di produk_toko lalu hapus toko_mitra.
  //    CTE hapus_produk dirujuk di SELECT akhir supaya ikut dieksekusi (CONTRIBUTING 6.2).
  const hasilHapus = await getDb().execute<{
    id_toko: number;
    jumlah_produk_dihapus: number;
  }>(sql`
    WITH hapus_produk AS (
      DELETE FROM produk_toko
      WHERE toko_id = ${idToko}
      RETURNING produk_id
    ),
    hapus_toko AS (
      DELETE FROM toko_mitra
      WHERE id_toko = ${idToko}
      RETURNING id_toko
    )
    SELECT hapus_toko.id_toko,
      (SELECT count(*) FROM hapus_produk)::int AS jumlah_produk_dihapus
    FROM hapus_toko
  `);

  const terhapus = hasilHapus.rows[0];
  if (!terhapus) {
    return { ok: false, pesan: "Toko tidak ditemukan atau sudah dihapus." };
  }

  // 4. Segarkan daftar admin, halaman ubah, dan halaman publik.
  segarkanHalaman(idToko);
  return { ok: true, pesan: "Toko berhasil dihapus." };
}

