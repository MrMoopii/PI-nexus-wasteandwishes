"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { deleteImageKitFile } from "@/lib/imagekit";
import { requireAdmin } from "@/lib/require-admin";
import {
  skemaEvent,
  skemaIdEvent,
  type GalatIsianEvent,
  type NilaiIsianEvent,
} from "../validasi/admin";

/**
 * Admin menambah event baru.
 * Hanya admin; gagal jika isian salah.
 * Status tidak dihitung otomatis (CONTRIBUTING 3.3).
 */
export async function tambahEvent(
  _sebelumnya: HasilAksiEvent | null,
  formData: FormData,
): Promise<HasilAksiEvent> {
  // 1. Cek admin sebelum membaca isian apa pun (CONTRIBUTING 7.2).
  const cek = await requireAdmin();
  if (!cek.ok) return { ok: false, pesan: cek.pesan };

  // 2. Validasi isian (CONTRIBUTING 9.8); teks yang diketik ikut dikembalikan.
  const nilai = nilaiIsian(formData);
  const hasil = skemaEvent.safeParse(nilai);
  if (!hasil.success) {
    return isianSalah(z.flattenError(hasil.error).fieldErrors, nilai);
  }
  const data = hasil.data;

  // 3. Simpan event baru. kuota_peserta dan biaya_event tidak di-set,
  //    jadi tetap default (0 dan "0"). deskripsi disimpan sebagai null jika kosong.
  const [baru] = await getDb()
    .insert(events)
    .values({
      namaEvent: data.namaEvent,
      jenisEvent: data.jenisEvent,
      deskripsi: data.deskripsi,
      penyelenggara: data.penyelenggara,
      peranWw: data.peranWw === "lainnya" && data.peranWwCustom ? data.peranWwCustom : data.peranWw,
      tautanInfo: data.tautanInfo,
      tanggalPelaksanaan: data.tanggalPelaksanaan,
      waktuMulai: data.waktuMulai,
      waktuSelesai: data.waktuSelesai,
      lokasi: data.lokasi,
      statusEvent: data.statusEvent,
      gambarUrl: data.gambarUrl,
      gambarFileId: data.gambarFileId,
    })
    .returning({ idEvent: events.idEvent });

  if (!baru) {
    return { ok: false, pesan: "Gagal menyimpan event. Silakan coba lagi." };
  }

  // 4. Hapus poster lama yang diganti setelah simpan berhasil.
  if (data.deletedPosterFileId) {
    await deleteImageKitFile(data.deletedPosterFileId);
  }

  // 5. Segarkan halaman admin dan publik.
  segarkanHalaman(baru.idEvent);
  return { ok: true, pesan: "Event berhasil disimpan." };
}

/**
 * Admin menghapus satu event yang sudah diarsipkan.
 * Hanya admin; gagal jika event belum berstatus "lalu" atau sudah tidak ada.
 */
export async function hapusEvent(
  _sebelumnya: HasilAksiEvent | null,
  formData: FormData,
): Promise<HasilAksiEvent> {
  // 1. Cek admin sebelum membaca isian apa pun (CONTRIBUTING 7.2).
  const cek = await requireAdmin();
  if (!cek.ok) return { ok: false, pesan: cek.pesan };

  // 2. Validasi ID event dari form (CONTRIBUTING 9.8).
  const id = skemaIdEvent.safeParse({
    idEvent: formData.get("idEvent"),
  });
  if (!id.success) {
    return {
      ok: false,
      pesan: id.error.issues[0]?.message ?? "Event tidak valid.",
    };
  }
  const { idEvent } = id.data;

  // 3. Hapus hanya event yang statusnya "lalu" (sudah diarsipkan).
  const [dihapus] = await getDb()
    .delete(events)
    .where(
      and(
        eq(events.idEvent, idEvent),
        eq(events.statusEvent, "lalu"),
      ),
    )
    .returning({ idEvent: events.idEvent });

  if (!dihapus) {
    return {
      ok: false,
      pesan: "Event tidak ditemukan atau belum diarsipkan, tidak dapat dihapus.",
    };
  }

  // 4. Segarkan halaman admin dan publik.
  revalidatePath("/admin/events");
  revalidatePath("/event");
  return { ok: true, pesan: "Event berhasil dihapus." };
}

/**
 * Admin mengubah event yang sudah ada.
 * Hanya admin; gagal jika isian salah atau event sudah tidak ada.
 * Status tidak dihitung otomatis (CONTRIBUTING 3.3).
 */
