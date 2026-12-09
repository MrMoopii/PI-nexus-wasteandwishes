# features/langganan

Alur langganan baru: pengajuan oleh pelanggan, review dan penawaran harga oleh admin, negosiasi, pengaktifan pembayaran, lalu pembayaran lewat Midtrans. Aturan bisnisnya ada di `CONTRIBUTING.md` bagian 9.7.

## Peta file

Kode tugas mengikuti rencana kerja tim. Satu file dipegang pemilik kode tugasnya (`CONTRIBUTING.md` bagian 4.3).

| File                                                               | Isi                                                                                   | Kode tugas |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------- | ---------- |
| `types.ts`                                                         | Daftar status pengajuan, tipe data untuk tampilan, `LABEL_STATUS_PENGAJUAN` (label status untuk tampilan, ditambahkan di 1.1)                                     | 0.2, 1.1        |
| `aturan.ts`                                                        | Transisi status yang diizinkan, `bolehBayar()`                                        | 0.2        |
| `queries/pelanggan.ts`                                             | `getPengajuanSaya()`: pengajuan terbaru milik pelanggan yang login. `getAkunLanggananSaya()`: syarat boleh mengajukan (peran `user`, profil lengkap), isian awal dari profil, dan keadaan langganan yang sudah dibayar | 1.1        |
| `actions/pelanggan.ts`                                             | `kirimPengajuan()` dan `batalkanPengajuan()` untuk `useActionState` (1.1)             | 1.1        |
| `actions/negosiasi.ts`                                             | `setujuiPenawaran()`, `tawarHarga()`, `kirimPesan()` untuk pelanggan negosiasi; tipe `HasilNegosiasi`. Gagal jika status sudah berubah atau bukan milik akun (1.3)     | 1.3        |
| `validasi/pelanggan.ts`                                            | `skemaPengajuan` dan `skemaBatalPengajuan` (1.1)                                      | 1.1        |
| `validasi/negosiasi.ts`                                            | `skemaIdPengajuan`, `skemaTawarHarga`, `skemaKirimPesan` untuk negosiasi pelanggan (1.3) | 1.3        |
| `queries/negosiasi.ts`                                             | `getRiwayatPesanNegosiasi(idPengajuan)`: riwayat pesan negosiasi pengajuan milik pelanggan, null jika bukan milik akun atau belum login (1.3) | 1.3        |
| `queries/admin.ts`                                                 | Daftar pengajuan per status, jumlah yang menunggu admin, detail pengajuan (1.4). `getPesanNegosiasi()`: riwayat pesan satu pengajuan, urut dari yang terlama, berbentuk `PesanNegosiasiTampilan` (1.5) | 1.4, 1.5   |
| `actions/admin.ts`                                                 | Aksi admin yang menulis pesan: `kirimPenawaran()` (syarat di pengajuan, harga sebagai pesan admin dengan `harga_usulan`, tanpa `harga_final`) dan `kirimPesan()`. Status dan pesan ditulis dalam satu perintah `WITH … UPDATE … INSERT`. Juga tipe `HasilAksiAdmin` dan `HasilKirimPenawaran` | 1.5        |
| `actions/admin-status.ts`                                          | Aksi admin yang hanya mengubah status: `terimaTawaran()` (`harga_final` dari tawaran pelanggan terakhir, hanya jika tawaran yang tampil masih yang terakhir), `aktifkanPembayaran()`, `tolakPengajuan()` | 1.5        |
| `validasi/admin.ts`                                                | Filter status dan ID halaman admin (1.4). `skemaPenawaran`, `skemaTerimaTawaran`, `skemaAktifkanPembayaran`, `skemaTolak`, `skemaPesanAdmin` untuk kedua file actions admin (1.5) | 1.4, 1.5   |
| `queries/pembayaran.ts`                                            | `getPengajuanSiapBayar()`: pengajuan `siap_bayar` milik pelanggan yang login beserta harga finalnya, untuk tombol bayar | 1.6        |
| `actions/pembayaran.ts`                                            | `mulaiPembayaranLangganan()`: mulai pembayaran Midtrans dari harga final, dan mencatat `pengajuan_id` (pengajuan yang dibayar) di baris pembayaran `pending` (2.8). Menggantikan `app/langganan/actions.ts`, yang tidak dipakai lagi dan dihapus di PR tersendiri | 1.6, 2.8   |
| `validasi/pembayaran.ts`                                           | Skema Zod ID pengajuan yang dibayar, body notifikasi Midtrans, dan data transaksi hasil verifikasi Midtrans | 1.6        |
| `app/langganan/payment-button.tsx`                                 | Tombol bayar (klien), props `idPengajuan` dan `hargaFinal`                            | 1.6        |
| `app/api/midtrans/notification/route.ts`                           | Webhook Midtrans. Saat pembayaran berhasil, juga mengisi `data_langganan.pengajuan_id` (2.8). Kontraknya di `docs/api/midtrans.md` | 1.6, 2.8   |
| `components/`                                                      | Hanya menerima props, tanpa query atau action, dan tidak bergantung pada peran. `badge-status-pengajuan.tsx`: `BadgeStatusPengajuan({ status })`, label dari `LABEL_STATUS_PENGAJUAN`. `kartu-penawaran.tsx`: `KartuPenawaran({ harga, hariPengambilan, jamMulai, jamSelesai, jumlahEmber, aksi? })`, `harga` dipilih pemanggil (harga usulan admin terakhir atau `harga_final`), `aksi` tempat tombol Setujui dan Tawar. `riwayat-negosiasi.tsx`: `RiwayatNegosiasi({ daftarPesan, namaPengirim })`, diurutkan dari yang terlama, `namaPengirim` diisi halaman pemakai | 1.2        |
| `app/langganan/_components/negosiasi-pelanggan.tsx`                | `NegosiasiPelanggan` (klien): tanda "Perlu tindakan Anda" saat ditawarkan, tombol Setujui dan form Tawar di kartu penawaran, form pesan tanpa harga, dan riwayat; aksi dari `actions/negosiasi.ts` (1.3) | 1.3        |
| `app/langganan/` dan `app/langganan/_components/`                  | Halaman pelanggan: `page.tsx` (mengambil riwayat negosiasi), `error.tsx`, `form-pengajuan`, `status-pengajuan` (memasang `NegosiasiPelanggan`), `rincian-pengajuan`, `tombol-batal`, `keadaan-langganan`, `kerangka-langganan`. Tombol bayar (`payment-button.tsx`, 1.6) dipasang di `status-pengajuan.tsx` dari data `getPengajuanSaya()` | 1.1, 1.3, 1.6 |
| `app/admin/langganan/` dan `app/admin/langganan/[id]/_components/` | Halaman admin: daftar dan detail (1.4). Di detail, `panel-aksi` menampilkan harga terakhir kedua pihak dan aksi yang diizinkan status: `form-penawaran`, `tombol-status` (terima tawaran, aktifkan pembayaran), `form-pesan`, `form-tolak` (1.5). Isian memakai `Input`/`Select`/`Textarea` di `Field`; tolak dan perubahan status memakai `DialogKonfirmasi`; tab aktif memakai warna aksi (4.8) | 1.4, 1.5, 4.8   |

