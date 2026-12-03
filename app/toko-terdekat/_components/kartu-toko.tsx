import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { TokoPublik } from "@/features/toko-mitra/queries/publik";

// Satu angka di belakang koma cukup untuk membandingkan jarak antartoko.
const FORMAT_JARAK = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/**
 * Kartu satu toko mitra: jarak, alamat, jam buka, kontak, produk, dan tautan
 * Google Maps. jarakKm null berarti lokasi pengunjung belum ada, jadi jarak
 * tidak ditampilkan.
 */
export function KartuToko({
  toko,
  jarakKm,
}: {
  toko: TokoPublik;
  jarakKm: number | null;
}) {
  // Link dari admin membuka halaman tempat toko di Google Maps. Toko yang
  // dibuat sebelum kolom link_maps ada memakai pencarian koordinat dari issue
  // #174, yang hanya menancapkan pin, sampai admin mengisi linknya.
  const tautanPeta =
    toko.linkMaps ??
    `https://www.google.com/maps/search/?api=1&query=${toko.latitude},${toko.longitude}`;

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-900">
          {toko.namaToko}
        </h2>
        {jarakKm !== null && (
          <span className="rounded-full bg-waste/10 px-3 py-1 text-sm font-semibold text-waste">
            {FORMAT_JARAK.format(jarakKm)} km
          </span>
        )}
      </div>
      <dl className="mt-3 grid gap-y-1 text-sm sm:grid-cols-[7rem_1fr] sm:gap-x-4 sm:gap-y-2">
        <Baris label="Alamat">{toko.alamat}</Baris>
        <Baris label="Jam buka">{toko.jamBuka ?? "Belum diisi"}</Baris>
        <Baris label="Kontak">{toko.kontak ?? "Belum diisi"}</Baris>
        <Baris label="Produk">
          {toko.produk.length === 0 ? (
            "Belum ada produk yang dicatat."
          ) : (
            <ul className="flex flex-wrap gap-2">
              {toko.produk.map((item) => (
                <li key={item.idProduk}>
                  <Badge>{item.namaProduk}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Baris>
      </dl>
      <a
        href={tautanPeta}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex rounded-lg border border-waste px-4 py-2 text-sm font-semibold text-waste transition hover:bg-waste/10"
      >
        Buka di Google Maps
      </a>
    </Card>
  );
}

/** Satu pasangan label dan isi di kartu toko. */
function Baris({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="font-medium text-slate-500">{label}</dt>
      <dd className="text-slate-800">{children}</dd>
    </>
  );
}
