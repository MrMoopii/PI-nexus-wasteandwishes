"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { hapusLaporan } from "@/features/kunjungan/actions/hapus-laporan";

/** Tombol hapus laporan menunggu; refresh setelah berhasil memulihkan daftar kunjungan. */
export function HapusLaporan({ idLaporan }: { idLaporan: number }) {
  const router = useRouter();
  const [hasil, aksi, sedang] = useActionState(async (_state: string | null, formData: FormData) => {
    const result = await hapusLaporan(formData);
    if (result.ok) router.refresh();
    return result.pesan;
  }, null);
  return (
    <form action={aksi} className="space-y-2">
      <input type="hidden" name="idLaporan" value={idLaporan} />
      <Button type="submit" varian="garis" disabled={sedang}>
        {sedang ? "Menghapus…" : "Hapus laporan"}
      </Button>
      {hasil && <p role="status" className="text-xs text-slate-600">{hasil}</p>}
    </form>
  );
}
