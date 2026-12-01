# features/toko

Toko online WW. Produk dibeli dengan dua cara: lewat keranjang lalu checkout dan pembayaran Midtrans, atau lewat form permintaan (produk by request) tanpa pembayaran online. Pelanggan dan admin melihat riwayat pesanan dan permintaan. Ongkir dan pengiriman diatur WW di luar sistem.

## Peta file

Kode tugas mengikuti issue Tahap 3. Satu file dipegang pemilik kode tugasnya (`CONTRIBUTING.md` bagian 4.3).

| File                                                   | Isi                                                                                                                                                                          | Kode tugas |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `types.ts`                                             | `CARA_BELI`, `STATUS_TRANSAKSI`, dan `STATUS_PERMINTAAN` dengan tipe, `is…()`, dan `LABEL_…`; tipe tampilan per tabel                                                        | 3.1        |
| `actions/permintaan.ts`                                | Pelanggan mengajukan permintaan produk (3.6) dan membatalkannya selama status masih `baru` (3.7)                                                                             | 3.6, 3.7   |
| `validasi/permintaan.ts`                               | Skema Zod form permintaan: jumlah kg, nama dan telepon PIC, alamat, catatan (3.6), serta pembatalan oleh pelanggan (3.7)                                                     | 3.6, 3.7   |
| `queries/permintaan.ts`                                | Riwayat permintaan milik pelanggan, serta daftar dan detail permintaan untuk admin dengan filter status                                                                      | 3.7        |
| `actions/admin-permintaan.ts`                          | Admin mengubah status permintaan beserta catatan admin                                                                                                                       | 3.7        |
| `validasi/admin-permintaan.ts`                         | Skema Zod ubah status, catatan admin, filter status, dan ID permintaan di halaman admin                                                                                      | 3.7        |
| `actions/checkout.ts`                                  | `checkoutToko()`: satu perintah SQL mengosongkan keranjang, membuat transaksi dan detail dengan `harga_beli`, mengurangi stok, dan membuat `pembayaran_toko`. Lalu membuat transaksi Snap. Snap gagal → pesanan dibatalkan, stok dan isi keranjang dikembalikan | 3.8        |
| `validasi/checkout.ts`                                 | `skemaCheckout`: nama, telepon, alamat penerima (aturan dari `lib/validasi-profil.ts`) dan catatan opsional. `ISIAN_CHECKOUT`, `NilaiIsianCheckout`, `GalatIsianCheckout`    | 3.8        |
| `queries/checkout.ts`                                  | `getDataCheckout()`: isi keranjang dengan harga dan stok terkini, tanda produk yang belum bisa dibayar (`KendalaItemCheckout`), dan isian awal penerima dari profil. Akun selain `user` mendapat `bukan_pelanggan` | 3.8        |
| `queries/pesanan.ts`                                   | Riwayat pesanan milik pelanggan dan daftar pesanan admin dengan filter status                                                                                                | 3.9        |
| `validasi/pesanan.ts`                                  | Skema Zod filter status dan ID pesanan dari URL                                                                                                                              | 3.9        |
| `actions/admin-pesanan.ts`                             | Admin menandai pesanan `dibayar` sebagai `selesai`                                                                                                                           | 3.9        |
| `validasi/admin-pesanan.ts`                            | Skema Zod aksi tandai selesai                                                                                                                                                | 3.9        |
| `app/admin/produk/`                                    | Isian "Cara beli" di form admin produk. Isian-nya dipisah ke `components/admin/produk-isian.tsx`, form induk `components/admin/ProdukForm.tsx` | 3.6        |
| `app/toko/etalase-produk.tsx`, `app/toko/detail/[id]/` | Produk `permintaan` menampilkan penanda "Permintaan" di etalase dan form permintaan di detail produk, bukan tombol keranjang                                                     | 3.6        |
| `app/toko/keranjang/actions.ts`                        | `tambahKeKeranjang()` menolak produk `permintaan` di server                                                                                                                  | 3.6        |
| `app/toko/detail/[id]/_components/form-permintaan.tsx` | Form permintaan di detail produk: jumlah kg, nama/telepon/alamat PIC, catatan; terisi awal dari profil                                                                                   | 3.6        |
| `app/admin/permintaan-produk/`, `app/toko/permintaan/` | Halaman admin permintaan produk dan riwayat permintaan pelanggan                                                                                                             | 3.7        |
| `app/toko/checkout/`                                   | Halaman checkout: ringkasan keranjang dengan harga terkini dan keterangan ongkir di luar sistem (`_components/ringkasan-checkout.tsx`), form penerima dan tombol Bayar (`_components/form-checkout.tsx`), kerangka, dan `error.tsx` | 3.8        |
| `app/toko/keranjang/keranjang-client.tsx`              | Tombol Checkout mengarah ke `/toko/checkout`. Ongkir tidak dihitung, jadi Total = subtotal                                                                                   | 3.8        |
| `lib/pembayaran-toko.ts`                               | `buatPembayaranSnapToko()`, `batalkanTransaksiToko()`, dan `prosesNotifikasiToko()` untuk checkout dan webhook (lihat "Alur pembayaran pesanan")                              | 3.8        |
| `app/api/midtrans/notification/route.ts`               | Cabang `pembayaran_toko` memanggil `prosesNotifikasiToko()`. Kontraknya di `docs/api/midtrans.md`                                                                            | 3.8        |
| `app/toko/pesanan/`, `app/admin/pesanan-toko/`         | Riwayat pesanan pelanggan dan daftar pesanan admin                                                                                                                           | 3.9        |

