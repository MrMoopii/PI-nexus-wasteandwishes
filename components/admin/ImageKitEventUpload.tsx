"use client";

import {
  useState,
  useRef,
  useEffect,
  useImperativeHandle,
  forwardRef,
} from "react";
import { cekFileGambar, unggahFileGambar } from "@/lib/unggah-imagekit";
import { ZonaUnggah } from "@/components/ui/zona-unggah";
import {
  AntreanUnggah,
  ubahItemAntrean,
  type ItemAntreanUnggah,
} from "@/components/ui/antrean-unggah";

// Komponen khusus untuk mengunggah satu poster event ke ImageKit.
// Mengikuti pola deferred upload: file dipilih → masuk staging (preview
// lokal, belum diupload). Form parent memanggil flushPending saat submit
// agar foto baru terupload setelah semua field terisi.

type PosterItem = {
  url: string;
  fileId: string;
};

export type ImageKitEventUploadHandle = {
  /** Apakah ada file poster yang masih di-staging (belum diupload). */
  hasPending: () => boolean;
  /**
   * Upload poster staging ke ImageKit. Dipanggil form parent saat submit,
   * setelah validasi field lolos. Mengembalikan hasil (url + fileId) atau
   * null jika tidak ada pending / gagal.
   */
  flushPending: () => Promise<{ url: string; fileId: string } | null>;
  /** Hapus poster staging dan revoke preview (dipanggil saat batal). */
  clearPending: () => void;
};

type PendingPoster = {
  tempId: string;
  file: File;
  previewUrl: string;
};

type ImageKitEventUploadProps = {
  existingPoster: PosterItem | null;
  onChange: (poster: PosterItem | null, deletedFileId: string | null) => void;
  disabled?: boolean;
};

const JUDUL_BAGIAN =
  "text-xs font-semibold text-slate-600 uppercase tracking-wider";
const TOMBOL_HAPUS = "text-xs text-red-500 hover:underline disabled:opacity-50";

/**
 * Pengelola satu poster event di form admin: poster tersimpan dan poster baru yang
 * menunggu unggah. Poster baru baru diunggah saat form memanggil `flushPending()`
 * lewat ref; poster lama dilaporkan lewat `onChange` supaya dihapus dari ImageKit.
 */
const ImageKitEventUpload = forwardRef<
  ImageKitEventUploadHandle,
  ImageKitEventUploadProps
