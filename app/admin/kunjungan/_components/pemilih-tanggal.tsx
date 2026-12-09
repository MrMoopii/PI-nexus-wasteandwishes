import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Pemilih tanggal daftar pencatatan. Form GET biasa tanpa JavaScript, supaya
 * tanggal yang dipilih menjadi ?tanggal= di URL dan bisa dibagikan/di-bookmark.
 * Ini Server Component, jadi label memakai htmlFor eksplisit, bukan Field
 * (Field memakai useId yang hanya aman di Client Component).
 */
export function PemilihTanggal({ tanggal }: { tanggal: string }) {
  return (
    <form
      method="get"
      action="/admin/kunjungan"
      className="flex flex-wrap items-end gap-3 rounded-xl border border-gray-200 bg-white p-4"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="tanggal" className="text-sm font-medium text-waste">
          Tanggal kunjungan
        </label>
        <Input
          id="tanggal"
          type="date"
          name="tanggal"
          defaultValue={tanggal}
        />
      </div>
      <Button type="submit">Tampilkan</Button>
    </form>
  );
}