`types.ts` berisi `CARA_BELI`, `STATUS_TRANSAKSI`, dan `STATUS_PERMINTAAN`, masing-masing dengan tipe, `LABEL_…`, dan pemeriksa `is…()` tanpa `as`. Tipe tampilannya `ProdukTampilan`, `TransaksiTampilan`, `DetailTransaksiTampilan`, dan `PermintaanProdukTampilan`, diturunkan dari skema: kolom `numeric` menjadi `number`, kolom status dan cara beli menjadi tipe sempitnya, dan `id_user` tidak ikut.

Menu Permintaan Produk dan Pesanan Toko di `app/admin/AdminNav.tsx` ditambahkan 3.10. Skema Zod untuk input lain ditaruh di `validasi/<nama>.ts` yang namanya sama dengan file `actions/` atau `queries/` pemakainya (`CONTRIBUTING.md` bagian 9.8).

## Tabel

Didefinisikan di `lib/db/schema-toko.ts` (3.1) dan diekspor ulang dari `lib/db/schema.ts`, jadi impor tetap dari `@/lib/db/schema`. `toko_mitra` dan `produk_toko` ada di file yang sama dan dijelaskan di `features/toko-mitra/README.md`. Tabel hanya diubah pemilik skema, sesuai `CONTRIBUTING.md` bagian 6.3. Nama constraint di bawah muncul di pesan error Postgres saat isian ditolak.

| Tabel                           | Aturan yang dijaga database                                                                                                                                                                                                                       |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `produk`                        | `cara_beli` berisi `keranjang` (bawaan) atau `permintaan` (`produk_cara_beli_valid`). `jumlah_stok` tidak boleh negatif (`produk_jumlah_stok_tidak_negatif`).                                                                                     |
| `foto_produk`                   | Tidak berubah. Ikut terhapus saat produknya dihapus.                                                                                                                                                                                              |
| `keranjang`, `detail_keranjang` | Satu keranjang per akun. Isi keranjang ikut terhapus saat produknya dihapus (`ON DELETE CASCADE` di `detail_keranjang_produk_id_produk_id_produk_fkey`, sejak 3.1).                                                                               |
| `transaksi`                     | `status` berisi `menunggu_bayar` (bawaan), `dibayar`, `selesai`, `kedaluwarsa`, atau `dibatalkan` (`transaksi_status_valid`). `total_harga`, `nama_penerima`, `telp_penerima`, `alamat_pengiriman`, dan kolom lama `metode_pembayaran` wajib. `catatan` boleh kosong. |
| `detail_transaksi`              | `harga_beli` wajib. Satu baris per produk per transaksi (`detail_transaksi_transaksi_produk_unique`).                                                                                                                                             |
| `pembayaran_toko`               | `order_id` unik (`pembayaran_toko_order_id_key`). `transaksi_id`, `jumlah`, `status_pembayaran`, dan `tanggal_kedaluwarsa` wajib. Tanpa CHECK dan tanpa nilai bawaan untuk `status_pembayaran`, sama dengan `pembayaran_event`.                  |
| `permintaan_produk`             | `status` berisi `baru` (bawaan), `diproses`, `selesai`, atau `dibatalkan` (`permintaan_produk_status_valid`). `jumlah_kg` lebih dari 0 (`permintaan_produk_jumlah_kg_positif`), `numeric(10,2)`. `nama_pic`, `telp_pic`, dan `alamat_pengiriman` wajib; `catatan` dan `catatan_admin` boleh kosong. |