export async function ubahEvent(
  _sebelumnya: HasilAksiEvent | null,
  formData: FormData,
): Promise<HasilAksiEvent> {
  // 1. Cek admin sebelum membaca isian apa pun (CONTRIBUTING 7.2).
  const cek = await requireAdmin();
  if (!cek.ok) return { ok: false, pesan: cek.pesan };

  // 2. Validasi ID event dari form (hidden input, bukan dari URL).
  const id = skemaIdEvent.safeParse({
    idEvent: formData.get("idEvent"),
  });
  if (!id.success) {
    return {
      ok: false,
      pesan: id.error.issues[0]?.message ?? "Event tidak valid.",
    };
  }
  const { idEvent } = id.data;

  // 3. Validasi isian form (CONTRIBUTING 9.8).
  const nilai = nilaiIsian(formData);
  const hasil = skemaEvent.safeParse(nilai);
  if (!hasil.success) {
    return isianSalah(z.flattenError(hasil.error).fieldErrors, nilai);
  }
  const data = hasil.data;

  // 4. Ubah event. kuota_peserta dan biaya_event tidak di-set.
  //    deskripsi disimpan sebagai null jika kosong.
  const [diubah] = await getDb()
    .update(events)
    .set({
      namaEvent: data.namaEvent,
      jenisEvent: data.jenisEvent,
      deskripsi: data.deskripsi,
      penyelenggara: data.penyelenggara,
      peranWw: data.peranWw === "lainnya" && data.peranWwCustom ? data.peranWwCustom : data.peranWw,
      tautanInfo: data.tautanInfo,
      tanggalPelaksanaan: data.tanggalPelaksanaan,
      waktuMulai: data.waktuMulai,
      waktuSelesai: data.waktuSelesai,
      lokasi: data.lokasi,
      statusEvent: data.statusEvent,
      gambarUrl: data.gambarUrl,
      gambarFileId: data.gambarFileId,
    })
    .where(eq(events.idEvent, idEvent))
    .returning({ idEvent: events.idEvent });

  if (!diubah) {
    return { ok: false, pesan: "Event tidak ditemukan atau sudah dihapus." };
  }

  // 5. Hapus poster lama yang diganti setelah simpan berhasil.
  if (data.deletedPosterFileId) {
    await deleteImageKitFile(data.deletedPosterFileId);
  }

  // 6. Segarkan halaman admin dan publik.
  segarkanHalaman(idEvent);
  return { ok: true, pesan: "Perubahan event disimpan." };
}

/**
 * Teks isian form event apa adanya, hanya untuk dikembalikan ke form saat gagal.
 */
function nilaiIsian(formData: FormData): NilaiIsianEvent {
  const teks = (nama: string) => {
    const isian = formData.get(nama);
    return typeof isian === "string" ? isian : undefined;
  };
  const nilai: NilaiIsianEvent = {};
  for (const nama of ISIAN_EVENT) {
    nilai[nama] = teks(nama);
  }
  return nilai;
}

const ISIAN_EVENT: (keyof NilaiIsianEvent)[] = [
  "namaEvent",
  "jenisEvent",
  "deskripsi",
  "penyelenggara",
  "peranWw",
  "peranWwCustom",
  "tautanInfo",
  "tanggalPelaksanaan",
  "waktuMulai",
  "waktuSelesai",
  "lokasi",
  "statusEvent",
  "gambarUrl",
  "gambarFileId",
  "deletedPosterFileId",
];

/**
 * Hasil gagal form event dengan pesan per isian.
 */
function isianSalah(
  galat: GalatIsianEvent,
  nilai: NilaiIsianEvent,
): HasilAksiEvent {
  return {
    ok: false,
    pesan: "Periksa kembali isian yang ditandai.",
    galat,
    nilai,
  };
}

/**
 * Hasil aksi admin untuk useActionState; pesan per isian dan isian yang diketik
 * dikembalikan ke form saat gagal.
 */
export type HasilAksiEvent =
  | { ok: true; pesan: string }
  | {
      ok: false;
      pesan: string;
      galat?: GalatIsianEvent;
      nilai?: NilaiIsianEvent;
    };

/**
 * Segarkan halaman admin dan halaman publik yang menampilkan event ini.
 */
function segarkanHalaman(idEvent: number): void {
  revalidatePath(`/admin/events/edit/${idEvent}`);
  revalidatePath("/admin/events");
  revalidatePath("/event");
}