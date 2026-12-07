type DialogBatalEventProps = {
  onTetap: () => void;
  onBuang: () => void;
};

/** Konfirmasi saat admin menekan Batal padahal form event sudah diubah. */
export function DialogBatalEvent({ onTetap, onBuang }: DialogBatalEventProps) {
  return (
    <div className="fixed inset-0 z-50 bg-background/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-md w-full border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200 bg-white">
          <h3 className="text-lg font-bold text-slate-800">
            Batalkan Perubahan?
          </h3>
        </div>
        <div className="px-6 py-4">
          <p className="text-slate-600">
            Perubahan yang Anda buat belum disimpan. Jika keluar sekarang, semua
            perubahan akan hilang.
          </p>
        </div>
        <div className="px-6 py-4 border-t border-slate-200 flex gap-3">
          <button
            type="button"
            onClick={onTetap}
            className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
          >
            Tetap Di Sini
          </button>
          <button
            type="button"
            onClick={onBuang}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
          >
            Biarkan Hilang
          </button>
        </div>
      </div>
    </div>
  );
}
