"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import {
  checkoutToko,
  type HasilCheckout,
} from "@/features/toko/actions/checkout";
import type { NilaiIsianCheckout } from "@/features/toko/validasi/checkout";

const KELAS_ISIAN =
  "w-full rounded-lg border border-(--hx-pastel) bg-white px-3 py-2 text-sm text-(--hx-ink) focus:border-(--hx-accent) focus:outline-none focus:ring-1 focus:ring-(--hx-accent) aria-invalid:border-red-500";

type FormCheckoutProps = {
  /** Isian awal dari profil: nama, telepon, dan alamat. */
  isianAwal: NilaiIsianCheckout;
  /** false jika ada produk yang ditandai di ringkasan; server tetap memeriksa ulang. */
  bolehBayar: boolean;
};

/**
 * Form penerima dan tombol Bayar di halaman checkout. Pesan error tampil per isian,
 * dan teks yang sudah diketik dikembalikan server saat gagal. Jika berhasil, pelanggan
 * dipindahkan ke halaman pembayaran Midtrans.
 */
export function FormCheckout({ isianAwal, bolehBayar }: FormCheckoutProps) {
  const [hasil, aksi, sedangMengirim] = useActionState<
    HasilCheckout | null,
    FormData
  >(async (sebelumnya, formData) => {
    const hasilBaru = await checkoutToko(sebelumnya, formData);
    if (hasilBaru.ok) window.location.assign(hasilBaru.redirectUrl);
    return hasilBaru;
  }, null);

  const gagal = hasil?.ok === false ? hasil : null;
  const nilai = gagal?.nilai ?? isianAwal;
  const galat = gagal?.galat ?? {};
  // Setelah berhasil, tombol tetap mati supaya pesanan tidak dibuat dua kali.
  const dialihkan = hasil?.ok === true;

  return (
    <section className="h-fit rounded-2xl border border-(--hx-pastel)/60 bg-white/80 p-6">
      <h2 className="text-lg font-semibold">Data Penerima</h2>
      <p className="mt-1 text-sm text-(--hx-ink-2)">
        Terisi dari profil Anda. Ubah jika pesanan dikirim ke orang atau alamat
        lain.
      </p>

      {/* noValidate: pesan error ditampilkan dari server, supaya bahasanya sama. */}
      <form action={aksi} noValidate className="mt-6 space-y-5">
        {gagal && <Alert varian="gagal">{gagal.pesan}</Alert>}
        {!bolehBayar && (
          <Alert varian="info">
            Selesaikan dulu produk yang ditandai merah di ringkasan pesanan
            lewat halaman keranjang.
          </Alert>
        )}

        <Field label="Nama penerima" error={galat.namaPenerima?.[0]}>
          <input
            name="namaPenerima"
            defaultValue={nilai.namaPenerima}
            maxLength={100}
            required
            className={KELAS_ISIAN}
          />
        </Field>

        <Field label="Telepon penerima" error={galat.telpPenerima?.[0]}>
          <input
            name="telpPenerima"
            type="tel"
            inputMode="tel"
            defaultValue={nilai.telpPenerima}
            required
            className={KELAS_ISIAN}
          />
        </Field>

        <Field label="Alamat pengiriman" error={galat.alamatPengiriman?.[0]}>
          <textarea
            name="alamatPengiriman"
            defaultValue={nilai.alamatPengiriman}
            rows={3}
            maxLength={200}
            required
            className={KELAS_ISIAN}
          />
        </Field>

        <Field label="Catatan (opsional)" error={galat.catatan?.[0]}>
          <textarea
            name="catatan"
            defaultValue={nilai.catatan}
            rows={3}
            maxLength={500}
            className={KELAS_ISIAN}
          />
        </Field>

        <button
          type="submit"
          className="hx-btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!bolehBayar || sedangMengirim || dialihkan}
        >
          {dialihkan
            ? "Membuka halaman pembayaran…"
            : sedangMengirim
              ? "Menyiapkan pembayaran…"
              : "Bayar"}
        </button>
        <Link href="/toko/keranjang" className="hx-btn-outline w-full">
          Kembali ke Keranjang
        </Link>
      </form>
    </section>
  );
}
