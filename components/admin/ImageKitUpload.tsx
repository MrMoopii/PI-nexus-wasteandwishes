"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { cekFileGambar } from "@/lib/unggah-imagekit";
import { AntreanUnggah, ubahItemAntrean, type ItemAntreanUnggah } from "@/components/ui/antrean-unggah";
import { KartuFoto } from "@/components/ui/kartu-foto";
import { ZonaUnggah } from "@/components/ui/zona-unggah";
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
 * Mengelola foto produk tersimpan dan foto staging pada form admin.
 * Upload baru hanya dijalankan oleh `flushPending()` setelah form siap disimpan.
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

    useEffect(() => {
      return () => {
        pendingRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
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

    useImperativeHandle(
      ref,
      () => ({
        getPendingFiles: () =>
          pendingRef.current.map(({ file, tempId }) => ({ file, tempId })),
        flushPending: () =>
          unggahSemuaFotoProduk(pendingRef.current, setUploadQueue),
        setProgress: (tempId, percent, status, pesan) => {
          setUploadQueue((previous) =>
            ubahItemAntrean(previous, tempId, {
              progress: percent,
              status,
              errorPesan: pesan,
            }),
          );
        },
        clearPending: () => {
          pendingRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
          setPending([]);
          setUploadQueue([]);
        },
      }),
      [],
    );

    const handleFiles = (files: FileList | null) => {
      if (!files?.length) return;
      setValidationError(null);
      const validFiles: File[] = [];
      for (const file of Array.from(files)) {
        const pesan = cekFileGambar(file);
        if (pesan) {
          setValidationError(pesan);
        } else {
          validFiles.push(file);
        }
      }
      if (!validFiles.length) return;

      const newPending = validFiles.map((file, index) => ({
        tempId: `pending-${crypto.randomUUID()}`,
        file,
        previewUrl: URL.createObjectURL(file),
        isPrimary: photos.length === 0 && pending.length === 0 && index === 0,
        urutan: photos.length + pending.length + index,
      }));
      setPending((previous) => [...previous, ...newPending]);
    };

    const handleRemovePending = (tempId: string) => {
      setPending((previous) => {
        const removed = previous.find((item) => item.tempId === tempId);
        if (removed) URL.revokeObjectURL(removed.previewUrl);
        return previous.filter((item) => item.tempId !== tempId);
      });
    };

    const handleSetPendingPrimary = (targetIndex: number) => {
      setPending((previous) =>
        previous.map((item, index) => ({ ...item, isPrimary: index === targetIndex })),
      );
    };

    const handleDeletePhoto = (index: number) => {
      const photo = photos[index];
      const newDeletedIds = photo.fileId
        ? [...deletedFileIds, photo.fileId]
        : deletedFileIds;
      setDeletedFileIds(newDeletedIds);
      updatePhotos(photos.filter((_, photoIndex) => photoIndex !== index), newDeletedIds);
    };

    const handleCancelUpload = (tempId: string) => {
      setUploadQueue((previous) => previous.filter((item) => item.tempId !== tempId));
    };

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-slate-700">Foto Produk</label>
          <span className="text-xs text-slate-500">
            {photos.length + pending.length} foto
            {pending.length > 0 && <span className="text-amber-600"> ({pending.length} menunggu)</span>}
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

        {pending.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className={JUDUL_BAGIAN}>Menunggu Unggah ({pending.length})</h4>
              <span className="text-[11px] text-slate-500">Akan diunggah saat produk disimpan</span>
            </div>
            <div className={GRID_FOTO}>
              {pending.map((photo, index) => (
                <KartuFoto
                  key={photo.tempId}
                  src={photo.previewUrl}
                  alt={`Foto pending ${index + 1}`}
                  utama={photo.isPrimary}
                  bisaKiri={index > 0}
                  bisaKanan={index < pending.length - 1}
                  disabled={disabled}
                  onKiri={() => setPending((previous) => geserFoto(previous, index, "left") ?? previous)}
                  onKanan={() => setPending((previous) => geserFoto(previous, index, "right") ?? previous)}
                  onJadikanUtama={() => handleSetPendingPrimary(index)}
                  onHapus={() => handleRemovePending(photo.tempId)}
                />
              ))}
            </div>
          </div>
        )}

        {photos.length > 0 && (
          <div className="space-y-2">
            <h4 className={JUDUL_BAGIAN}>Daftar Foto Tersimpan</h4>
            <div className={GRID_FOTO}>
              {photos.map((photo, index) => (
                <KartuFoto
                  key={photo.fileId || photo.url || index}
                  src={photo.url}
                  alt={`Foto ${index + 1}`}
                  utama={photo.isPrimary}
                  bisaKiri={index > 0}
                  bisaKanan={index < photos.length - 1}
                  disabled={disabled}
                  onKiri={() => updatePhotos(geserFoto(photos, index, "left") ?? photos, deletedFileIds)}
                  onKanan={() => updatePhotos(geserFoto(photos, index, "right") ?? photos, deletedFileIds)}
                  onJadikanUtama={() => updatePhotos(jadikanFotoUtama(photos, index), deletedFileIds)}
                  onHapus={() => handleDeletePhoto(index)}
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
