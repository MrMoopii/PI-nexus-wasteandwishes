"use client";

type StatusSelectProps = {
  /** Error message dari server, jika ada. */
  error?: string;
  /** Default value untuk select. */
  defaultValue: string;
  /** Kelas CSS tambahan untuk elemen select (misalnya membatasi lebar). */
  className?: string;
};

/**
 * Select status event untuk form admin.
 * Status di database hanya diubah admin lewat form (draft atau aktif).
 */
export function StatusSelect({ error, defaultValue, className }: StatusSelectProps) {
  return (
    <div className="flex items-center gap-4">
      <label className="text-sm font-medium text-gray-700">Status Event:</label>
      <select
        name="statusEvent"
        defaultValue={defaultValue}
        className={`rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700 ${className ?? ""}`}
      >
        <option value="draft">Simpan sebagai Draft</option>
        <option value="aktif">Langsung Tayangkan (Aktif)</option>
        <option value="lalu">Arsip / Berakhir</option>
      </select>
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}