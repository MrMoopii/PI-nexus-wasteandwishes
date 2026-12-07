// Tipe foto produk yang dipakai ImageKitUpload, ProdukForm, dan halaman admin produk.
// Diekspor ulang dari ImageKitUpload.tsx, jadi impor lama tetap berlaku.

/** Satu foto produk yang sudah tersimpan di ImageKit. */
export type FotoItem = {
  idFoto?: number;
  url: string;
  fileId: string;
  isPrimary: boolean;
  urutan: number;
};

/** Fungsi yang dipanggil form produk lewat ref ImageKitUpload saat menyimpan. */
export type ImageKitUploadHandle = {
  /** File-file yang masih di-staging (belum diupload). */
  getPendingFiles: () => { file: File; tempId: string }[];
  /**
   * Upload semua pending file ke ImageKit. Dipanggil oleh form parent
   * saat tombol submit, setelah validasi lolos. Mengembalikan daftar
   * hasil upload (url + fileId) dan daftar error per file.
   */
  flushPending: () => Promise<{
    results: { url: string; fileId: string; tempId: string }[];
    errors: { tempId: string; pesan: string }[];
  }>;
  /** Set upload progress untuk satu tempId (dipakai form untuk render UI). */
  setProgress: (
    tempId: string,
    percent: number,
    status: "compressing" | "uploading" | "error",
    pesan?: string,
  ) => void;
  /** Bersihkan pending setelah flush sukses (hapus object URL). */
  clearPending: () => void;
};
