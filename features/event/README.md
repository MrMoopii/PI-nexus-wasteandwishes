# features/event

Event pihak lain yang dihadiri WW sebagai narasumber, peserta, atau mitra. Event hanya informasi: tidak ada pendaftaran dan pembayaran, dan halaman publiknya bisa dibuka tanpa login.

## Peta file

Kode tugas mengikuti issue Tahap 3. Satu file dipegang pemilik kode tugasnya (`CONTRIBUTING.md` bagian 4.3).

| File                       | Isi                                                                                                                                      | Kode tugas |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `types.ts`                 | `PERAN_WW` dengan `PeranWw`, `isPeranWw()`, dan `LABEL_PERAN_WW`; tipe tampilan `EventTampilan`                                          | 3.1        |
| `queries/publik.ts`        | `getEventPublik()` dan `getEventDetailPublik()` untuk publik tanpa login: hanya status yang boleh tampil (bukan `draft`/`hidden`), yang akan datang lebih dulu | 3.2        |
| `validasi/publik.ts`       | Skema Zod `skemaIdEventPublik` untuk ID event dari URL `/event/detail/[id]`                                                             | 3.2        |
| `aturan.ts`                | Fungsi murni status event: `statusAkhirEvent()`, `eventYangStatusnyaBerubah()`, dan `eventSudahLewat()`                                   | 3.3        |
| `queries/admin.ts`         | `getDaftarEventAdmin()` dan `getEventAdmin(id)` untuk halaman admin, dengan `requireAdmin()` di awal                                     | 3.3        |
| `actions/admin.ts`         | `tambahEvent()` dan `ubahEvent()`, dengan `requireAdmin()` di awal dan `safeParse` skema Zod | 3.3        |
| `actions/status.ts`        | `hapusEvent()` (hanya event berstatus "lalu"), `arsipEvent()` (hanya aktif/draft), `aktifkanEvent()` (hanya draft/lalu), dan `keDraftEvent()` (hanya aktif/lalu), dengan `requireAdmin()` di awal dan `safeParse` skema Zod | 3.3        |
| `validasi/admin.ts`        | Skema Zod form event admin: penyelenggara dan peran WW wajib, tautan info opsional dan harus `https://`, deskripsi opsional (max 2000) | 3.3        |
| `app/event/`               | Halaman publik daftar dan detail event, tanpa tombol daftar atau bayar. `/event/checkout/*` dan `/event/bukti/*` dialihkan ke `/event`  | 3.2        |
| `app/admin/events/`        | Form tambah dan ubah event di `_components/form-event.tsx` dengan isian penyelenggara, peran WW (dropdown + custom), tautan info, dan deskripsi. Daftar event menampilkan penyelenggara dan peran WW lewat `_components/kartu-event.tsx`. Tombol hapus event (hanya tab ARSIP) di `_components/tombol-hapus-event.tsx`. Tombol aktifkan event (tab Draft dan ARSIP) di `_components/tombol-aktifkan-event.tsx`. Tombol ke draft event (tab Aktif) di `_components/tombol-ke-draft-event.tsx`. | 3.3        |
| `app/admin/peserta-event/` | `page.tsx` dan `[id]/page.tsx` dialihkan ke `/admin/events`, dan `actions.ts` menolak setiap panggilan. Data pendaftaran lama tidak dihapus | 3.3        |

`types.ts` berisi `PERAN_WW` beserta tipe, `LABEL_PERAN_WW`, dan pemeriksa `isPeranWw()` tanpa `as`. Tipe tampilannya `EventTampilan`, diturunkan dari skema: `peran_ww` menjadi `PeranWw | null`, sedangkan `kuota_peserta`, `biaya_event`, dan `gambar_file_id` tidak ikut.

`aturan.ts` berisi aturan status event yang dipakai bersama oleh daftar admin dan Server Action admin, jadi perhitungan "event sudah lewat" hanya ditulis satu kali. `queries/admin.ts` mengembalikan `EventTampilan` untuk halaman admin, dan `actions/admin.ts` mengembalikan `HasilAksiEvent` untuk `useActionState` di `app/admin/events/_components/form-event.tsx`.

Kuota peserta dan biaya event tidak lagi ada di form admin (3.3). Keduanya tidak ditulis Server Action, jadi nilai lama di database tetap utuh dan ikut terbaca di halaman detail publik sebagai data lama.

Deskripsi event diizinkan opsional (max 2000 karakter), dimasukkan melalui form admin, dan disimpan sebagai `null` jika kosong. Data lama tanpa deskripsi tetap terbaca dan ditampilkan.

Di luar folder ini, 3.2 menghapus `/event` dari daftar halaman wajib login di `auth.config.ts` dan menampilkan menu Event serta Toko Terdekat tanpa login di `components/header/Header.tsx`. Menu admin diatur 3.10 di `app/admin/AdminNav.tsx`.

Skema Zod untuk input lain ditaruh di `validasi/<nama>.ts` yang namanya sama dengan file `actions/` atau `queries/` pemakainya (`CONTRIBUTING.md` bagian 9.8).

## Tabel

Didefinisikan di `lib/db/schema-event.ts` (3.1) dan diekspor ulang dari `lib/db/schema.ts`, jadi impor tetap dari `@/lib/db/schema`. Tabel hanya diubah pemilik skema, sesuai `CONTRIBUTING.md` bagian 6.3. Nama constraint di bawah muncul di pesan error Postgres saat isian ditolak.

| Tabel                                   | Aturan yang dijaga database                                                                                                                  |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `events`                                | `peran_ww` berisi `narasumber`, `peserta`, atau `mitra` (`events_peran_ww_valid`). `penyelenggara`, `peran_ww`, dan `tautan_info` boleh kosong. |
| `pendaftaran_event`, `pembayaran_event` | Tidak berubah. Dibiarkan sampai rilis karena masih berisi data alur lama.                                                                    |

## Yang dipakai dari luar fitur ini

- `requireAdmin()` dari `lib/require-admin.ts` untuk aksi admin.
- `components/GambarEvent.tsx` untuk poster dari URL database (`CONTRIBUTING.md` bagian 8 no. 6).
- `components/admin/ImageKitEventUpload.tsx` untuk mengunggah poster. File ini sudah 601 baris, jadi tidak boleh bertambah panjang.

## Catatan antar-tugas

Catatan untuk tugas lain yang belum di-merge. Format entri dan cara menulisnya ada di `CONTRIBUTING.md` bagian 4.7. Hapus entri di PR yang mengerjakannya.

Catatan 3.3:
- Status event tidak lagi diubah otomatis saat penyimpanan (tambah/ubah).
- Poster lama dihapus setelah penyimpanan berhasil menggunakan `deleteImageKitFile()`.
- Deskripsi event opsional maksimal 2000 karakter.
- Tab "ARSIP" diadmin menampilkan event yang statusnya "lalu" (diarsipkan admin) atau event yang tanggal pelaksanaannya sudah lewat menurut WIB, agar event diarsipkan tapi masih di masa depan tidak hilang dari daftar (mengatasi issue #193, kode tugas 3.3).
- Tombol Simpan Event di halaman tambah/ubah dinonaktifkan sampai semua isian wajib terpenuhi (native constraint validation), TUGAS 3.3 (#191).
- Label opsi status event di form edit diubah dari "Lalu / Berakhir" menjadi "Arsip / Berakhir" (nilai `lalu` tidak berubah).

Belum ada.