Tabel langganan (`pengajuan_langganan`, `pesan_negosiasi`, `data_langganan`, `pembayaran_langganan`) didefinisikan di `lib/db/schema-langganan.ts` dan diekspor ulang dari `lib/db/schema.ts`, jadi impor tetap dari `@/lib/db/schema`. Tabel dan migrasinya hanya diubah pemilik skema (kode tugas 0.2 dan 2.8), sesuai `CONTRIBUTING.md` bagian 6.3.

## Memasang tombol bayar

Tombol bayar hanya dipasang untuk pengajuan yang `bolehBayar(status)`. Jumlah yang ditagih tetap dihitung ulang di Server Action dari `harga_final`, jadi `hargaFinal` di props hanya label.

```tsx
import PaymentButton from "@/app/langganan/payment-button";
import { getPengajuanSiapBayar } from "@/features/langganan/queries/pembayaran";

const siapBayar = await getPengajuanSiapBayar();

{
  siapBayar && (
    <PaymentButton
      idPengajuan={siapBayar.idPengajuan}
      hargaFinal={siapBayar.hargaFinal}
    />
  );
}
```

Halaman yang sudah membaca pengajuan lewat `getPengajuanSaya()` boleh memakai datanya langsung: `bolehBayar(pengajuan.status) && pengajuan.hargaFinal !== null`.

