"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BadgeStatusKunjungan } from "@/features/kunjungan/components/badge-status-kunjungan";
import { namaHari, type KunjunganTracker } from "@/features/kunjungan/types";
import { keteranganKunjungan, teksJam, teksTanggal } from "./format-kunjungan";

export { keteranganKunjungan, teksAngka, teksJam, teksTanggal } from "./format-kunjungan";

// Teks kecil yang dipakai bersama komponen tracker. Tanpa database dan sesi, jadi
// juga aman dipakai form klien.

/** Kotak tanggal kecil berisi singkatan hari dan tanggal, misalnya "SEN 30". */
function KotakTanggal({
  tanggal,
  hari,
  redup = false,
}: {
  tanggal: string;
  hari: number;
  /** Warna abu-abu untuk kunjungan batal atau dilewati. */
  redup?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg ${
        redup ? "bg-slate-100 text-slate-400" : "bg-waste/10 text-waste-dark"
      }`}
    >
      <span className="text-[10px] font-semibold uppercase tracking-wide">
        {namaHari(hari).slice(0, 3)}
      </span>
      <span className="text-lg font-bold leading-none">
        {Number(tanggal.slice(8, 10))}
      </span>
    </div>
  );
}

/** Satu baris kunjungan: tanggal, jam, status, dan keterangannya. */
function BarisKunjungan({ kunjungan }: { kunjungan: KunjunganTracker }) {
  const keterangan = keteranganKunjungan(kunjungan);
  const redup = kunjungan.status === "batal" || kunjungan.status === "dilewati";

  return (
    <li className="flex items-start gap-4 px-1 py-3.5">
      <KotakTanggal
        tanggal={kunjungan.tanggal}
        hari={kunjungan.hari}
        redup={redup}
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p className="text-sm font-semibold text-slate-900">
            {teksTanggal(kunjungan.tanggal, kunjungan.hari)}
          </p>
          <BadgeStatusKunjungan status={kunjungan.status} />
        </div>
        <p className="mt-0.5 text-xs text-slate-500">
          {teksJam(kunjungan.jamMulai, kunjungan.jamSelesai)}
          {kunjungan.penggantiDari !== null && " · Kunjungan pengganti"}
        </p>
        {keterangan && (
          <p className="mt-1.5 text-sm text-slate-700">{keterangan}</p>
        )}
      </div>
    </li>
  );
}

type DaftarKunjunganProps = {
  judul: string;
  /** Kalimat singkat di bawah judul, misalnya batas jumlah yang ditampilkan. */
  keterangan: string;
  daftar: KunjunganTracker[];
  /** Teks saat daftar kosong. */
  kosong: string;
};

/** Kartu daftar kunjungan (jadwal mendatang atau riwayat). Hanya menerima props. */
export function DaftarKunjungan({
  judul,
  keterangan,
  daftar,
  kosong,
}: DaftarKunjunganProps) {
  const [batas, setBatas] = useState(5);
  const tampil = daftar.slice(0, batas);
  return (
    <Card>
      <div className="px-1 pb-3">
        <h2 className="text-base font-semibold text-slate-900">{judul}</h2>
        <p className="mt-0.5 text-xs text-slate-500">{keterangan}</p>
      </div>
      {daftar.length === 0 ? (
        <p className="border-t border-slate-100 py-10 text-center text-sm text-slate-500">
          {kosong}
        </p>
      ) : (
        <ol className="divide-y divide-slate-100 border-t border-slate-100">
          {tampil.map((kunjungan) => (
            <BarisKunjungan key={kunjungan.idKunjungan} kunjungan={kunjungan} />
          ))}
        </ol>
      )}
      {batas < daftar.length && (
        <div className="pt-4 text-center">
          <Button type="button" varian="garis" onClick={() => setBatas((jumlah) => jumlah + 5)}>
            Tampilkan 5 lainnya
          </Button>
        </div>
      )}
    </Card>
  );
}
