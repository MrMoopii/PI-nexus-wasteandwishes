"use client";

import { useState } from "react";
import { DialogKonfirmasi } from "@/components/ui/dialog-konfirmasi";
import { hapusProduk } from "@/app/admin/produk/actions";

type DeleteProdukDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  produkId: number;
  produkNama: string;
};

/**
 * Konfirmasi hapus produk memakai DialogKonfirmasi (bukan modal buatan sendiri).
 * Hapus produk tidak bisa dibatalkan, jadi dialog ini wajib tampil sebelum aksi.
 */
export function DeleteProdukDialog({
  isOpen,
  onClose,
  produkId,
  produkNama,
}: DeleteProdukDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setError(null);
    setIsDeleting(true);

    try {
      const formData = new FormData();
      formData.append("idProduk", produkId.toString());

      const result = await hapusProduk(formData);

      if (result.error) {
        setError(result.error);
      } else {
        onClose();
        window.location.reload();
      }
    } catch (error) {
      console.error("Gagal menghapus produk:", error);
      setError("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <DialogKonfirmasi
      judul="Hapus Produk"
      peringatan="Tindakan ini tidak dapat dibatalkan."
      labelKonfirmasi={isDeleting ? "Menghapus..." : "Hapus"}
      onKonfirmasi={handleConfirm}
      onBatal={onClose}
    >
      <p>
        Apakah Anda yakin ingin menghapus produk{" "}
        <strong>{produkNama}</strong>?
      </p>
      {error && (
        <p role="alert" className="mt-3 font-medium text-red-700">
          {error}
        </p>
      )}
    </DialogKonfirmasi>
  );
}
