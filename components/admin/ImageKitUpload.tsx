"use client";

import {
  useState,
  useRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  forwardRef,
} from "react";
import { cekFileGambar } from "@/lib/unggah-imagekit";
import { ZonaUnggah } from "@/components/ui/zona-unggah";
import {
  AntreanUnggah,
  ubahItemAntrean,
  type ItemAntreanUnggah,
} from "@/components/ui/antrean-unggah";
import { KartuFoto } from "@/components/ui/kartu-foto";
import { geserFoto, jadikanFotoUtama, normalisasiFoto } from "./urutan-foto";
import type { FotoItem, ImageKitUploadHandle } from "./tipe-foto-produk";
import { unggahSemuaFotoProduk } from "./unggah-foto-produk";

export type { FotoItem, ImageKitUploadHandle } from "./tipe-foto-produk";

type PendingFile = {
  tempId: string;
  file: File;
  previewUrl: string;
  isPrimary: boolean;
  urutan: number;
};

type ImageKitUploadProps = {
  existingPhotos: FotoItem[];
  onChange: (photos: FotoItem[], deletedFileIds: string[]) => void;
  disabled?: boolean;
};

const JUDUL_BAGIAN =
  "text-xs font-semibold text-slate-600 uppercase tracking-wider";
const GRID_FOTO = "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4";

/**
 * Pengelola foto produk di form admin: foto tersimpan, foto baru yang menunggu unggah
 * (staging), urutan, dan foto utama. Foto baru baru diunggah saat form memanggil
 * `flushPending()` lewat ref, jadi produk yang batal disimpan tidak meninggalkan file.
 */
