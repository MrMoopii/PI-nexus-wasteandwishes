import "server-only";

import { redirect } from "next/navigation";
import { requireLogin } from "@/lib/require-login";
import type { LaporanTracker } from "../types";
import { skemaFilterPermintaan } from "../validasi/permintaan";
import { bacaPermintaan } from "./pemberitahuan";

/** Riwayat laporan pelanggan: 10 terbaru atau semua laporan pada tanggal terpilih. */
export async function getPermintaanSaya(tanggal: string): Promise<LaporanTracker[]> {
  const cek = await requireLogin();
  if (!cek.ok) redirect("/auth/login");

  const filter = skemaFilterPermintaan.safeParse({ tanggal });
  if (!filter.success) return [];
  return bacaPermintaan(cek.idUser, filter.data.tanggal || undefined);
}
