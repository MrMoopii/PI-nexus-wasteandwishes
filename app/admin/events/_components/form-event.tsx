"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ImageKitEventUpload, {
  type ImageKitEventUploadHandle,
} from "@/components/admin/ImageKitEventUpload";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  tambahEvent,
  ubahEvent,
  type HasilAksiEvent,
} from "@/features/event/actions/admin";
import type { EventTampilan } from "@/features/event/types";
import type { IsianEvent } from "@/features/event/validasi/admin";
import { InputEvent } from "./event-forms/input-field";
import { PilihPeran } from "./event-forms/pilih-peran";
import { StatusSelect } from "./event-forms/status-select";
import { Textarea } from "@/components/ui/textarea";

// Form admin event (kode tugas 3.3). Terpecah ke beberapa subkomponen agar
// tidak melebihi batas 300 baris (CONTRIBUTING 4.2 no. 9).

type PosterItem = {
  url: string;
  fileId: string;
};

type FormEventProps = {
  /** Event yang diubah; kosong berarti form tambah. */
  event?: EventTampilan;
  /** Tab daftar yang menjadi tujuan tombol batal. */
  fromTab: string;
};

/**
 * Form admin untuk menambah event, atau mengubah event jika prop event diisi.
 */
export function FormEvent({ event, fromTab }: FormEventProps) {
  const router = useRouter();
  const [hasil, aksi, sedangMenyimpan] = useActionState<
    HasilAksiEvent | null,
    FormData
  >(event ? ubahEvent : tambahEvent, null);
  const gagal = hasil?.ok === false ? hasil : null;

  // Saat gagal, tampilkan lagi yang diketik; selain itu nilai tersimpan (ubah) atau kosong (tambah).
  const nilai = gagal?.nilai ?? {};
  const nilaiTeks = (nama: IsianEvent, bawaan: string) => nilai[nama] ?? bawaan;

  // Poster yang tersimpan.
  const [poster, setPoster] = useState<PosterItem | null>(() => {
    if (event?.gambarUrl) {
      return { url: event.gambarUrl, fileId: "" };
    }
    return null;
  });
  const [deletedFileId, setDeletedFileId] = useState<string | null>(null);
  const uploadRef = useRef<ImageKitEventUploadHandle>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [formValid, setFormValid] = useState(false);
  const sudahRedirect = useRef(false);
  // Key unik untuk memaksa remount form dan membersihkan semua state klien
  // (poster ImageKit, hasil useActionState, formValid) setiap kali halaman
  // dibuka, supaya form buat event baru selalu bersih.
  const [formKey] = useState(() => crypto.randomUUID());

  // Track apakah form sudah diubah (dirty) untuk Konfirmasi Batal.
  const [isDirty, setIsDirty] = useState(false);
  // Dialog konfirmasi batal saat ada perubahan tidak disimpan.
  const [showKonfirmasiBatal, setShowKonfirmasiBatal] = useState(false);

  const handlePosterChange = (p: PosterItem | null, d: string | null) => {
    setPoster(p);
    setDeletedFileId(d);
    setIsDirty(true);
  };

  // Perbarui state validitas form berdasarkan native constraint validation.
  // Juga tandai form sebagai dirty saat user mengubah isian.
  const periksaValiditas = () => {
    setFormValid(formRef.current?.checkValidity() ?? false);
  };

  // Dipanggil saat user berinteraksi dengan isian: validasi dan tandai dirty.
  const handleInputChange = () => {
    periksaValiditas();
    setIsDirty(true);
  };

  useEffect(() => {
    periksaValiditas();
  }, []);

  // Redirect ke halaman Data Event dengan notifikasi sukses setelah simpan berhasil.
  useEffect(() => {
    if (hasil?.ok === true && !sudahRedirect.current) {
      sudahRedirect.current = true;
      router.push(`/admin/events?tab=${fromTab}&status=success&message=${encodeURIComponent(hasil.pesan)}`);
    }
  }, [hasil, router, fromTab]);

  const aksiDenganPoster = async (formData: FormData) => {
    const hasPending = uploadRef.current?.hasPending() ?? false;
    const uploaded = await uploadRef.current?.flushPending();
    if (hasPending && !uploaded) return;

    formData.set("gambarUrl", uploaded?.url ?? poster?.url ?? "");
    formData.set("gambarFileId", uploaded?.fileId ?? poster?.fileId ?? "");
    if (deletedFileId) formData.set("deletedPosterFileId", deletedFileId);
    aksi(formData);
  };

  return (
    <>
      <form key={formKey} ref={formRef} action={aksiDenganPoster} noValidate onChange={handleInputChange} onInput={handleInputChange} className="space-y-6">
        {event && <input type="hidden" name="idEvent" value={event.idEvent} />}
        <div className="flex items-center gap-4 mb-2">
          <Button
            varian="garis"
            onClick={() => {
              if (isDirty) {
                setShowKonfirmasiBatal(true);
              } else {
                router.push(`/admin/events?tab=${fromTab}`);
              }
            }}
          >
            ← Batal
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            {event ? "Edit Event" : "Buat Event Baru"}
          </h1>
        </div>

        {gagal && <Alert varian="gagal">{gagal.pesan}</Alert>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <InputEvent
            nama="namaEvent"
            label="Nama Event"
            error={gagal?.galat?.namaEvent?.[0]}
            defaultValue={nilaiTeks("namaEvent", event?.namaEvent ?? "")}
            placeholder="Contoh: Workshop Copywriting for Beginners"
            className="md:col-span-2"
          />

          <InputEvent
            nama="jenisEvent"
            label="Jenis / Kategori Event"
            error={gagal?.galat?.jenisEvent?.[0]}
            defaultValue={nilaiTeks("jenisEvent", event?.jenisEvent ?? "")}
            placeholder="Contoh: Workshop & Pelatihan"
          />

          <InputEvent
            nama="penyelenggara"
            label="Penyelenggara"
            error={gagal?.galat?.penyelenggara?.[0]}
            defaultValue={nilaiTeks("penyelenggara", event?.penyelenggara ?? "")}
            placeholder="Contoh: Dinas Lingkungan Hidup"
          />

          <PilihPeran
            error={gagal?.galat?.peranWw?.[0]}
            nilaiPeran={nilaiTeks("peranWw", "")}
            event={event}
            required
          />

          <InputEvent
            nama="tautanInfo"
            label="Tautan Info (opsional, harus https://)"
            tipe="url"
            required={false}
            error={gagal?.galat?.tautanInfo?.[0]}
            defaultValue={nilaiTeks("tautanInfo", event?.tautanInfo ?? "")}
            placeholder="https://contoh.id/acara"
            className="md:col-span-2"
          />

          <InputEvent
            nama="tanggalPelaksanaan"
            label="Tanggal Pelaksanaan"
            tipe="date"
            error={gagal?.galat?.tanggalPelaksanaan?.[0]}
            defaultValue={nilaiTeks("tanggalPelaksanaan", event?.tanggalPelaksanaan ?? "")}
          />

          <div className="grid grid-cols-2 gap-4">
            <InputEvent
              nama="waktuMulai"
              label="Jam Mulai"
              tipe="time"
              required={false}
              error={gagal?.galat?.waktuMulai?.[0]}
              defaultValue={nilaiTeks("waktuMulai", event?.waktuMulai ?? "")}
            />
            <InputEvent
              nama="waktuSelesai"
              label="Jam Selesai"
              tipe="time"
              required={false}
              error={gagal?.galat?.waktuSelesai?.[0]}
              defaultValue={nilaiTeks("waktuSelesai", event?.waktuSelesai ?? "")}
            />
          </div>

          <InputEvent
            nama="lokasi"
            label="Venue & Lokasi"
            maxLength={300}
            error={gagal?.galat?.lokasi?.[0]}
            defaultValue={nilaiTeks("lokasi", event?.lokasi ?? "")}
            placeholder="Contoh: JIExpo Kemayoran, Jakarta Pusat"
            className="md:col-span-2"
          />

          <div className="md:col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <ImageKitEventUpload
              ref={uploadRef}
              existingPoster={poster}
              onChange={handlePosterChange}
              disabled={sedangMenyimpan}
            />
          </div>
        </div>

        <div className="md:col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Deskripsi Event (opsional, maksimal 2000 karakter)
          </label>
          <Textarea
            name="deskripsi"
            defaultValue={nilaiTeks("deskripsi", event?.deskripsi ?? "")}
            maxLength={2000}
            placeholder="Tulis deskripsi event di sini..."
          />
        </div>

        <div className="flex items-center justify-end gap-4 border-t border-gray-200 pt-6">
          <StatusSelect
            defaultValue={nilaiTeks("statusEvent", event?.statusEvent ?? "draft")}
            error={gagal?.galat?.statusEvent?.[0]}
            className="w-64"
          />
          <Button type="submit" disabled={sedangMenyimpan || !formValid}>
            {sedangMenyimpan ? "Menyimpan…" : (event ? "Simpan Perubahan" : "Simpan Event")}
          </Button>
        </div>
      </form>

      {/* Dialog Konfirmasi Batal - muncul jika form dirty dan user klik Batal */}
      {showKonfirmasiBatal && (
        <div className="fixed inset-0 z-50 bg-background/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-200 bg-white">
              <h3 className="text-lg font-bold text-slate-800">Batalkan Perubahan?</h3>
            </div>
            <div className="px-6 py-4">
              <p className="text-slate-600">
                Perubahan yang Anda buat belum disimpan. Jika keluar sekarang, semua perubahan akan hilang.
              </p>
            </div>
            <div className="px-6 py-4 border-t border-slate-200 flex gap-3">
              <button
                type="button"
                onClick={() => setShowKonfirmasiBatal(false)}
                className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
              >
                Tetap Di Sini
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowKonfirmasiBatal(false);
                  window.location.href = `/admin/events?tab=${fromTab}`;
                }}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
              >
                Biarkan Hilang
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}