>(function ImageKitEventUpload(
  { existingPoster, onChange, disabled = false },
  ref,
) {
  const [poster, setPoster] = useState<PosterItem | null>(existingPoster);
  const [pending, setPending] = useState<PendingPoster | null>(null);
  const [uploadQueue, setUploadQueue] = useState<ItemAntreanUnggah[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);
  const pendingRef = useRef<PendingPoster | null>(null);
  pendingRef.current = pending;

  // Bersihkan preview object URL saat unmount
  useEffect(() => {
    return () => {
      if (pendingRef.current)
        URL.revokeObjectURL(pendingRef.current.previewUrl);
    };
  }, []);

  // EKSPOSE VIA REF — dipanggil form parent
  useImperativeHandle(
    ref,
    () => ({
      hasPending: () => pendingRef.current !== null,

      flushPending: async () => {
        const p = pendingRef.current;
        if (!p) return null;

        // 1. Tampilkan poster di antrean, lalu unggah sambil memperbarui progres.
        setUploadQueue((prev) => [
          ...prev,
          {
            tempId: p.tempId,
            file: p.file,
            progress: 0,
            status: "compressing",
          },
        ]);

        const hasil = await unggahFileGambar(p.file, "/event/", (persen) =>
          setUploadQueue((prev) =>
            ubahItemAntrean(prev, p.tempId, {
              status: "uploading",
              progress: persen,
            }),
          ),
        );

        if (!hasil.ok) {
          setUploadQueue((prev) =>
            ubahItemAntrean(prev, p.tempId, {
              status: "error",
              errorPesan: hasil.pesan,
            }),
          );
          return null;
        }

        // 2. Berhasil: keluarkan dari antrean dan buang preview lokal.
        setUploadQueue((prev) => prev.filter((q) => q.tempId !== p.tempId));

        // 3. Ganti poster lama (fileId lama ikut dihapus dari ImageKit)
        const newPoster: PosterItem = { url: hasil.url, fileId: hasil.fileId };
        const deletedFileId =
          poster && poster.fileId !== newPoster.fileId ? poster.fileId : null;

        URL.revokeObjectURL(p.previewUrl);
        setPending(null);
        setPoster(newPoster);
        onChange(newPoster, deletedFileId);

        return { url: newPoster.url, fileId: newPoster.fileId };
      },

      clearPending: () => {
        if (pendingRef.current) {
          URL.revokeObjectURL(pendingRef.current.previewUrl);
          setPending(null);
          setUploadQueue([]);
        }
      },
    }),
    [poster, onChange],
  );

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setValidationError(null);

    // Hanya ambil file pertama; poster event bersifat tunggal
    const file = files[0];
    const pesan = cekFileGambar(file);
    if (pesan) {
      setValidationError(pesan);
      return;
    }

    // Staging: buat preview, belum upload ke ImageKit
    const tempId = `upload-${crypto.randomUUID()}`;
    const previewUrl = URL.createObjectURL(file);
    setPending({ tempId, file, previewUrl });
  };

  const handleRemovePending = () => {
    setPending((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
  };

  const handleDeletePoster = () => {
    const deletedFileId = poster?.fileId || null;
    setPoster(null);
    onChange(null, deletedFileId);
  };

  const handleCancelUpload = (tempId: string) => {
    setUploadQueue((prev) => prev.filter((q) => q.tempId !== tempId));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-slate-700">
          Poster Event
        </label>
        <span className="text-xs text-slate-500">
          {poster ? "1 poster tersimpan" : "Belum ada poster"}
          {pending && (
            <span className="text-amber-600">
              {" "}
              ({pending.file.name} menunggu)
            </span>
          )}
        </span>
      </div>

      <ZonaUnggah
        teksUtama="Seret dan lepaskan poster ke sini, atau"
        teksKeterangan="Mendukung JPG, JPEG, PNG, WEBP hingga 20 MB. Poster akan diunggah ke server setelah event disimpan."
        onFiles={handleFiles}
        disabled={disabled}
        pesanError={validationError}
        onTutupError={() => setValidationError(null)}
      />

      {/* Poster Staging (belum diupload) */}
      {pending && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className={JUDUL_BAGIAN}>Menunggu Unggah</h4>
            <button
              type="button"
              onClick={handleRemovePending}
              disabled={disabled}
              className={TOMBOL_HAPUS}
            >
              Hapus
            </button>
          </div>

          <div className="relative bg-white border-2 border-amber-400 ring-2 ring-amber-100 rounded-xl overflow-hidden">
            <div className="aspect-video bg-slate-100">
              {/* Preview blob: URL lokal, tidak didukung next/image. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={pending.previewUrl}
                alt="Poster event (staging)"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="px-3 py-2 text-xs text-slate-500 bg-amber-50 border-t border-amber-100">
              {pending.file.name} — akan diunggah saat event disimpan
            </div>
          </div>
        </div>
      )}

      <AntreanUnggah
        items={uploadQueue}
        onBatal={handleCancelUpload}
        gridClassName="grid grid-cols-1 gap-3"
      />

      {/* Poster Tersimpan (sudah di ImageKit) */}
      {poster && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className={JUDUL_BAGIAN}>Poster Saat Ini</h4>
            <button
              type="button"
              onClick={handleDeletePoster}
              disabled={disabled}
              className={TOMBOL_HAPUS}
            >
              Hapus Poster
            </button>
          </div>

          <div className="relative bg-white border-2 border-blue-500 ring-2 ring-blue-200 rounded-xl overflow-hidden">
            <div className="aspect-video bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={poster.url}
                alt="Poster event"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default ImageKitEventUpload;
