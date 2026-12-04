# Design token

Sumbernya `app/globals.css` dan `app/layout.tsx`. Jika token di sana berubah, perbarui file ini di PR yang sama.

## Warna tema

Didaftarkan ke Tailwind lewat `@theme inline`, jadi bisa dipakai sebagai kelas.

| Variabel CSS         | Nilai     | Kelas Tailwind                           | Keterangan                                    |
| -------------------- | --------- | ---------------------------------------- | --------------------------------------------- |
| `--color-waste`      | `#17afb0` | `bg-waste`, `text-waste`, `border-waste` | Warna utama tema                              |
| `--color-waste-dark` | `#118586` | `bg-waste-dark`, `hover:bg-waste-dark`   | Versi gelap warna utama, misalnya untuk hover |
| `--color-action`     | `#0f766e` | `bg-action`, `text-action` (baru)        | Warna aksi lebih gelap untuk latar tombol dan teks tautan (5,5:1 dengan teks putih). `waste` tetap untuk aksen dan dekorasi |
| `--background`       | `#f4f7fa` | `bg-background`                          | Latar                                         |
| `--foreground`       | `#171717` | `text-foreground`                        | Teks utama                                    |

Komponen umum di `components/ui/` memakai warna `waste` (lihat `components/ui/README.md`).

## Kontras warna (WCAG 2.2)

Semua teks minimal 4,5:1 (SC 1.4.3); garis tepi komponen minimal 3:1 terhadap latar (SC 1.4.11).

| Elemen | Latar | Teks | Rasio | Keterangan |
| ------ | ----- | ---- | ----- | ---------- |
| Garis isian (`border-gray-500`) | putih `#ffffff` | abu-abu gelap `#5f5f5f` | 4,8:1 | >= 3:1 lolos. `gray-200`/`gray-300`/`gray-400` tidak lolos (1,2–2,5:1) |
| Tombol utama (`bg-waste`) | `#17afb0` | putih | 2,7:1 | di bawah 4,5:1, jangan pakai teks putih langsung di atas waste |
| Tombol utama (ganti) | `#0f766e` | putih | 5,5:1 | pakai `--color-action` / `bg-action` untuk tombol aksi utama |
| Tombol edit (`bg-yellow-400`) | `#eab308` | `#111827` | 11,6:1 | lolos |
| Tombol bahaya (`bg-red-600`) | `#dc2626` | putih | 4,8:1 | lolos |
| Teks abu-abu kecil | — | `text-gray-500` | >= 4,5:1 | minimum teks abu-abu. `text-gray-400` dan `--hx-ink-3` hanya 2,5–2,7:1 |

`waste` (#17afb0) dengan teks putih hanya 2,7:1, padahal minimum teks adalah 4,5:1. `waste-dark` (#118586) masih 4,45:1, sedikit di bawah batas. Karena itu tambahkan token aksi yang lebih gelap (`#0f766e`, 5,5:1) di `app/globals.css` untuk latar tombol dan teks tautan; `waste` tetap dipakai aksen dan dekorasi.

## Font

Plus Jakarta Sans dimuat lewat `next/font/google` di `app/layout.tsx` dengan variabel `--font-plus-jakarta-sans`, lalu dipetakan ke `font-sans` dan `font-display`. Font ini sudah berlaku untuk seluruh halaman, jadi tidak perlu ditulis ulang di komponen.

## Token Helix Drift (`--hx-*`)

Token ini tidak didaftarkan ke Tailwind, sehingga dipakai lewat `var(--hx-…)`. Saat ini dipakai antara lain di `app/toko/` dan `app/admin/events/`. Latar `html` dan `body` memakai `--hx-canvas`.

| Variabel                          | Nilai                                                                         |
| --------------------------------- | ----------------------------------------------------------------------------- |
| `--hx-canvas`                     | `#f4f7fa`                                                                     |
| `--hx-sunk`                       | `#dde7f2`                                                                     |
| `--hx-pastel`                     | `#b9cde5`                                                                     |
| `--hx-pastel-deep`                | `#96b1d0`                                                                     |
| `--hx-ink`                        | `#1b2233`                                                                     |
| `--hx-ink-2`                      | `#5b6879`                                                                     |
| `--hx-ink-3`                      | `#93a0b2`                                                                     |
| `--hx-accent`                     | `#17afb0` (sama dengan `waste`)                                               |
| `--hx-accent-dark`                | `#118586` (sama dengan `waste-dark`)                                          |
| `--hx-ease`                       | `cubic-bezier(0.22, 1, 0.36, 1)`                                              |
| `--hx-rx`, `--hx-ry`, `--hx-fall` | `600`, `54`, `0.52`, dibaca animasi `components/event-slider/EventSlider.tsx` |
