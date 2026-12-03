"use server";

import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { detailKeranjang, keranjang, produk } from "@/lib/db/schema";
import { stokTersediaProduk } from "@/lib/pembayaran-toko/stok";
import { requireLogin } from "@/lib/require-login";
import { kendalaProdukKeranjang } from "@/features/toko/aturan";
import type {
  HasilAksiKeranjang,
  HasilGagalKeranjang,
  HasilKeranjang,
  KendalaProduk,
} from "@/features/toko/types";
import {
  skemaHapus,
  skemaItem,
  type InputItem,
} from "@/features/toko/validasi/keranjang";

/** Respons saat jumlah di keranjang melebihi stok tersedia. */
const MELEBIHI_STOK: HasilGagalKeranjang = {
  ok: false,
  error: "Jumlah melebihi stok yang tersedia.",
  status: 409,
};

/** Memetakan kendala produk ke respons keranjang yang sudah dipakai pelanggan. */
function hasilKendala(
  kendala: KendalaProduk | null,
): HasilGagalKeranjang | null {
  if (kendala === "nonaktif") return { ok: false, error: "Produk tidak ditemukan.", status: 404 };
  if (kendala === "permintaan") {
    return { ok: false, error: "Produk ini diajukan lewat permintaan, bukan keranjang.", status: 400 };
  }
  if (kendala === "stok_kurang") return MELEBIHI_STOK;
  return null;
}

async function cariKeranjang(idUser: number): Promise<number | null> {
  const [hasil] = await getDb()
    .select({ idKeranjang: keranjang.idKeranjang })
    .from(keranjang)
    .where(eq(keranjang.userId, idUser))
    .limit(1);

  return hasil?.idKeranjang ?? null;
}

async function buatAtauAmbilKeranjang(idUser: number): Promise<number> {
  const idLama = await cariKeranjang(idUser);
  if (idLama !== null) return idLama;

  await getDb()
    .insert(keranjang)
    .values({ userId: idUser })
    .onConflictDoNothing({ target: keranjang.userId });

  const idBaru = await cariKeranjang(idUser);
  if (idBaru === null) {
    throw new Error("Keranjang pengguna tidak dapat dibuat.");
  }

  return idBaru;
}

/** Isi keranjang akun login dengan stok tersedia (3.16). Belum login atau sesi idle: 401. */
export async function ambilKeranjang(): Promise<HasilKeranjang> {
  // 1. Cek login; idUser dari sesi (CONTRIBUTING 7.2).
  const cek = await requireLogin();
  if (!cek.ok) {
    return { ok: false, error: cek.pesan, status: cek.status };
  }

  // 2. Akun yang belum punya keranjang berarti keranjangnya kosong.
  const idKeranjang = await cariKeranjang(cek.idUser);
  if (idKeranjang === null) return { ok: true, items: [] };

  // 3. Isi keranjang dengan stok tersedia; harga numeric diubah ke number (9.2).
  const items = await getDb()
    .select({
      id: produk.idProduk,
      nama: produk.namaProduk,
      harga: produk.hargaProduk,
      jenis: produk.jenisProduk,
      gambarUrl: produk.gambarUrl,
      jumlah: detailKeranjang.jumlahProduk,
      stok: stokTersediaProduk(),
      berat: produk.berat,
    })
    .from(detailKeranjang)
    .innerJoin(produk, eq(detailKeranjang.produkId, produk.idProduk))
    .where(eq(detailKeranjang.keranjangId, idKeranjang));

  return {
    ok: true,
    items: items.map((item) => ({ ...item, harga: Number(item.harga) })),
  };
}

/** Menambah produk ke keranjang akun login; jumlah totalnya dicek dengan stok tersedia. */
export async function tambahKeKeranjang(
  input: InputItem,
): Promise<HasilAksiKeranjang> {
  // 1. Cek login, lalu validasi argumen (CONTRIBUTING 7.2, 9.8).
  const cek = await requireLogin();
  if (!cek.ok) {
    return { ok: false, error: cek.pesan, status: cek.status };
  }

  const isian = skemaItem.safeParse(input);
  if (!isian.success) {
    const error = isian.error.issues[0]?.message ?? "Isian tidak valid.";
    return { ok: false, error, status: 400 };
  }
  const { produkId, jumlah } = isian.data;

  // 2. Produk dengan stok tersedia (3.16), lalu kendalanya untuk jumlah yang ditambahkan.
  const [produkDipilih] = await getDb()
    .select({
      id: produk.idProduk,
      nama: produk.namaProduk,
      harga: produk.hargaProduk,
      jenis: produk.jenisProduk,
      gambarUrl: produk.gambarUrl,
      stok: stokTersediaProduk(),
      berat: produk.berat,
      status: produk.statusProduk,
      caraBeli: produk.caraBeli,
    })
    .from(produk)
    .where(eq(produk.idProduk, produkId))
    .limit(1);

  if (!produkDipilih) {
    return { ok: false, error: "Produk tidak ditemukan.", status: 404 };
  }
  const gagal = hasilKendala(
    kendalaProdukKeranjang({
      statusProduk: produkDipilih.status,
      caraBeli: produkDipilih.caraBeli,
      jumlah,
      stok: produkDipilih.stok,
    }),
  );
  if (gagal) return gagal;

  // 3. Satu perintah (CONTRIBUTING 6.2): jumlah baru dihitung dari jumlah di database, dan
  //    baris yang sudah ada hanya diubah jika totalnya tidak melebihi stok tersedia, jadi
  //    dua tab yang menambah bersamaan tidak saling menimpa. Baris kosong: stok tidak cukup.
  const idKeranjang = await buatAtauAmbilKeranjang(cek.idUser);
  const jumlahTotal = sql`${detailKeranjang.jumlahProduk} + excluded.jumlah_produk`;
  const [tersimpan] = await getDb()
    .insert(detailKeranjang)
    .values({ keranjangId: idKeranjang, produkId, jumlahProduk: jumlah })
    .onConflictDoUpdate({
      target: [detailKeranjang.keranjangId, detailKeranjang.produkId],
      set: { jumlahProduk: jumlahTotal },
      setWhere: sql`${jumlahTotal} <= ${produkDipilih.stok}`,
    })
    .returning({ jumlah: detailKeranjang.jumlahProduk });
  if (!tersimpan) return MELEBIHI_STOK;

  // 4. Segarkan halaman keranjang dan kirim jumlah total yang tersimpan.
  revalidatePath("/toko/keranjang");
  return {
    ok: true,
    item: {
      id: produkDipilih.id,
      nama: produkDipilih.nama,
      harga: Number(produkDipilih.harga),
      jenis: produkDipilih.jenis,
      gambarUrl: produkDipilih.gambarUrl,
      jumlah: tersimpan.jumlah,
      stok: produkDipilih.stok,
      berat: produkDipilih.berat,
    },
  };
}

