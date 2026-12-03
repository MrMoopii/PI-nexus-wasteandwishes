"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { editLaporan } from "@/features/kunjungan/actions/edit-laporan";
import type { LaporanTracker } from "@/features/kunjungan/types";

type HasilEdit = { ok: true; pesan: string } | { ok: false; pesan: string };

/** Editor laporan milik pelanggan; hanya muncul selama admin belum menanggapi. */
export function EditLaporan({ laporan }: { laporan: LaporanTracker }) {
  const [mengedit, setMengedit] = useState(false);
  const [pesan, setPesan] = useState(laporan.pesan);
  const [adaPengganti, setAdaPengganti] = useState(laporan.tanggalPengganti !== null);
  const [tanggal, setTanggal] = useState(laporan.tanggalPengganti ?? "");
  const [hasil, aksi, sedang] = useActionState<HasilEdit | null, FormData>(async (_sebelumnya, formData) => {
    const baru = await editLaporan(null, formData);
    if (baru.ok) setMengedit(false);
    return baru;
  }, null);

  if (laporan.status !== "menunggu" || laporan.tanggapanAdmin) return null;
  if (!mengedit) {
    return <Button type="button" varian="garis" onClick={() => setMengedit(true)}>Edit laporan</Button>;
  }
  return (
    <form action={aksi} className="space-y-3 rounded-lg border border-slate-200 p-3">
      <input type="hidden" name="idLaporan" value={laporan.idLaporan} />
      <input type="hidden" name="jenis" value={laporan.jenis} />
      <input type="hidden" name="kunjunganId" value={laporan.kunjunganId} />
      <input type="hidden" name="pesanLama" value={laporan.pesan} />
      <input type="hidden" name="tanggalPenggantiLama" value={laporan.tanggalPengganti ?? ""} />
      {laporan.jenis === "kendala" && <input type="hidden" name="tanggalPengganti" value="" />}
      <input type="hidden" name="pengganti" value={adaPengganti ? "ya" : "tidak"} />
      {laporan.jenis === "lewati" && <input type="hidden" name="tanggalPengganti" value={adaPengganti ? tanggal : ""} />}
      <Field label={laporan.jenis === "kendala" ? "Pesan" : "Alasan"}>
        <textarea name="pesan" value={pesan} onChange={(event) => setPesan(event.target.value)} rows={3} maxLength={1000} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </Field>
      {laporan.jenis === "lewati" && (
        <>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={adaPengganti} onChange={(event) => setAdaPengganti(event.target.checked)} /> Meminta tanggal pengganti</label>
          {adaPengganti && <Field label="Tanggal pengganti"><input type="date" value={tanggal} onChange={(event) => setTanggal(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" /></Field>}
        </>
      )}
      <div className="flex gap-2"><Button type="submit" disabled={sedang}>{sedang ? "Menyimpan…" : "Simpan perubahan"}</Button><Button type="button" varian="garis" onClick={() => setMengedit(false)}>Batal</Button></div>
      {hasil && <p role={hasil.ok ? "status" : "alert"} className="text-sm text-slate-600">{hasil.pesan}</p>}
    </form>
  );
}
