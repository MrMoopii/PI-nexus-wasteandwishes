"use client";

import { Button } from "@/components/ui/button";

/**
 * Tombol cetak laporan bulanan: membuka dialog cetak browser (window.print()).
 * Komponen klien karena memasang onClick; yang ikut tercetak diatur CSS print.
 */
export function TombolCetak() {
  function cetak() {
    window.print();
  }

  return (
    <Button type="button" onClick={cetak} className="no-print">
      Cetak
    </Button>
  );
}
