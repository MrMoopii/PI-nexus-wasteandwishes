/** Satu file yang sedang dikompres, diunggah, atau gagal diunggah. */
export type ItemAntreanUnggah = {
  tempId: string;
  file: File;
  progress: number;
  status: "compressing" | "uploading" | "error";
  errorPesan?: string;
};

/** Salinan antrean dengan satu item (menurut tempId) diubah sebagian. Untuk setState pemanggil. */
export function ubahItemAntrean(
  antrean: ItemAntreanUnggah[],
  tempId: string,
  perubahan: Partial<ItemAntreanUnggah>,
): ItemAntreanUnggah[] {
  return antrean.map((q) => (q.tempId === tempId ? { ...q, ...perubahan } : q));
}

type AntreanUnggahProps = {
  items: ItemAntreanUnggah[];
  onBatal: (tempId: string) => void;
  /** Kelas grid daftar, misalnya "grid grid-cols-1 sm:grid-cols-2 gap-3". */
  gridClassName: string;
};

/**
 * Daftar "Proses Upload": status kompres, progres unggah, atau pesan gagal per file.
 * Tidak tampil jika antrean kosong. Tombol ✕ hanya menghapus item dari daftar.
 */
export function AntreanUnggah({
  items,
  onBatal,
  gridClassName,
}: AntreanUnggahProps) {
  if (items.length === 0) return null;

  return (
    <div className="space-y-2">
      <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
        Proses Upload
      </h4>
      <div className={gridClassName}>
        {items.map((item) => (
          <div
            key={item.tempId}
            className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-lg shadow-xs"
          >
            <div className="w-12 h-12 bg-slate-100 rounded-md flex items-center justify-center text-slate-400 text-xs shrink-0 overflow-hidden">
              {item.file.name.slice(-4)}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-700 truncate">
                {item.file.name}
              </p>

              {item.status === "compressing" && (
                <p className="text-[11px] text-amber-600">
                  Mengompresi gambar...
                </p>
              )}

              {item.status === "uploading" && (
                <div className="space-y-1 mt-1">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Mengunggah...</span>
                    <span>{item.progress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-600 h-full transition-all duration-200"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
              )}

              {item.status === "error" && (
                <p className="text-[11px] text-red-600 mt-1 truncate">
                  {item.errorPesan || "Gagal mengunggah"}
                </p>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onBatal(item.tempId)}
                title="Batal"
                className="p-1 text-slate-400 hover:text-slate-600 text-sm"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
