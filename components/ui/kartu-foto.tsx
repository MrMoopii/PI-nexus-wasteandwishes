type KartuFotoProps = {
  src: string;
  alt: string;
  /** Foto utama diberi bingkai biru dan label "Foto Utama", tanpa tombol "Jadikan Utama". */
  utama: boolean;
  bisaKiri: boolean;
  bisaKanan: boolean;
  disabled?: boolean;
  onKiri: () => void;
  onKanan: () => void;
  onJadikanUtama: () => void;
  onHapus: () => void;
};

/**
 * Kartu satu foto di daftar foto yang bisa diurutkan: tombol geser kiri/kanan,
 * "Jadikan Utama", dan hapus. Semua tombol nonaktif saat `disabled`.
 */
export function KartuFoto({
  src,
  alt,
  utama,
  bisaKiri,
  bisaKanan,
  disabled = false,
  onKiri,
  onKanan,
  onJadikanUtama,
  onHapus,
}: KartuFotoProps) {
  return (
    <div
      className={`relative group bg-white border-2 rounded-xl overflow-hidden shadow-xs transition-all ${
        utama
          ? "border-blue-500 ring-2 ring-blue-200"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      {utama && (
        <div className="absolute top-2 left-2 z-10 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-xs">
          Foto Utama
        </div>
      )}

      <div className="relative aspect-square bg-slate-100">
        {/* src bisa berupa blob: URL preview lokal, yang tidak didukung next/image. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="w-full h-full object-cover" />
      </div>

      <div className="p-2 bg-white flex items-center justify-between border-t border-slate-100 gap-1 text-xs">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onKiri}
            disabled={!bisaKiri || disabled}
            title="Geser ke kiri"
            className="p-1 rounded hover:bg-slate-100 disabled:opacity-30 text-slate-600"
          >
            ←
          </button>
          <button
            type="button"
            onClick={onKanan}
            disabled={!bisaKanan || disabled}
            title="Geser ke kanan"
            className="p-1 rounded hover:bg-slate-100 disabled:opacity-30 text-slate-600"
          >
            →
          </button>
        </div>

        {!utama && (
          <button
            type="button"
            onClick={onJadikanUtama}
            disabled={disabled}
            className="text-[10px] text-blue-600 hover:underline px-1"
          >
            Jadikan Utama
          </button>
        )}

        <button
          type="button"
          onClick={onHapus}
          disabled={disabled}
          title="Hapus foto"
          className="p-1 text-red-500 hover:bg-red-50 rounded"
        >
          🗑
        </button>
      </div>
    </div>
  );
}