Cara memakainya:

- Daftar cara beli dan status di `types.ts` harus sama dengan CHECK di skema. Mengubahnya berarti migrasi baru lewat pemilik skema.
- Kolom `numeric` (`harga_produk`, `total_harga`, `harga_beli`, `jumlah`, `jumlah_kg`) dikembalikan Drizzle sebagai string. Ubah dengan `Number(...)` (`CONTRIBUTING.md` bagian 9.2).
- `total_harga`, `harga_beli`, dan `pembayaran_toko.jumlah` dihitung di server dari harga di database, tidak pernah dari form (`CONTRIBUTING.md` bagian 9.7).
- Checkout mengurangi stok di perintah SQL yang sama dengan pembuatan transaksi. Stok yang kurang membuat `produk_jumlah_stok_tidak_negatif` menggagalkan seluruh perintah dengan kode `23514`. Kode itu juga dipakai CHECK lain, jadi tampilkan "Stok tidak cukup" hanya jika nama constraint di error sama dengan `produk_jumlah_stok_tidak_negatif`. Drizzle membungkus error driver dalam `DrizzleQueryError`, jadi `code` dan `constraint` ada di `error.cause`. Contoh membacanya tanpa `as` ada di `isStokTidakCukup()` di `actions/checkout.ts` (`instanceof DrizzleQueryError` dan `NeonDbError`).
- `metode_pembayaran` adalah kolom lama yang wajib diisi tanpa nilai bawaan. Checkout mengisinya `'midtrans'`.
- `pembayaran_toko.order_id` hanya unik di tabel ini. Webhook mencari `order_id` di beberapa tabel pembayaran, jadi awalannya harus berbeda dari `event-` dan `lang-` yang sudah dipakai. Checkout memakai `toko-<idUser>-<uuid>` (`AWALAN_ORDER_TOKO` di `lib/pembayaran-toko.ts`).
- Stok dikembalikan saat pembayaran kedaluwarsa, dibatalkan, atau ditolak hanya jika status masih `menunggu_bayar` (`UPDATE … WHERE status = 'menunggu_bayar'` di `batalkanTransaksiToko()`), supaya notifikasi ganda tidak mengembalikan stok dua kali.
- `permintaan_produk.diperbarui_pada` tidak diisi otomatis. Setiap `UPDATE` wajib menulis `diperbarui_pada = now()` sendiri. Perubahan status memakai satu `UPDATE … WHERE status IN (…) RETURNING` (`CONTRIBUTING.md` bagian 6.2).
- `jumlah_kg` dengan lebih dari dua angka di belakang koma dibulatkan Postgres, bukan ditolak. Isian `0.004` menjadi `0.00` lalu ditolak CHECK. Batas dua desimal tetap dicek skema Zod (3.6).
- Database tidak memeriksa apakah produk yang diminta aktif dan ber-`cara_beli = 'permintaan'`, atau apakah produk di keranjang ber-`cara_beli = 'keranjang'`. Keduanya dicek Server Action (3.6, 3.8).
- Menghapus produk ikut menghapus foto, isi keranjang, dan baris `produk_toko`-nya. Produk yang sudah punya permintaan atau transaksi tidak bisa dihapus, karena `permintaan_produk` dan `detail_transaksi` merujuk `produk` tanpa cascade supaya riwayatnya tetap ada. `DELETE` produk seperti itu gagal dengan kode `23503`.

## Alur pembayaran pesanan

