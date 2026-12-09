"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { cekFileGambar, unggahFileGambar } from "@/lib/unggah-imagekit";
import { AntreanUnggah, ubahItemAntrean, type ItemAntreanUnggah } from "@/components/ui/antrean-unggah";
import { ZonaUnggah } from "@/components/ui/zona-unggah";

type PosterItem = {
  url: string;
  fileId: string;
};

export type ImageKitEventUploadHandle = {
  /** Menunjukkan apakah poster baru masih menunggu unggah. */
  hasPending: () => boolean;
  /** Mengunggah poster staging saat form event dikirim; null jika tidak ada atau gagal. */
  flushPending: () => Promise<PosterItem | null>;
  /** Membuang poster staging dan preview lokal saat perubahan dibatalkan. */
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
 * Mengelola poster event tersimpan dan staging untuk form admin.
 * Poster baru hanya diunggah ketika form memanggil `flushPending()`.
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

  useEffect(() => {
    return () => {
      if (pendingRef.current) {
        URL.revokeObjectURL(pendingRef.current.previewUrl);
      }
    };
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      hasPending: () => pendingRef.current !== null,
      flushPending: async () => {
        const stagedPoster = pendingRef.current;
        if (!stagedPoster) return null;

        // 1. Tampilkan status unggah sebelum mengirim file ke ImageKit.
        setUploadQueue((previous) => [
          ...previous,
          {
            tempId: stagedPoster.tempId,
            file: stagedPoster.file,
            progress: 0,
            status: "compressing",
          },
        ]);

        // 2. Unggah sambil memperbarui progres satu poster ini.
        const hasil = await unggahFileGambar(
          stagedPoster.file,
          "/event/",
          (persen) =>
            setUploadQueue((previous) =>
              ubahItemAntrean(previous, stagedPoster.tempId, {
                status: "uploading",
                progress: persen,
              }),
            ),
        );
        if (!hasil.ok) {
          setUploadQueue((previous) =>
            ubahItemAntrean(previous, stagedPoster.tempId, {
              status: "error",
              errorPesan: hasil.pesan,
            }),
          );
          return null;
        }

        // 3. Ganti poster lama dan beri tahu form file lama yang perlu dihapus.
        const posterBaru = { url: hasil.url, fileId: hasil.fileId };
        const deletedFileId =
          poster && poster.fileId !== posterBaru.fileId ? poster.fileId : null;
        URL.revokeObjectURL(stagedPoster.previewUrl);
        setUploadQueue((previous) =>
          previous.filter((item) => item.tempId !== stagedPoster.tempId),
        );
        setPending(null);
        setPoster(posterBaru);
        onChange(posterBaru, deletedFileId);

        return posterBaru;
      },
      clearPending: () => {
        if (pendingRef.current) {
          URL.revokeObjectURL(pendingRef.current.previewUrl);
          setPending(null);
          setUploadQueue([]);
        }
      },
    }),
    [onChange, poster],
  );

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;

    setValidationError(null);
    const pesan = cekFileGambar(file);
    if (pesan) {
      setValidationError(pesan);
      return;
    }

    if (pendingRef.current) {
      URL.revokeObjectURL(pendingRef.current.previewUrl);
    }
    setPending({
      tempId: `upload-${crypto.randomUUID()}`,
      file,
      previewUrl: URL.createObjectURL(file),
    });
  };

  const handleRemovePending = () => {
    setPending((previous) => {
      if (previous) URL.revokeObjectURL(previous.previewUrl);
      return null;
    });
  };

  const handleDeletePoster = () => {
    const deletedFileId = poster?.fileId || null;
    setPoster(null);
    onChange(null, deletedFileId);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-slate-700">
          Poster Event
        </label>
        <span className="text-xs text-slate-500">
          {poster ? "1 poster tersimpan" : "Belum ada poster"}
          {pending && <span className="text-amber-600"> ({pending.file.name} menunggu)</span>}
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
          <div className="relative overflow-hidden rounded-xl border-2 border-amber-400 bg-white ring-2 ring-amber-100">
            <div className="aspect-video bg-slate-100">
              {/* URL preview lokal tidak didukung next/image. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={pending.previewUrl}
                alt="Poster event yang menunggu unggah"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="border-t border-amber-100 bg-amber-50 px-3 py-2 text-xs text-slate-500">
              {pending.file.name} — akan diunggah saat event disimpan
            </div>
          </div>
        </div>
      )}

      <AntreanUnggah
        items={uploadQueue}
        onBatal={(tempId) =>
          setUploadQueue((previous) =>
            previous.filter((item) => item.tempId !== tempId),
          )
        }
        gridClassName="grid grid-cols-1 gap-3"
      />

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
          <div className="relative overflow-hidden rounded-xl border-2 border-blue-500 bg-white ring-2 ring-blue-200">
            <div className="aspect-video bg-slate-100">
              {/* URL ImageKit berasal dari data event sehingga tidak memakai next/image. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={poster.url}
                alt="Poster event"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default ImageKitEventUpload;