## Penunjuk kesepakatan (2.8)

`data_langganan.pengajuan_id` menunjuk kesepakatan yang berlaku, yaitu pengajuan yang terakhir dibayar pelanggan. Isi kesepakatan (pola hari, jam, jumlah ember, instansi, harga) tetap di `pengajuan_langganan` dan tidak disalin ke `data_langganan` (`CONTRIBUTING.md` bagian 9.7).

| Kolom                               | Diisi oleh                                                              | Dijaga database                                                                                       |
| ----------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `pembayaran_langganan.pengajuan_id` | `mulaiPembayaranLangganan()` saat checkout: pengajuan yang dibayar      | `pembayaran_langganan_pengajuan_id_fkey`: pengajuan harus ada                                         |
| `data_langganan.pengajuan_id`       | Webhook Midtrans saat pembayaran berhasil, di perintah `WITH` yang sama | `data_langganan_pengajuan_user_fkey`: gabungan (`pengajuan_id`, `id_user`), jadi milik pelanggan yang sama |

- Checkout yang belum dibayar tidak mengubah penunjuk, dan perpanjangan dengan kesepakatan yang sama tidak mengubah nilainya.
- Pembayaran tanpa `pengajuan_id` (checkout sebelum 2.8) tidak mengosongkan penunjuk yang sudah ada, karena webhook memakai `COALESCE`.
- Langganan `dihentikan` tidak diubah webhook, termasuk penunjuknya.
- Baris dari sebelum 2.8 dibiarkan kosong (keputusan 26 Nov 2026). Pelanggan aktif dengan penunjuk kosong diperlakukan sebagai pelanggan tanpa kesepakatan.
- Pengajuan yang dirujuk penunjuk atau pembayaran tidak bisa dihapus. Skrip pembersih data uji menghapus baris `data_langganan` sebelum pengajuannya.

Membaca kesepakatan pelanggan aktif, misalnya pola harinya:

```ts
const daftar = await getDb()
  .select({
    idUser: dataLangganan.userId,
    hariPengambilan: pengajuanLangganan.hariPengambilan,
  })
  .from(dataLangganan)
  .leftJoin(
    pengajuanLangganan,
    and(
      eq(pengajuanLangganan.idUser, dataLangganan.userId),
      eq(pengajuanLangganan.idPengajuan, dataLangganan.pengajuanId),
    ),
  )
  .where(kondisiLanggananAktif());
```

Pola ini dipakai pembuatan ulang jadwal saat pola diubah (2.2, 2.7), tracker (2.4), dan halaman jadwal pelanggan (2.7) di `features/kunjungan/`. Kunjungan menyimpan `pengajuan_id`-nya sendiri saat dibuat, jadi laporan bulanan (2.5) dan kunjungan pengganti (2.6) membaca kesepakatan dari kunjungan itu.

## Yang dipakai dari luar fitur ini

- `requireLogin()` dan `requireAdmin()` dari `lib/`.
- `kondisiLanggananAktif()` dan `keadaanLangganan()` dari `lib/langganan.ts` untuk keadaan langganan yang sudah dibayar.
- `getMidtransSnap()` dari `lib/midtrans.ts`.
- Komponen umum dari `components/ui/`.

Halaman lama pembuatan jadwal pelanggan (`/langganan/buat-jadwal-rutin` dan `/langganan/buat-jadwal-janjian`, 1.7) dihapus di 4.4. Pelanggan tidak lagi membuat jadwal sendiri; jadwal hanya ditentukan WW. Kedua URL itu dialihkan ke `/langganan` lewat `next.config.ts`.

## Catatan antar-tugas

Catatan untuk tugas lain yang belum di-merge. Format entri dan cara menulisnya ada di `CONTRIBUTING.md` bagian 4.7. Hapus entri di PR yang mengerjakannya.

Belum ada.
