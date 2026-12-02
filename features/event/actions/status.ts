"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/require-admin";
import { skemaIdEvent } from "../validasi/admin";

/**
 * Hasil aksi admin untuk useActionState; pesan per isian dan isian yang diketik
 * dikembalikan ke form saat gagal.
 */
export type HasilAksiEvent =
  | { ok: true; pesan: string }
  | {
      ok: false;
      pesan: string;
      galat?: Record<string, string[]>;
      nilai?: Record<string, string>;
    };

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
 * Admin mengarsipkan satu event yang belum diarsipkan.
 * Hanya admin; gagal jika event sudah berstatus "lalu" atau sudah tidak ada.
 */
export async function arsipEvent(formData: FormData): Promise<HasilAksiEvent> {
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

  // 3. Ubah status event menjadi "lalu" hanya jika masih aktif atau draft.
  const [diarsipkan] = await getDb()
    .update(events)
    .set({ statusEvent: "lalu" })
    .where(
      and(
        eq(events.idEvent, idEvent),
        inArray(events.statusEvent, ["aktif", "draft"]),
      ),
    )
    .returning({ idEvent: events.idEvent });

  if (!diarsipkan) {
    return {
      ok: false,
      pesan: "Event tidak ditemukan atau sudah diarsipkan.",
    };
  }

  // 4. Segarkan halaman admin dan publik.
  revalidatePath("/admin/events");
  revalidatePath("/event");
  return { ok: true, pesan: "Event berhasil diarsipkan." };
}

/**
 * Admin mengaktifkan kembali satu event dari status draft atau lalu.
 * Hanya admin; gagal jika event sudah berstatus "aktif" atau sudah tidak ada.
 */
export async function aktifkanEvent(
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

  // 3. Ubah status event menjadi "aktif" hanya jika masih draft atau lalu.
  const [diaktifkan] = await getDb()
    .update(events)
    .set({ statusEvent: "aktif" })
    .where(
      and(
        eq(events.idEvent, idEvent),
        inArray(events.statusEvent, ["draft", "lalu"]),
      ),
    )
    .returning({ idEvent: events.idEvent });

  if (!diaktifkan) {
    return {
      ok: false,
      pesan: "Event tidak ditemukan atau sudah berstatus aktif.",
    };
  }

  // 4. Segarkan halaman admin dan publik.
  revalidatePath("/admin/events");
  revalidatePath("/event");
  return { ok: true, pesan: "Event berhasil diaktifkan." };
}

/**
 * Admin mengembalikan status event ke draft.
 * Hanya admin; gagal jika event sudah berstatus "draft" atau sudah tidak ada.
 */
export async function keDraftEvent(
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

  // 3. Ubah status event menjadi "draft" hanya jika masih aktif atau lalu.
  const [keDraft] = await getDb()
    .update(events)
    .set({ statusEvent: "draft" })
    .where(
      and(
        eq(events.idEvent, idEvent),
        inArray(events.statusEvent, ["aktif", "lalu"]),
      ),
    )
    .returning({ idEvent: events.idEvent });

  if (!keDraft) {
    return {
      ok: false,
      pesan: "Event tidak ditemukan atau sudah berstatus draft.",
    };
  }

  // 4. Segarkan halaman admin dan publik.
  revalidatePath("/admin/events");
  revalidatePath("/event");
  return { ok: true, pesan: "Event berhasil dikembalikan ke draft." };
}