Dibangun di 3.8. Checkout dan webhook sama-sama memakai `lib/pembayaran-toko.ts`, karena fungsi di `actions/` (`"use server"`) bisa dipanggil langsung dari browser.

| Kejadian                                                | `transaksi.status`                 | `pembayaran_toko.status_pembayaran` | Stok             | Isi keranjang     |
| ------------------------------------------------------- | ---------------------------------- | ----------------------------------- | ---------------- | ----------------- |
| Bayar ditekan (`checkoutToko()`)                        | `menunggu_bayar`                   | `pending`                           | dikurangi        | dikosongkan       |
| Snap gagal dibuat, atau total tidak bulat               | `menunggu_bayar` → `dibatalkan`    | `pending` → `gagal`                 | dikembalikan     | dikembalikan      |
| Notifikasi `settlement`, atau `capture` + `accept`      | `menunggu_bayar` → `dibayar`       | `pending` → `berhasil`              | tetap            | tetap kosong      |
| Notifikasi `expire`                                     | `menunggu_bayar` → `kedaluwarsa`   | `pending` → `kedaluwarsa`           | dikembalikan     | tetap kosong      |
| Notifikasi `cancel` / `deny`                            | `menunggu_bayar` → `dibatalkan`    | `pending` → `dibatalkan` / `ditolak` | dikembalikan    | tetap kosong      |

- Batas waktu bayar 6 jam (`MENIT_KEDALUWARSA_TOKO`), dipakai untuk `expiry` Snap dan `pembayaran_toko.tanggal_kedaluwarsa`.
- Nominal Snap = `transaksi.total_harga` = `pembayaran_toko.jumlah`, dikirim sebagai satu item "Pesanan toko WW #<id>". Webhook menolak notifikasi yang `gross_amount`-nya berbeda.
- `pembayaran_toko.redirect_url` diisi setelah Snap berhasil dibuat, untuk membuka lagi pembayaran yang belum selesai.
- Pembayaran yang berhasil untuk pesanan yang sudah dibatalkan (misalnya kartu ditolak lalu pelanggan berhasil membayar dengan cara lain) tidak mengubah apa pun. Server mencatat `console.error` supaya admin mengembalikan uangnya.
- **Keterbatasan:** jika pelanggan menutup halaman Snap tanpa memilih metode bayar, Midtrans tidak membuat transaksi dan tidak mengirim notifikasi `expire`. Transaksinya tetap `menunggu_bayar` dan stoknya tertahan. Belum ada pembatalan otomatis atau oleh admin untuk keadaan ini.

## Yang dipakai dari luar fitur ini

- `requireLogin()` dan `requireAdmin()` dari `lib/`.
- `getMidtransSnap()` dari `lib/midtrans.ts`, lewat `lib/pembayaran-toko.ts`. Alur pembayarannya mengikuti pola `features/langganan/actions/pembayaran.ts` (order ID, verifikasi ke Midtrans, `gross_amount`), tanpa mengimpor dari fitur itu.
- `validasiNamaPelanggan()`, `validasiNomorTelp()`, dan `validasiAlamat()` dari `lib/validasi-profil.ts` untuk form penerima.
- `formatRupiah()` dari `lib/format-angka.ts` dan `GambarProduk` dari `components/GambarProduk.tsx`.
- Komponen umum dari `components/ui/`.

## Catatan antar-tugas

Catatan untuk tugas lain yang belum di-merge. Format entri dan cara menulisnya ada di `CONTRIBUTING.md` bagian 4.7. Hapus entri di PR yang mengerjakannya.

- **Untuk 3.9 (#178, @jodi240506), dari 3.8 (#177):** ganti tujuan kembali dari Snap
  (`callbacks` `finish`, `unfinish`, `error`) dari `/toko` ke `/toko/pesanan` di
  `buatPembayaranSnapToko()`, `lib/pembayaran-toko.ts`, pada penanda `TUGAS 3.9 (#178)`.
  URL Snap pesanan yang belum dibayar sudah tersimpan di `pembayaran_toko.redirect_url`, jadi
  riwayat pesanan bisa menampilkan "Lanjutkan pembayaran" untuk transaksi `menunggu_bayar`
  yang `tanggal_kedaluwarsa`-nya belum lewat, tanpa mengubah checkout.
