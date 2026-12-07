# components/ui

Komponen tampilan umum yang dipakai lintas fitur: tombol, badge, kartu, isian form, dan pesan. Aturan lengkapnya ada di `CONTRIBUTING.md` bagian 4.

## Aturan

- **Tanpa logika bisnis.** Komponen di sini tidak tahu apa pun soal langganan, event, atau tabel database. Semua data masuk lewat props.
- **Tidak memanggil database, `auth()`, atau `fetch`.**
- **Tanpa `"use client"`**, kecuali komponen itu sendiri memakai state atau event handler internal. Komponen tanpa `"use client"` bisa dipakai di Server Component maupun Client Component. Input dan Select tidak pakai `"use client"` (React 19 meneruskan ref sebagai props).
- **Props bertipe jelas.** Untuk elemen HTML, perluas tipe bawaannya (`ButtonHTMLAttributes`, `InputHTMLAttributes`, `SelectHTMLAttributes`, `TextareaHTMLAttributes`) supaya atribut seperti `disabled` dan `aria-*` tetap bisa dipakai.
- **Satu kelas isian bersama (`KELAS_ISIAN`).** Input, Select, dan Textarea memakai `KELAS_ISIAN` yang sama yang diekspor dari `input.tsx`: garis tepi `border-gray-500` (>= 3:1 WCAG SC 1.4.11 di latar putih), fokus garis berganti warna aksen dengan ring terlihat, isian salah bergaris merah (dikaitkan `aria-invalid` dan pesan di `Field`), dan disabled/readOnly berlatar abu-abu muda. Jangan menimpa `KELAS_ISIAN` dengan `border-gray-200` atau `border-gray-300` (kontras < 3:1).
- **Gaya mengikuti tampilan yang sudah ada.** Pakai Tailwind dengan warna tema `waste` (`bg-waste`, `text-waste`, `hover:bg-waste-dark`) dari `app/globals.css`. Warna aksi lebih gelap `--color-action` (`#0f766e`, 5,5:1 dengan teks putih) untuk latar tombol aksi dan teks tautan. Font sudah diatur di `body`, jadi tidak perlu ditulis ulang.
- **Satu komponen utama per file**, nama file huruf kecil dengan tanda hubung (`button.tsx`), nama komponen PascalCase (`Button`), dan maksimal 300 baris.
- **Setiap komponen yang di-export diberi komentar singkat** dengan format `/** … */` tentang kegunaannya dan perilaku bawaan yang perlu diketahui pemakainya (`CONTRIBUTING.md` bagian 9.9).
- Sebelum membuat komponen baru, cek dulu yang sudah ada di folder ini dan di tabel `CONTRIBUTING.md` bagian 9.1.

## Aturan tampilan

| Aturan                     | Nilai                                  | Keterangan                                                                                   |
| -------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------- |
| Garis tepi isian           | `border-gray-500`                      | >= 3:1 terhadap latar putih (WCAG SC 1.4.11). `gray-200`, `gray-300`, `gray-400` tidak lolos |
| Fokus isian                | garis warna aksen + ring               | `focus:border-(--hx-accent)` + `focus:ring-2 focus:ring-(--hx-accent)`                       |
| Isian salah                | garis merah + `aria-invalid`           | `aria-invalid:border-red-500`, pesan error dari `Field`                                      |
| Disabled isian             | latar abu-abu muda                     | `disabled:bg-gray-100`, `disabled:text-gray-500`, `disabled:opacity-100`                     |
| Teks abu-abu kecil minimum | `text-gray-500`                        | `text-gray-400` dan `--hx-ink-3` hanya 2,5–2,7:1, di bawah 4,5:1                             |
| Warna aksi tombol / tautan | `--color-action` = `#0f766e`           | 5,5:1 dengan teks putih. `waste` tetap untuk aksen dan dekorasi                              |
| Varian utama               | `bg-action text-white` (5,5:1)         | simpan, tambah, kirim, bayar                                                                 |
| Varian edit                | `bg-yellow-400 text-gray-900` (11,6:1) | ubah                                                                                         |
| Varian bahaya              | `bg-red-600 text-white` (4,8:1)        | hapus, tolak, batalkan, nonaktifkan                                                          |
| Varian garis               | `border border-waste text-waste`       | batal, kembali, aksi kedua                                                                   |

## Kerangka

