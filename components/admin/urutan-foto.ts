// Operasi urutan dan foto utama untuk daftar foto produk di ImageKitUpload.
// Fungsi murni: menerima daftar lama dan mengembalikan daftar baru, tanpa state.

type FotoBerurut = { urutan: number; isPrimary: boolean };

/**
 * Isi ulang `urutan` sesuai posisi dan pastikan foto pertama menjadi foto utama.
 * Dipakai setiap kali daftar foto tersimpan berubah, sebelum dikirim ke form.
 */
export function normalisasiFoto<T extends FotoBerurut>(daftar: T[]): T[] {
  const hasil = daftar.map((p, idx) => ({
    ...p,
    urutan: idx,
    isPrimary: idx === 0 || p.isPrimary,
  }));
  if (!hasil.some((p) => p.isPrimary) && hasil.length > 0) {
    hasil[0].isPrimary = true;
  }
  return hasil;
}

/** Jadikan foto di `indeks` foto utama dan pindahkan ke posisi pertama. */
export function jadikanFotoUtama<T extends FotoBerurut>(
  daftar: T[],
  indeks: number,
): T[] {
  const ditandai = daftar.map((p, idx) => ({
    ...p,
    isPrimary: idx === indeks,
  }));
  const sisa = ditandai.filter((_, idx) => idx !== indeks);
  return [ditandai[indeks], ...sisa].map((p, idx) => ({ ...p, urutan: idx }));
}

/**
 * Geser foto di `indeks` satu langkah ke kiri atau kanan. Foto pertama menjadi foto utama.
 * Mengembalikan null jika foto sudah di ujung, supaya pemanggil tidak mengubah apa pun.
 */
export function geserFoto<T extends FotoBerurut>(
  daftar: T[],
  indeks: number,
  arah: "left" | "right",
): T[] | null {
  const indeksBaru = arah === "left" ? indeks - 1 : indeks + 1;
  if (indeksBaru < 0 || indeksBaru >= daftar.length) return null;

  const salinan = [...daftar];
  const [dipindah] = salinan.splice(indeks, 1);
  salinan.splice(indeksBaru, 0, dipindah);
  return salinan.map((p, idx) => ({ ...p, urutan: idx, isPrimary: idx === 0 }));
}
