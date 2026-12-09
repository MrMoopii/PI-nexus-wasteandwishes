"use client";

type KontrolFotoProps = {
  /** Foto sedang berstatus utama (tombol "Jadikan Utama" disembunyikan). */
  isUtama: boolean;
  /** Menonaktifkan seluruh kontrol (mis. form sedang menyimpan). */
  disabled: boolean;
  /** Belum di posisi pertama; tombol ke-kiri dinonaktifkan. */
  bolehKiri: boolean;
  /** Belum di posisi terakhir; tombol ke-kanan dinonaktifkan. */
  bolehKanan: boolean;
  /** Nama foto untuk teks aria-label, mis. "foto 2" atau "poster event". */
  namaFoto: string;
  onKiri: () => void;
  onKanan: () => void;
  onJadikanUtama: () => void;
  onHapus: () => void;
};

/**
 * Baris kontrol bawah kartu foto (geser kiri/kanan, jadikan utama, hapus) yang
 * dipakai grid foto staging maupun foto tersimpan. Semua tombol yang isinya
 * hanya ikon diberi aria-label dan title (CONTRIBUTING 4.8), jadi bisa
 * dibaca pembaca layar.
 */
export function KontrolFoto({
  isUtama,
  disabled,
  bolehKiri,
  bolehKanan,
  namaFoto,
  onKiri,
  onKanan,
  onJadikanUtama,
  onHapus,
}: KontrolFotoProps) {
  return (
    <div className="p-2 bg-white flex items-center justify-between border-t border-slate-100 gap-1 text-xs">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onKiri}
          disabled={!bolehKiri || disabled}
          aria-label={`Geser ${namaFoto} ke kiri`}
          title="Geser ke kiri"
          className="p-1 rounded text-slate-700 hover:bg-slate-100 disabled:bg-gray-100 disabled:text-gray-500 disabled:opacity-100"
        >
          ←
        </button>
        <button
          type="button"
          onClick={onKanan}
          disabled={!bolehKanan || disabled}
          aria-label={`Geser ${namaFoto} ke kanan`}
          title="Geser ke kanan"
          className="p-1 rounded text-slate-700 hover:bg-slate-100 disabled:bg-gray-100 disabled:text-gray-500 disabled:opacity-100"
        >
          →
        </button>
      </div>

      {!isUtama && (
        <button
          type="button"
          onClick={onJadikanUtama}
          disabled={disabled}
          className="text-[10px] text-action hover:underline px-1 disabled:text-gray-500"
        >
          Jadikan Utama
        </button>
      )}

      <button
        type="button"
        onClick={onHapus}
        disabled={disabled}
        aria-label={`Hapus ${namaFoto}`}
        title="Hapus foto"
        className="p-1 text-red-600 hover:bg-red-50 rounded disabled:text-gray-500"
      >
        🗑
      </button>
    </div>
  );
}
