"use client";

type ProdukFormKepalaProps = {
  /** True jika sedang mengubah produk, false untuk produk baru. */
  modeUbah: boolean;
  /** Menonaktifkan tombol tutup saat form sedang menyimpan. */
  disabled: boolean;
  onClose: () => void;
};

/**
 * Kepala modal form produk: judul dan tombol tutup ikon.
 * Tombol tutup hanya berisi ikon, jadi diberi aria-label dan title.
 */
export function ProdukFormKepala({
  modeUbah,
  disabled,
  onClose,
}: ProdukFormKepalaProps) {
  return (
    <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-background px-6 py-4">
      <h2 className="text-lg font-bold text-slate-800">
        {modeUbah ? "Edit Produk" : "Tambah Produk Baru"}
      </h2>
      <button
        type="button"
        onClick={onClose}
        disabled={disabled}
        aria-label="Tutup form produk"
        title="Tutup"
        className="text-2xl leading-none text-slate-500 hover:text-slate-700 disabled:opacity-50"
      >
        ×
      </button>
    </div>
  );
}
