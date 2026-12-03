"use server";

import { requireAdmin } from "@/lib/require-admin";
import { getDb } from "@/lib/db";
import { produk, fotoProduk } from "@/lib/db/schema";
import { and, eq, asc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { deleteImageKitFiles } from "@/lib/imagekit";
import {
  skemaCaraBeli,
  skemaIsianHapusProduk,
  skemaIsianTambahProduk,
  skemaIsianUbahProduk,
  skemaStokProduk,
} from "@/features/toko/validasi/admin-produk";

export type FotoData = {
  idFoto?: number;
  url: string;
  fileId: string;
  urutan: number;
  isPrimary: boolean;
};

export async function getFotoProduk(productId: number): Promise<FotoData[]> {
  const cek = await requireAdmin();
  if (!cek.ok) return [];

  const rows = await getDb()
    .select()
    .from(fotoProduk)
    .where(eq(fotoProduk.productId, productId))
    .orderBy(asc(fotoProduk.urutan));

  return rows.map((r) => ({
    idFoto: r.idFoto,
    url: r.url,
    fileId: r.fileId,
    urutan: r.urutan,
    isPrimary: r.isPrimary,
  }));
}

/** Urai daftar JSON dari input tersembunyi. Kosong atau rusak dianggap daftar kosong. */
function uraiDaftar<T>(teks: string): T[] {
  if (!teks) return [];
  try {
    return JSON.parse(teks);
  } catch (error) {
    console.error("Daftar foto di form produk tidak terbaca:", error);
    return [];
  }
}

/** Admin menambah produk toko beserta fotonya. Hanya admin; gagal jika isian tidak valid. */
export async function tambahProduk(formData: FormData) {
  const cek = await requireAdmin();
  if (!cek.ok) {
    return { error: cek.pesan };
  }

  const isian = skemaIsianTambahProduk.safeParse(Object.fromEntries(formData));
  if (!isian.success) return { error: "Isian tidak valid." };
  const { namaProduk, jenisProduk, hargaProduk, jumlahStok } = isian.data;
  const { deskripsi, berat } = isian.data;
  const { fotoList: fotoListRaw, deletedFileIds: deletedFileIdsRaw } =
    isian.data;

  const fotoList = uraiDaftar<FotoData>(fotoListRaw);
  const deletedFileIds = uraiDaftar<string>(deletedFileIdsRaw);

  // Hapus file dari ImageKit jika ada yang dihapus saat form dibuka
  if (deletedFileIds.length > 0) {
    await deleteImageKitFiles(deletedFileIds);
  }

  if (!namaProduk?.trim()) {
    return { error: "Nama produk tidak boleh kosong" };
  }

  if (!jenisProduk?.trim()) {
    return { error: "Jenis produk tidak boleh kosong" };
  }

  const harga = Number(hargaProduk);
  if (!(Number.isInteger(harga) && harga > 0)) {
    return { error: "Harga harus berupa angka positif" };
  }

  const stok = Number(jumlahStok);
  if (!(Number.isInteger(stok) && stok >= 0)) {
    return { error: "Stok harus berupa angka tidak negatif" };
  }

  // Isian tidak dikirim berarti keranjang (bawaan kolom). Nilai lain, termasuk File, ditolak.
  const hasilCaraBeli = skemaCaraBeli.safeParse(
    formData.get("caraBeli") ?? "keranjang",
  );
  if (!hasilCaraBeli.success) {
    return { error: "Cara beli tidak valid" };
  }

  // Tentukan URL foto utama untuk kolom gambarUrl tabel produk
  const primaryFoto = fotoList.find((f) => f.isPrimary) || fotoList[0];
  const gambarUtamaUrl = primaryFoto ? primaryFoto.url : null;

  const [inserted] = await getDb()
    .insert(produk)
    .values({
      namaProduk: namaProduk.trim(),
      jenisProduk: jenisProduk.trim(),
      hargaProduk: hargaProduk || "0",
      jumlahStok: stok,
      deskripsi: deskripsi?.trim() || null,
      gambarUrl: gambarUtamaUrl,
      berat: berat?.trim() || null,
      statusProduk: "aktif",
      caraBeli: hasilCaraBeli.data,
    })
    .returning({ idProduk: produk.idProduk });

  if (inserted && fotoList.length > 0) {
    await getDb()
      .insert(fotoProduk)
      .values(
        fotoList.map((f, idx) => ({
          productId: inserted.idProduk,
          url: f.url,
          fileId: f.fileId,
          urutan: idx,
          isPrimary:
            f.isPrimary || (idx === 0 && !fotoList.some((x) => x.isPrimary)),
        })),
      );
  }

  revalidatePath("/admin/produk");
  revalidatePath("/toko");
  return { success: true };
}

/** Admin mengubah produk toko dan mengganti daftar fotonya. Hanya admin; gagal jika isian tidak valid. */
export async function updateProduk(formData: FormData) {
  const cek = await requireAdmin();
  if (!cek.ok) {
    return { error: cek.pesan };
  }

  const isian = skemaIsianUbahProduk.safeParse(Object.fromEntries(formData));
  if (!isian.success) return { error: "Isian tidak valid." };
  const { idProduk, namaProduk, jenisProduk, hargaProduk } = isian.data;
  const { deskripsi, berat } = isian.data;
  const { fotoList: fotoListRaw, deletedFileIds: deletedFileIdsRaw } =
    isian.data;

  const id = Number(idProduk);
  if (!(Number.isInteger(id) && id > 0)) {
    return { error: "ID produk tidak valid" };
  }

  if (!namaProduk?.trim()) {
    return { error: "Nama produk tidak boleh kosong" };
  }

  if (!jenisProduk?.trim()) {
    return { error: "Jenis produk tidak boleh kosong" };
  }

  const harga = Number(hargaProduk);
  if (!(Number.isInteger(harga) && harga > 0)) {
    return { error: "Harga harus berupa angka positif" };
  }

  const isianStok = skemaStokProduk.safeParse({
    jumlahStok: formData.get("jumlahStok"),
    jumlahStokLama: formData.get("jumlahStokLama"),
  });
  if (!isianStok.success) {
    const error = isianStok.error.issues[0]?.message ?? "Isian tidak valid.";
    return { error };
  }
  const { jumlahStok: stok, jumlahStokLama } = isianStok.data;

  // Isian tidak dikirim berarti keranjang (bawaan kolom). Nilai lain, termasuk File, ditolak.
  const hasilCaraBeli = skemaCaraBeli.safeParse(
    formData.get("caraBeli") ?? "keranjang",
  );
  if (!hasilCaraBeli.success) {
    return { error: "Cara beli tidak valid" };
  }

  const fotoList = uraiDaftar<FotoData>(fotoListRaw);
  const deletedFileIds = uraiDaftar<string>(deletedFileIdsRaw);

  // 1. Tentukan foto utama
  const primaryFoto = fotoList.find((f) => f.isPrimary) || fotoList[0];
  const gambarUtamaUrl = primaryFoto ? primaryFoto.url : null;

  // 2. Satu UPDATE bersyarat (6.2): stok hanya ditulis jika diubah admin dan stok di database
  //    masih jumlahStokLama (saat form dibuka), supaya perubahan dari pesanan tidak tertimpa.
  const stokDiubah = stok !== jumlahStokLama;
  const [diubah] = await getDb()
    .update(produk)
    .set({
      namaProduk: namaProduk.trim(),
      jenisProduk: jenisProduk.trim(),
      hargaProduk: hargaProduk || "0",
      ...(stokDiubah ? { jumlahStok: stok } : {}),
      deskripsi: deskripsi?.trim() || null,
      gambarUrl: gambarUtamaUrl,
      berat: berat?.trim() || null,
      caraBeli: hasilCaraBeli.data,
    })
    .where(
      and(
        eq(produk.idProduk, id),
        stokDiubah ? eq(produk.jumlahStok, jumlahStokLama) : undefined,
      ),
    )
    .returning({ idProduk: produk.idProduk });
  if (!diubah) {
    return {
      error:
        "Produk sudah dihapus atau stoknya berubah sejak halaman dibuka, misalnya karena ada pesanan. Muat ulang halaman, lalu ubah lagi.",
    };
  }

  // 3. Hapus file di ImageKit yang dihapus admin, setelah perubahan produk pasti tersimpan.
  if (deletedFileIds.length > 0) {
    await deleteImageKitFiles(deletedFileIds);
  }

  // 4. Sinkronisasi tabel fotoProduk
  await getDb().delete(fotoProduk).where(eq(fotoProduk.productId, id));

  if (fotoList.length > 0) {
    await getDb()
      .insert(fotoProduk)
      .values(
        fotoList.map((f, idx) => ({
          productId: id,
          url: f.url,
          fileId: f.fileId,
          urutan: idx,
          isPrimary:
            f.isPrimary || (idx === 0 && !fotoList.some((x) => x.isPrimary)),
        })),
      );
  }

  revalidatePath("/admin/produk");
  revalidatePath("/toko");
  revalidatePath(`/toko/detail/${id}`);
  return { success: true };
}

/** Admin menghapus produk beserta fotonya di ImageKit. Hanya admin; gagal jika ID tidak valid. */
export async function hapusProduk(formData: FormData) {
  const cek = await requireAdmin();
  if (!cek.ok) {
    return { error: cek.pesan };
  }

  const isian = skemaIsianHapusProduk.safeParse(Object.fromEntries(formData));
  if (!isian.success) return { error: "Isian tidak valid." };
  const { idProduk } = isian.data;

  const id = Number(idProduk);
  if (!(Number.isInteger(id) && id > 0)) {
    return { error: "ID produk tidak valid" };
  }

  // 1. Ambil semua fileId dari fotoProduk untuk dihapus di ImageKit
  const photos = await getDb()
    .select({ fileId: fotoProduk.fileId })
    .from(fotoProduk)
    .where(eq(fotoProduk.productId, id));

  const fileIds = photos.map((p) => p.fileId).filter(Boolean);
  if (fileIds.length > 0) {
    await deleteImageKitFiles(fileIds);
  }

  // 2. Hapus produk (foto_produk akan terhapus otomatis via CASCADE di Postgres)
  await getDb().delete(produk).where(eq(produk.idProduk, id));

  revalidatePath("/admin/produk");
  revalidatePath("/toko");
  return { success: true };
}