const ImageKitUpload = forwardRef<ImageKitUploadHandle, ImageKitUploadProps>(
  function ImageKitUpload({ existingPhotos, onChange, disabled = false }, ref) {
    const [photos, setPhotos] = useState<FotoItem[]>(existingPhotos);
    const [deletedFileIds, setDeletedFileIds] = useState<string[]>([]);
    const [pending, setPending] = useState<PendingFile[]>([]);
    const [uploadQueue, setUploadQueue] = useState<ItemAntreanUnggah[]>([]);
    const [validationError, setValidationError] = useState<string | null>(null);
    const pendingRef = useRef<PendingFile[]>([]);
    pendingRef.current = pending;

    // Bersihkan preview object URL saat unmount
    useEffect(() => {
      return () => {
        pendingRef.current.forEach((p) => URL.revokeObjectURL(p.previewUrl));
      };
    }, []);

    const updatePhotos = useCallback(
      (newPhotos: FotoItem[], newDeletedIds: string[]) => {
        const normalized = normalisasiFoto(newPhotos);
        setPhotos(normalized);
        onChange(normalized, newDeletedIds);
      },
      [onChange],
    );

    // EKSPOSE VIA REF — dipanggil form parent
    useImperativeHandle(
      ref,
      () => ({
        getPendingFiles: () =>
          pendingRef.current.map((p) => ({ file: p.file, tempId: p.tempId })),

        flushPending: () =>
          unggahSemuaFotoProduk(pendingRef.current, setUploadQueue),

        setProgress: (tempId, percent, status, pesan) => {
          setUploadQueue((prev) =>
            ubahItemAntrean(prev, tempId, {
              progress: percent,
              status,
              errorPesan: pesan,
            }),
          );
        },

        clearPending: () => {
          pendingRef.current.forEach((p) => URL.revokeObjectURL(p.previewUrl));
          setPending([]);
          setUploadQueue([]);
        },
      }),
      [],
    );

    const handleFiles = (files: FileList | null) => {
      if (!files || files.length === 0) return;
      setValidationError(null);

      // File yang tidak valid dilewati; pesan error menampilkan file terakhir yang ditolak.
      const validFiles: File[] = [];
      for (const file of Array.from(files)) {
        const pesan = cekFileGambar(file);
        if (pesan) {
          setValidationError(pesan);
          continue;
        }
        validFiles.push(file);
      }

      if (validFiles.length === 0) return;

      // Staging: buat object URL untuk preview, belum upload ke ImageKit
      const newPending: PendingFile[] = validFiles.map((file, idx) => ({
        tempId: `pending-${idx}-${Math.random().toString(36).substring(2, 9)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        isPrimary: photos.length === 0 && pending.length === 0 && idx === 0,
        urutan: photos.length + pending.length + idx,
      }));

      setPending((prev) => [...prev, ...newPending]);
    };

    const handleRemovePending = (tempId: string) => {
      setPending((prev) => {
        const item = prev.find((p) => p.tempId === tempId);
        if (item) URL.revokeObjectURL(item.previewUrl);
        return prev.filter((p) => p.tempId !== tempId);
      });
    };

    const handleSetPendingPrimary = (targetIndex: number) => {
      setPending((prev) =>
        prev.map((p, idx) => ({ ...p, isPrimary: idx === targetIndex })),
      );
    };

    const handleMovePending = (index: number, direction: "left" | "right") => {
      setPending((prev) => geserFoto(prev, index, direction) ?? prev);
    };

    const handleDeletePhoto = (indexToDelete: number) => {
      const photoToDelete = photos[indexToDelete];
      const newDeleted = photoToDelete.fileId
        ? [...deletedFileIds, photoToDelete.fileId]
        : deletedFileIds;

      setDeletedFileIds(newDeleted);
      updatePhotos(
        photos.filter((_, idx) => idx !== indexToDelete),
        newDeleted,
      );
    };

    const handleSetPrimary = (targetIndex: number) => {
      updatePhotos(jadikanFotoUtama(photos, targetIndex), deletedFileIds);
    };

    const handleMove = (index: number, direction: "left" | "right") => {
      const reordered = geserFoto(photos, index, direction);
      if (reordered) updatePhotos(reordered, deletedFileIds);
    };

    const handleCancelUpload = (tempId: string) => {
      setUploadQueue((prev) => prev.filter((q) => q.tempId !== tempId));
    };

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-slate-700">
            Foto Produk
          </label>
          <span className="text-xs text-slate-500">
            {photos.length + pending.length} foto
            {pending.length > 0 && (
              <span className="text-amber-600">
                {" "}
                ({pending.length} menunggu)
              </span>
            )}
          </span>
        </div>

        <ZonaUnggah
          teksUtama="Seret dan lepaskan foto ke sini, atau"
          teksKeterangan="Mendukung JPG, JPEG, PNG, WEBP hingga 20 MB per foto. Foto akan diunggah ke server setelah produk disimpan."
          onFiles={handleFiles}
          multiple
          disabled={disabled}
          pesanError={validationError}
          onTutupError={() => setValidationError(null)}
        />

        <AntreanUnggah
          items={uploadQueue}
          onBatal={handleCancelUpload}
          gridClassName="grid grid-cols-1 sm:grid-cols-2 gap-3"
        />

        {/* Pending Files (staging, belum diupload) */}
        {pending.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className={JUDUL_BAGIAN}>
                Menunggu Unggah ({pending.length})
              </h4>
              <span className="text-[11px] text-slate-400">
                Akan diunggah saat produk disimpan
              </span>
            </div>

            <div className={GRID_FOTO}>
              {pending.map((photo, idx) => (
                <KartuFoto
                  key={photo.tempId}
                  src={photo.previewUrl}
                  alt={`Foto pending ${idx + 1}`}
                  utama={photo.isPrimary}
                  bisaKiri={idx > 0}
                  bisaKanan={idx < pending.length - 1}
                  disabled={disabled}
                  onKiri={() => handleMovePending(idx, "left")}
                  onKanan={() => handleMovePending(idx, "right")}
                  onJadikanUtama={() => handleSetPendingPrimary(idx)}
                  onHapus={() => handleRemovePending(photo.tempId)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Grid Foto Tersimpan (sudah di ImageKit) */}
        {photos.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className={JUDUL_BAGIAN}>Daftar Foto Tersimpan</h4>
            </div>

            <div className={GRID_FOTO}>
              {photos.map((photo, idx) => (
                <KartuFoto
                  key={photo.fileId || photo.url || idx}
                  src={photo.url}
                  alt={`Foto ${idx + 1}`}
                  utama={photo.isPrimary}
                  bisaKiri={idx > 0}
                  bisaKanan={idx < photos.length - 1}
                  disabled={disabled}
                  onKiri={() => handleMove(idx, "left")}
                  onKanan={() => handleMove(idx, "right")}
                  onJadikanUtama={() => handleSetPrimary(idx)}
                  onHapus={() => handleDeletePhoto(idx)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  },
);

export default ImageKitUpload;
