"use client";

import { Button } from "@/components/ui/button";

/**
 * Tombol cetak nota (kode tugas 3.9): membuka dialog cetak browser, tempat pelanggan juga
 * bisa memilih "Simpan sebagai PDF". Tidak ikut tercetak (print:hidden).
 */
export function TombolCetak() {
  return (
    <Button className="print:hidden" onClick={() => window.print()}>
      Cetak / simpan PDF
    </Button>
  );
}