/** Mengganti jumlah satu produk di keranjang akun login, dicek dengan stok tersedia. */
export async function ubahJumlahKeranjang(
  idProduk: number,
  jumlahBaru: number,
): Promise<HasilAksiKeranjang> {
  // 1. Cek login, lalu validasi argumen (CONTRIBUTING 7.2, 9.8).
  const cek = await requireLogin();
  if (!cek.ok) {
    return { ok: false, error: cek.pesan, status: cek.status };
  }

  const isian = skemaItem.safeParse({ produkId: idProduk, jumlah: jumlahBaru });
  if (!isian.success) {
    const error = isian.error.issues[0]?.message ?? "Isian tidak valid.";
    return { ok: false, error, status: 400 };
  }
  const { produkId, jumlah } = isian.data;

  // 2. Akun tanpa keranjang berarti produknya tidak ada di keranjang.
  const idKeranjang = await cariKeranjang(cek.idUser);
  if (idKeranjang === null) {
    return { ok: false, error: "Produk tidak ada di keranjang.", status: 404 };
  }

  // 3. Produk dengan stok tersedia (3.16), lalu kendalanya untuk jumlah baru.
  const [produkDipilih] = await getDb()
    .select({
      id: produk.idProduk,
      stok: stokTersediaProduk(),
      status: produk.statusProduk,
      caraBeli: produk.caraBeli,
    })
    .from(produk)
    .where(eq(produk.idProduk, produkId))
    .limit(1);

  if (!produkDipilih) {
    return { ok: false, error: "Produk tidak ditemukan.", status: 404 };
  }
  const kendala = kendalaProdukKeranjang({
    statusProduk: produkDipilih.status,
    caraBeli: produkDipilih.caraBeli,
    jumlah,
    stok: produkDipilih.stok,
  });
  const gagal = hasilKendala(kendala);
  if (gagal) return gagal;

  // 4. Ganti jumlah. Baris kosong berarti produk tidak ada di keranjang akun ini.
  const hasil = await getDb()
    .update(detailKeranjang)
    .set({ jumlahProduk: jumlah })
    .where(
      and(
        eq(detailKeranjang.keranjangId, idKeranjang),
        eq(detailKeranjang.produkId, produkId),
      ),
    )
    .returning({ produkId: detailKeranjang.produkId });

  if (hasil.length === 0) {
    return { ok: false, error: "Produk tidak ada di keranjang.", status: 404 };
  }

  revalidatePath("/toko/keranjang");
  return { ok: true };
}

/** Menghapus satu produk dari keranjang akun login. Produk yang tidak ada dianggap berhasil. */
export async function hapusDariKeranjang(
  idProduk: number,
): Promise<HasilAksiKeranjang> {
  // 1. Cek login, lalu validasi argumen (CONTRIBUTING 7.2, 9.8).
  const cek = await requireLogin();
  if (!cek.ok) {
    return { ok: false, error: cek.pesan, status: cek.status };
  }

  const isian = skemaHapus.safeParse({ produkId: idProduk });
  if (!isian.success) {
    const error = isian.error.issues[0]?.message ?? "Isian tidak valid.";
    return { ok: false, error, status: 400 };
  }
  const { produkId } = isian.data;

  // 2. Akun tanpa keranjang tidak punya apa pun untuk dihapus.
  const idKeranjang = await cariKeranjang(cek.idUser);
  if (idKeranjang === null) {
    return { ok: true };
  }

  // 3. Hapus produk dari keranjang akun ini, lalu segarkan halaman keranjang.
  await getDb()
    .delete(detailKeranjang)
    .where(
      and(
        eq(detailKeranjang.keranjangId, idKeranjang),
        eq(detailKeranjang.produkId, produkId),
      ),
    );

  revalidatePath("/toko/keranjang");
  return { ok: true };
}
