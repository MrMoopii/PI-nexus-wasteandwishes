import "server-only";

import { redirect } from "next/navigation";
import { and, asc, desc, eq, gte, lt, notExists, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { dataLangganan, kunjunganPengambilan, laporanKendala } from "@/lib/db/schema";
import { tanggalHariIniJakarta } from "@/lib/format-tanggal";
import { kondisiLanggananAktif } from "@/lib/langganan";
import { requireLogin } from "@/lib/require-login";
import { batasMintaLewati, bolehMintaLewati } from "../jadwal";
import { isStatusKunjungan, type DataLaporanTracker, type PilihanKunjungan } from "../types";

const BATAS_MENDATANG = 20;
const BATAS_RIWAYAT = 20;

/** Data form dan riwayat laporan pelanggan login dengan langganan aktif. */
export async function getLaporanTrackerSaya(): Promise<DataLaporanTracker> {
  const cek = await requireLogin();
  if (!cek.ok) redirect("/auth/login");
  const [langganan] = await getDb().select({ akhir: dataLangganan.tanggalAkhirLangganan })
    .from(dataLangganan).where(and(eq(dataLangganan.userId, cek.idUser), kondisiLanggananAktif())).limit(1);
  if (!langganan || langganan.akhir === null) redirect("/tracker");

  const hariIni = tanggalHariIniJakarta();
  const k = kunjunganPengambilan;
  const pilih = {
    idKunjungan: k.idKunjungan,
    tanggal: k.tanggal,
    hari: sql<number>`extract(isodow from ${k.tanggal})::int`.mapWith(Number),
    status: k.status,
  };
  const belumDilaporkan = notExists(
    getDb().select({ id: laporanKendala.idLaporan }).from(laporanKendala)
      .where(eq(laporanKendala.kunjunganId, k.idKunjungan)),
  );
  const [mendatangAwal, riwayat] = await Promise.all([
    getDb().select(pilih).from(k).where(and(eq(k.idUser, cek.idUser), gte(k.tanggal, hariIni), belumDilaporkan)).orderBy(asc(k.tanggal)).limit(BATAS_MENDATANG + 1),
    getDb().select(pilih).from(k).where(and(eq(k.idUser, cek.idUser), lt(k.tanggal, hariIni), belumDilaporkan)).orderBy(desc(k.tanggal)).limit(BATAS_RIWAYAT),
  ]);
  const [hariIniKunjungan] = await getDb().select(pilih).from(k)
    .where(and(eq(k.idUser, cek.idUser), eq(k.tanggal, hariIni), belumDilaporkan)).limit(1);
  const mendatang = mendatangAwal.slice(0, BATAS_MENDATANG);
  const pilihan = (baris: (typeof mendatang)[number]): PilihanKunjungan => {
    if (!isStatusKunjungan(baris.status)) throw new Error(`Status kunjungan tidak dikenal: ${baris.status}`);
    return { ...baris, status: baris.status };
  };
  const sekarang = new Date();
  return {
    pilihanKendala: {
      hariIni: hariIniKunjungan ? pilihan(hariIniKunjungan) : null,
      mendatang: mendatang.map(pilihan),
      riwayat: riwayat.map(pilihan),
    },
    pilihanLewati: mendatang.filter((baris) => baris.status === "dijadwalkan" && bolehMintaLewati(baris.tanggal, sekarang))
      .map((baris) => ({ ...pilihan(baris), batas: formatBatas(batasMintaLewati(baris.tanggal)) })),
    akhirLangganan: langganan.akhir,
  };
}

/** Batas meminta lewati dalam zona waktu Jakarta. */
function formatBatas(batas: Date): string {
  return `${batas.toLocaleString("id-ID", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" })} WIB`;
}
