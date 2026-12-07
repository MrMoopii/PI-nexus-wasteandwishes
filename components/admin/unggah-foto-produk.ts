import type { Dispatch, SetStateAction } from "react";
import { unggahFileGambar } from "@/lib/unggah-imagekit";
import {
  ubahItemAntrean,
  type ItemAntreanUnggah,
} from "@/components/ui/antrean-unggah";
import type { ImageKitUploadHandle } from "./tipe-foto-produk";

type HasilFlush = Awaited<ReturnType<ImageKitUploadHandle["flushPending"]>>;

/**
 * Unggah semua foto produk yang menunggu ke folder /produk/ ImageKit, satu per satu,
 * sambil memperbarui antrean "Proses Upload". Dipakai `flushPending()` di ImageKitUpload.
 * File yang gagal tidak menghentikan file berikutnya; kegagalannya masuk `errors`.
 */
export async function unggahSemuaFotoProduk(
  daftar: { tempId: string; file: File }[],
  setAntrean: Dispatch<SetStateAction<ItemAntreanUnggah[]>>,
): Promise<HasilFlush> {
  const results: HasilFlush["results"] = [];
  const errors: HasilFlush["errors"] = [];

  for (const p of daftar) {
    // 1. Tampilkan file di antrean sebagai "sedang dikompres".
    setAntrean((prev) => [
      ...prev,
      { tempId: p.tempId, file: p.file, progress: 0, status: "compressing" },
    ]);

    // 2. Unggah sambil memperbarui progres file ini.
    const hasil = await unggahFileGambar(p.file, "/produk/", (persen) =>
      setAntrean((prev) =>
        ubahItemAntrean(prev, p.tempId, {
          status: "uploading",
          progress: persen,
        }),
      ),
    );

    // 3. Catat hasilnya; file gagal tetap di antrean dengan pesan error.
    if (hasil.ok) {
      results.push({ url: hasil.url, fileId: hasil.fileId, tempId: p.tempId });
    } else {
      setAntrean((prev) =>
        ubahItemAntrean(prev, p.tempId, {
          status: "error",
          errorPesan: hasil.pesan,
        }),
      );
      errors.push({ tempId: p.tempId, pesan: hasil.pesan });
    }
  }

  return { results, errors };
}