```tsx
// components/ui/button.tsx
import type { ButtonHTMLAttributes } from "react";

type Varian = "utama" | "garis" | "edit" | "bahaya";

const KELAS_VARIAN: Record<Varian, string> = {
  utama: "bg-waste text-white hover:bg-waste-dark",
  garis: "border border-waste text-waste hover:bg-waste/10",
  edit: "bg-yellow-400 text-gray-900 hover:bg-yellow-300",
  bahaya: "bg-red-600 text-white hover:bg-red-700",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  varian?: Varian;
};

/** Tombol umum bergaya tema waste. Bawaan type="button" supaya tidak mengirim form tanpa sengaja. */
export function Button({
  varian = "utama",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${KELAS_VARIAN[varian]} ${className}`.trim()}
      {...props}
    />
  );
}
```

## Daftar komponen

Perbarui tabel ini setiap kali menambah atau mengubah komponen di folder ini (`CONTRIBUTING.md` bagian 4.6).

| Komponen           | File                    | Varian / props penting                                                                                                                                                                          | Perilaku bawaan                                                                                                                                                                                      |
| ------------------ | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`           | `button.tsx`            | `varian`: `utama` (bawaan), `garis`, `edit`, `bahaya`. Semua atribut `<button>`                                                                                                                 | `type="button"` supaya tidak mengirim form tanpa sengaja. Untuk tombol kirim, tulis `type="submit"`                                                                                                  |
| `Badge`            | `badge.tsx`             | `varian`: `netral` (bawaan), `sukses`, `peringatan`, `bahaya`                                                                                                                                   | Label kecil berbentuk pil. Pemetaan status ke varian dilakukan pemanggil                                                                                                                             |
| `Card`             | `card.tsx`              | Semua atribut `<div>`                                                                                                                                                                           | Wadah dengan border, latar putih, sudut membulat                                                                                                                                                     |
| `Field`            | `field.tsx`             | `label`, `error`, satu elemen isian sebagai `children`                                                                                                                                          | Memasang `id`, `htmlFor`, `aria-invalid`, dan `aria-describedby` ke isian. Pesan `error` tampil di bawah                                                                                             |
| `Alert`            | `alert.tsx`             | `varian`: `info` (bawaan), `sukses`, `gagal`. Semua atribut `<div>`                                                                                                                             | `role="alert"` untuk `gagal`, `role="status"` untuk varian lain                                                                                                                                      |
| `DialogKonfirmasi` | `dialog-konfirmasi.tsx` | `judul`, `children` (pertanyaan), `peringatan` (teks merah, opsional), `labelKonfirmasi`, `labelBatal` (bawaan "Batal"), `varian`: `bahaya` (bawaan, merah), `utama`; `onKonfirmasi`, `onBatal` | Pengganti `window.confirm`. Modal `<dialog>` bawaan browser yang tampil selama dirender: fokus tertahan di dialog, Esc sama dengan Batal. Pemanggil yang menyimpan isian dan menjalankan aksinya     |
| `ZonaUnggah`       | `zona-unggah.tsx`       | `teksUtama`, `teksKeterangan`, `onFiles`, `multiple`, `disabled`, `pesanError`, `onTutupError`                                                                                                  | Kotak seret-lepas dan pemilih file JPG, PNG, WEBP, beserta pesan error validasi di bawahnya. Hanya menyerahkan `FileList`; cek file dengan `cekFileGambar()` (`lib/unggah-imagekit.ts`) di pemanggil |
| `AntreanUnggah`    | `antrean-unggah.tsx`    | `items` (`ItemAntreanUnggah[]`), `onBatal`, `gridClassName`. Fungsi `ubahItemAntrean()` untuk mengubah satu item di state                                                                       | Daftar "Proses Upload": kompres, progres unggah, atau pesan gagal per file. Tidak tampil jika kosong. Tombol ✕ hanya menghapus item dari daftar                                                      |
| `KartuFoto`        | `kartu-foto.tsx`        | `src`, `alt`, `utama`, `bisaKiri`, `bisaKanan`, `disabled`, `onKiri`, `onKanan`, `onJadikanUtama`, `onHapus`                                                                                    | Kartu foto persegi dengan label "Foto Utama", tombol geser, "Jadikan Utama" (tidak tampil untuk foto utama), dan hapus. Memakai `<img>` karena `src` bisa berupa URL `blob:` preview                 |
| `Input`            | `input.tsx`             | `className`, semua atribut `<input>`                                                                                                                                                            | Memakai `KELAS_ISIAN` bersama. Tanpa `"use client"`                                                                                                                                                  |
| `Select`           | `select.tsx`            | `className`, semua atribut `<select>`                                                                                                                                                           | Memakai `KELAS_ISIAN` bersama. Tanpa `"use client"`                                                                                                                                                  |
| `Textarea`         | `textarea.tsx`          | `className`, semua atribut `<textarea>`                                                                                                                                                         | Memakai `KELAS_ISIAN` bersama. Tanpa `"use client"` dan `forwardRef` (React 19)                                                                                                                      |

Format harga Rupiah ada di `formatRupiah()` (`lib/format-angka.ts`), bukan di folder ini.
