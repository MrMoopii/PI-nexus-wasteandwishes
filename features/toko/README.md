# features/toko

Toko online WW. Produk dibeli dengan dua cara: lewat keranjang lalu checkout dan pembayaran Midtrans, atau lewat form permintaan (produk by request) tanpa pembayaran online. Pelanggan dan admin melihat riwayat pesanan dan permintaan. Ongkir dan pengiriman diatur WW di luar sistem.

## Peta file

Kode tugas mengikuti issue Tahap 3. Satu file dipegang pemilik kode tugasnya (`CONTRIBUTING.md` bagian 4.3).

| File                                                   | Isi                                                                                                                                                                          | Kode tugas |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `types.ts`                                             | `CARA_BELI`, `STATUS_TRANSAKSI`, dan `STATUS_PERMINTAAN` dengan tipe, `is…()`, dan `LABEL_…`; tipe tampilan per tabel; `KendalaProduk` (3.13)                                | 3.1, 3.13  |
| `aturan.ts`                                            | `STATUS_PERMINTAAN_TUJUAN`, `statusTujuanDari()`, `bolehTransisi()`, `DAFTAR_STATUS_PERMINTAAN`, dan `LABEL_PERMINTAAN` untuk transisi status permintaan (3.7); `kendalaProdukKeranjang()`: alasan produk tidak bisa dibeli lewat keranjang (`KendalaProduk`), atau `null` jika boleh (3.13) | 3.7, 3.13  |
| `actions/permintaan.ts`                                | Pelanggan mengajukan permintaan produk (3.6) dan membatalkannya selama status masih `baru` (3.7)                                                                             | 3.6, 3.7   |
| `validasi/permintaan.ts`                               | Skema Zod form permintaan: jumlah kg, nama dan telepon PIC, alamat, catatan (3.6), serta pembatalan oleh pelanggan (3.7)                                                     | 3.6, 3.7   |
| `queries/permintaan.ts`                                | Riwayat permintaan milik pelanggan, serta daftar dan detail permintaan untuk admin dengan filter status                                                                      | 3.7        |
| `actions/admin-permintaan.ts`                          | `ubahStatusPermintaan()`: admin mengubah status permintaan dan catatan admin. Status asal dari form, dicek `bolehTransisi()` lalu `UPDATE` bersyarat                         | 3.7        |
| `validasi/admin-permintaan.ts`                         | `skemaUbahStatus`, `skemaFilterStatus`, dan `skemaIdPermintaan` untuk halaman dan aksi admin permintaan                                                                      | 3.7        |
| `actions/checkout.ts`                                  | `checkoutToko()`: cek sesi, isian, dan peran, membatalkan pesanan siapa pun yang lewat batas bayar (`batalkanPesananLewatBatas()`), lalu `buatPesanan()` mengosongkan keranjang, membuat transaksi dan detail dengan `harga_beli`, mengurangi stok, dan membuat `pembayaran_toko` dalam satu perintah SQL. Lalu membuat transaksi Snap. Snap gagal → pesanan dibatalkan, stok dan isi keranjang dikembalikan | 3.8, 3.13, 3.14 |
| `validasi/checkout.ts`                                 | `skemaCheckout`: nama, telepon, alamat penerima (aturan dari `lib/validasi-profil.ts`) dan catatan opsional. `ISIAN_CHECKOUT`, `NilaiIsianCheckout`, `GalatIsianCheckout`    | 3.8        |
| `queries/checkout.ts`                                  | `getDataCheckout()`: isi keranjang dengan harga dan stok terkini, tanda produk yang belum bisa dibayar (`kendalaProdukKeranjang()` dari `aturan.ts`), dan isian awal penerima dari profil. Akun selain `user` mendapat `bukan_pelanggan` | 3.8, 3.13  |
| `queries/pesanan.ts`                                   | `getRiwayatPesananSaya()`: pesanan milik akun login beserta isinya dengan `harga_beli`, dan URL Snap hanya selama bisa dibayar. `getDaftarPesananAdmin()` dengan filter status dan `getDetailPesananAdmin()` untuk admin. Status yang dikembalikan adalah status tampilan (lihat "Alur pembayaran pesanan"). `keStatus()`, `keItem()`, dan `kolomItem` juga dipakai `queries/nota.ts` | 3.9        |
| `queries/nota.ts`                                      | `getNotaPesananSaya()`: nota satu pesanan milik akun login yang sudah lunas (`dibayar` atau `selesai`), `null` untuk pesanan akun lain atau yang belum dibayar. `adaNota()` untuk tombol "Lihat nota" | 3.9        |
| `validasi/pesanan.ts`                                  | `skemaFilterStatusPesanan` (`?status=` daftar admin) dan `skemaIdPesanan` (segmen `[id]` detail admin dan nota pelanggan)                                                    | 3.9        |
| `actions/admin-pesanan.ts`                             | `tandaiPesananSelesai()`: admin mengubah pesanan `dibayar` menjadi `selesai` dengan satu `UPDATE … WHERE status = 'dibayar' RETURNING`                                       | 3.9        |
| `validasi/admin-pesanan.ts`                            | `skemaTandaiSelesai`: ID pesanan dari input tersembunyi                                                                                                                      | 3.9        |
| `components/badge-status-pesanan.tsx`                  | `BadgeStatusPesanan`: badge status pesanan dengan `LABEL_STATUS_TRANSAKSI`, untuk riwayat pelanggan dan halaman admin                                                         | 3.9        |
| `components/item-pesanan.tsx`                          | `TabelItemPesanan`: isi pesanan (produk, jumlah, harga satuan dari `harga_beli`, subtotal) dan total dari `transaksi.total_harga`, dengan lebar kolom tetap. Dipakai riwayat, detail admin, dan nota | 3.9        |
| `app/admin/produk/`                                    | Isian "Cara beli" di form admin produk. Isian-nya dipisah ke `components/admin/produk-isian.tsx`, form induk `components/admin/ProdukForm.tsx`. `tambahProduk()` dan `updateProduk()` memvalidasi `caraBeli` dengan `skemaCaraBeli.safeParse(formData.get("caraBeli") ?? "keranjang")` tanpa `as` (3.12) | 3.6, 3.12  |
| `app/toko/etalase-produk.tsx`, `app/toko/detail/[id]/` | Produk `permintaan` menampilkan penanda "Permintaan" di etalase dan form permintaan di detail produk, bukan tombol keranjang. Baris "Stok tersedia" hanya untuk produk keranjang (3.12). `page.tsx` mengirim `sudahLogin` (sesi valid dan tidak idle) ke komponen klien | 3.6, 3.12  |
| `app/toko/keranjang/actions.ts`                        | `tambahKeKeranjang()` menolak produk `permintaan` di server                                                                                                                  | 3.6        |
| `app/toko/detail/[id]/_components/form-permintaan.tsx` | Form permintaan di detail produk: jumlah kg, nama/telepon/alamat PIC, catatan; terisi awal dari profil. Belum login atau sesi idle: tombol "Masuk untuk mengajukan permintaan" ke `/auth/login?callbackUrl=/toko/detail/<id>`. Setelah terkirim, form diganti pesan sukses dengan tautan "Lihat Permintaan Saya" dan tombol "Ajukan permintaan lain" yang memasang ulang form (3.12) | 3.6, 3.12  |
| `app/admin/permintaan-produk/`, `app/toko/permintaan/` | Halaman admin daftar+detail permintaan produk (`/admin/permintaan-produk`) dan riwayat permintaan pelanggan (`/toko/permintaan`) dengan tombol batalkan (3.7)       | 3.7        |
| `app/toko/checkout/`                                   | Halaman checkout: ringkasan keranjang dengan harga terkini dan keterangan ongkir di luar sistem (`_components/ringkasan-checkout.tsx`), form penerima dan tombol Bayar (`_components/form-checkout.tsx`), kerangka, dan `error.tsx` | 3.8        |
| `app/toko/keranjang/keranjang-client.tsx`              | Tombol Checkout mengarah ke `/toko/checkout`. Ongkir tidak dihitung, jadi Total = subtotal                                                                                   | 3.8        |
| `lib/pembayaran-toko/snap.ts`                          | `AWALAN_ORDER_TOKO`, `MENIT_KEDALUWARSA_TOKO`, dan `buatPembayaranSnapToko()` untuk checkout (lihat "Alur pembayaran pesanan"). Snap kembali ke `/toko/pesanan` (3.9)      | 3.8, 3.9, 3.13 |
| `lib/pembayaran-toko/pesanan.ts`                       | `buatPesanan()`: satu perintah SQL dari isi keranjang sampai `pembayaran_toko`, dan `isStokTidakCukup()` untuk checkout                                                      | 3.8, 3.13  |
| `lib/pembayaran-toko/pembatalan.ts`                    | `batalkanTransaksiToko()`: membatalkan satu pesanan `menunggu_bayar` dan mengembalikan stok, untuk checkout dan webhook. `batalkanPesananLewatBatas()`: membatalkan semua pesanan `menunggu_bayar` yang lewat batas bayar + 15 menit, untuk checkout | 3.8, 3.13, 3.14 |
| `lib/pembayaran-toko/notifikasi.ts`                    | `prosesNotifikasiToko()` untuk webhook Midtrans. `deny` hanya dicatat, pesanan tetap menunggu bayar                                                                          | 3.8, 3.13, 3.14 |
| `app/api/midtrans/notification/route.ts`               | Cabang `pembayaran_toko` memanggil `prosesNotifikasiToko()`. Kontraknya di `docs/api/midtrans.md`                                                                            | 3.8        |
| `app/toko/pesanan/`                                    | Riwayat pesanan pelanggan (`/toko/pesanan`): tanggal, status, isi dengan harga beli, total, tautan "Lanjutkan pembayaran", dan "Lihat nota" untuk pesanan lunas. Tujuan kembali dari Snap. Nota di `[id]/nota/` (`/toko/pesanan/<id>/nota`) dengan tombol cetak atau simpan PDF lewat dialog cetak browser | 3.9        |
| `app/admin/pesanan-toko/`                              | Daftar pesanan admin dengan filter status (`/admin/pesanan-toko`) dan detail penerima, alamat, pembayaran, dan isi (`/admin/pesanan-toko/[id]`). Tombol "Tandai selesai" dengan `DialogKonfirmasi` untuk pesanan `dibayar` (`[id]/_components/tombol-selesai.tsx`) | 3.9        |
| `app/toko/etalase-produk.tsx` (bagian kepala halaman)  | Tautan "Permintaan Saya" (`/toko/permintaan`) dan "Pesanan Saya" (`/toko/pesanan`) di samping tombol keranjang (file 3.6, diubah dengan izin di 3.9)                         | 3.9        |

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
- Checkout mengurangi stok di perintah SQL yang sama dengan pembuatan transaksi. Stok yang kurang membuat `produk_jumlah_stok_tidak_negatif` menggagalkan seluruh perintah dengan kode `23514`. Kode itu juga dipakai CHECK lain, jadi tampilkan "Stok tidak cukup" hanya jika nama constraint di error sama dengan `produk_jumlah_stok_tidak_negatif`. Drizzle membungkus error driver dalam `DrizzleQueryError`, jadi `code` dan `constraint` ada di `error.cause`. Contoh membacanya tanpa `as` ada di `isStokTidakCukup()` di `lib/pembayaran-toko/pesanan.ts` (`instanceof DrizzleQueryError` dan `NeonDbError`).
- `metode_pembayaran` adalah kolom lama yang wajib diisi tanpa nilai bawaan. Checkout mengisinya `'midtrans'`.
- `pembayaran_toko.order_id` hanya unik di tabel ini. Webhook mencari `order_id` di beberapa tabel pembayaran, jadi awalannya harus berbeda dari `event-` dan `lang-` yang sudah dipakai. Checkout memakai `toko-<idUser>-<uuid>` (`AWALAN_ORDER_TOKO` di `lib/pembayaran-toko/snap.ts`).
- Stok dikembalikan saat pembayaran kedaluwarsa atau dibatalkan, termasuk saat pesanan yang lewat batas bayar dibersihkan, hanya jika status masih `menunggu_bayar` (`UPDATE … WHERE status = 'menunggu_bayar'` di `batalkanTransaksiToko()` dan `batalkanPesananLewatBatas()`), supaya notifikasi ganda atau pembersihan yang berjalan bersamaan tidak mengembalikan stok dua kali.
- `permintaan_produk.diperbarui_pada` tidak diisi otomatis. Setiap `UPDATE` wajib menulis `diperbarui_pada = now()` sendiri. Perubahan status memakai satu `UPDATE … WHERE status = … RETURNING` (`CONTRIBUTING.md` bagian 6.2). Aksi admin (3.7) memakai `WHERE id_permintaan = $1 AND status = $statusAsal`, dengan status asal dari input tersembunyi di form; pembatalan oleh pelanggan memakai `WHERE id_permintaan = $1 AND id_user = <sesi> AND status = 'baru'`. Baris kosong berarti status sudah berubah di tempat lain atau permintaan bukan milik akun itu.
- `jumlah_kg` dengan lebih dari dua angka di belakang koma dibulatkan Postgres, bukan ditolak. Isian `0.004` menjadi `0.00` lalu ditolak CHECK. Batas dua desimal tetap dicek skema Zod (3.6).
- Database tidak memeriksa apakah produk yang diminta aktif dan ber-`cara_beli = 'permintaan'`, atau apakah produk di keranjang ber-`cara_beli = 'keranjang'`. Keduanya dicek Server Action (3.6, 3.8).
- Menghapus produk ikut menghapus foto, isi keranjang, dan baris `produk_toko`-nya. Produk yang sudah punya permintaan atau transaksi tidak bisa dihapus, karena `permintaan_produk` dan `detail_transaksi` merujuk `produk` tanpa cascade supaya riwayatnya tetap ada. `DELETE` produk seperti itu gagal dengan kode `23503`.

## Alur pembayaran pesanan

Dibangun di 3.8 dan dipecah per proses di 3.13. Checkout dan webhook sama-sama memakai folder `lib/pembayaran-toko/`, bukan `actions/`, karena setiap ekspor file `"use server"` bisa dipanggil langsung dari browser. Setiap file di folder itu diawali `import "server-only"` dan tidak ada `index.ts`, jadi impor langsung dari file yang dituju:

- `snap.ts`: awalan `order_id`, batas waktu bayar, dan pembuatan transaksi Snap.
- `pesanan.ts`: pesanan dari isi keranjang dalam satu perintah SQL. Syarat produk di CTE `tidak_valid` harus sama dengan `kendalaProdukKeranjang()` di `features/toko/aturan.ts`.
- `pembatalan.ts`: pembatalan pesanan `menunggu_bayar` beserta pengembalian stok, untuk satu pesanan (`batalkanTransaksiToko()`, juga isi keranjang saat Snap gagal) atau semua pesanan yang lewat batas bayar (`batalkanPesananLewatBatas()`, 3.14).
- `notifikasi.ts`: pemrosesan notifikasi Midtrans untuk `app/api/midtrans/notification/route.ts`.

| Kejadian                                                | `transaksi.status`                 | `pembayaran_toko.status_pembayaran` | Stok             | Isi keranjang     |
| ------------------------------------------------------- | ---------------------------------- | ----------------------------------- | ---------------- | ----------------- |
| Bayar ditekan (`checkoutToko()`)                        | `menunggu_bayar`                   | `pending`                           | dikurangi        | dikosongkan       |
| Snap gagal dibuat, atau total tidak bulat               | `menunggu_bayar` → `dibatalkan`    | `pending` → `gagal`                 | dikembalikan     | dikembalikan      |
| Notifikasi `settlement`, atau `capture` + `accept`      | `menunggu_bayar` → `dibayar`       | `pending` → `berhasil`              | tetap            | tetap kosong      |
| Notifikasi `expire`                                     | `menunggu_bayar` → `kedaluwarsa`   | `pending` → `kedaluwarsa`           | dikembalikan     | tetap kosong      |
| Notifikasi `cancel`                                     | `menunggu_bayar` → `dibatalkan`    | `pending` → `dibatalkan`            | dikembalikan     | tetap kosong      |
| Notifikasi `deny`: dicatat, status tetap                | tetap `menunggu_bayar`             | tetap `pending`                     | tetap            | tetap kosong      |
| Lewat batas waktu + 15 menit, dibersihkan saat ada checkout berikutnya | `menunggu_bayar` → `kedaluwarsa`   | `pending` → `kedaluwarsa`           | dikembalikan     | tetap kosong      |
| Admin menekan "Tandai selesai" (`tandaiPesananSelesai()`, 3.9) | `dibayar` → `selesai`              | tetap `berhasil`                    | tetap            | tetap kosong      |

- Batas waktu bayar 6 jam (`MENIT_KEDALUWARSA_TOKO`), dipakai untuk `expiry` Snap dan `pembayaran_toko.tanggal_kedaluwarsa`.
- Nominal Snap = `transaksi.total_harga` = `pembayaran_toko.jumlah`, dikirim sebagai satu item "Pesanan toko WW #<id>". Webhook menolak notifikasi yang `gross_amount`-nya berbeda.
- `pembayaran_toko.redirect_url` diisi setelah Snap berhasil dibuat, untuk membuka lagi pembayaran yang belum selesai.
- **Riwayat pesanan (3.9):** Snap kembali ke `/toko/pesanan` (`finish`, `unfinish`, dan `error`). Status pembayaran baru berubah saat notifikasi Midtrans masuk, jadi pesanan bisa masih tampil menunggu bayar sesaat setelah pelanggan kembali. "Lanjutkan pembayaran" membuka `redirect_url` dan hanya tampil selama transaksi `menunggu_bayar` dan `tanggal_kedaluwarsa > now()`. URL itu tidak dikirim ke tampilan setelah batasnya lewat.
- **Status tampilan (3.9):** `queries/pesanan.ts` membaca pesanan `menunggu_bayar` yang `tanggal_kedaluwarsa`-nya sudah lewat (`<= now()`) sebagai `kedaluwarsa`, untuk pelanggan dan admin, termasuk filter status admin. Di database statusnya tetap `menunggu_bayar` sampai dibersihkan `batalkanPesananLewatBatas()` (lewat 15 menit, saat ada checkout berikutnya) atau notifikasi `expire`, dan stoknya baru kembali saat itu. Query tidak mengubah data. Notifikasi berhasil yang datang dalam tenggang 15 menit tetap mengubah pesanan menjadi `dibayar`.
- **Tandai selesai (3.9):** hanya dari `dibayar`, dengan `UPDATE transaksi … WHERE id_transaksi = $1 AND status = 'dibayar' RETURNING`. Status asal tidak dikirim dari form karena satu-satunya status asal yang diizinkan adalah `dibayar`. Baris kosong berarti pesanan tidak ada, belum dibayar, atau sudah ditandai dari tab lain. Tidak ada aksi untuk mengembalikan `selesai` ke `dibayar`.
- **Nota (3.9):** pesanan `dibayar` atau `selesai` punya nota di `/toko/pesanan/<id>/nota`, hanya untuk pemiliknya (`WHERE id_transaksi = $1 AND id_user = <sesi> AND status IN ('dibayar', 'selesai')`). Isinya identitas WW (alamat dan Instagram dari `components/Footer.tsx`; nomor WhatsApp belum dikonfirmasi WW sehingga tidak dicantumkan), pembeli, penerima, Order ID Midtrans, tanggal bayar, isi dengan `harga_beli`, dan total. Metode bayar spesifik (QRIS, VA, dan lain-lain) tidak disimpan, jadi nota hanya menulis "Midtrans". Saat dicetak, header dan footer situs disembunyikan CSS cetak di `app/globals.css`.
- `deny` (misalnya kartu ditolak) hanya mencatat `midtrans_transaction_id`. Pelanggan masih bisa mencoba cara bayar lain di Snap dengan `order_id` yang sama, jadi pesanannya tidak dibatalkan (keputusan 3.14).
- Pembayaran yang berhasil untuk pesanan yang sudah dibatalkan (misalnya notifikasi berhasil yang terlambat datang setelah pesanan dibersihkan karena lewat batas bayar) tidak mengubah apa pun. Server mencatat `console.error` supaya admin mengembalikan uangnya.
- **Pesanan lewat batas bayar (3.14):** jika pelanggan menutup Snap tanpa memilih cara bayar, Midtrans tidak membuat transaksi dan tidak mengirim `expire`, jadi pesanannya tetap `menunggu_bayar` dan stoknya tertahan. Hal yang sama kemungkinan terjadi setelah `deny` yang tidak dicoba lagi. Pesanan seperti ini dibersihkan `batalkanPesananLewatBatas()`, yang dipanggil `checkoutToko()` setelah cek peran dan sebelum `buatPesanan()`. Setiap checkout membatalkan semua pesanan `menunggu_bayar`, milik siapa pun, yang `tanggal_kedaluwarsa`-nya sudah lewat lebih dari 15 menit (`MENIT_TENGGANG_KEDALUWARSA`). Waktu dibandingkan dengan `now()` di database. Tenggang ini memberi waktu untuk notifikasi Midtrans yang terlambat atau dikirim ulang.
- Pembersihan berjalan dalam satu perintah SQL: transaksi menjadi `kedaluwarsa`, pembayaran `pending` menjadi `kedaluwarsa`, dan stok dikembalikan, tetapi isi keranjang tidak. Jumlah dijumlahkan per produk lebih dulu, karena `UPDATE … FROM` hanya memakai satu baris gabungan untuk setiap produk yang diubah, padahal beberapa pesanan bisa berisi produk yang sama. Syarat `WHERE status = 'menunggu_bayar'` membuat notifikasi `expire` atau checkout lain yang datang bersamaan tidak mengembalikan stok dua kali.
- Pembersihan yang gagal hanya dicatat dengan `console.error`, dan checkout tetap berjalan. Pembersihan tidak memanggil API Midtrans, tidak memakai cron, dan tidak dipanggil dari `queries/` atau saat halaman dirender. Jika nanti cron dibutuhkan, route cron bisa memanggil fungsi yang sama.
- **Batasan:** stok pesanan yang lewat batas baru kembali saat ada checkout berikutnya, oleh siapa pun. Sampai saat itu, detail produk, keranjang, dan checkout masih menampilkan stok yang terpotong. Jika stok sebuah produk terlihat kurang karena tertahan, pelanggan yang menginginkannya tidak bisa memicu pembersihan lewat produk itu sendiri: keranjang menolak jumlah di atas stok, dan tombol Bayar mati selama ada produk yang stoknya kurang. Stok tersedia yang langsung menghitung pesanan lewat batas dikerjakan di 3.16 (#207).

## Yang dipakai dari luar fitur ini

- `requireLogin()` dan `requireAdmin()` dari `lib/`.
- `getMidtransSnap()` dari `lib/midtrans.ts`, lewat `lib/pembayaran-toko/snap.ts`. Alur pembayarannya mengikuti pola `features/langganan/actions/pembayaran.ts` (order ID, verifikasi ke Midtrans, `gross_amount`), tanpa mengimpor dari fitur itu.
- `validasiNamaPelanggan()`, `validasiNomorTelp()`, dan `validasiAlamat()` dari `lib/validasi-profil.ts` untuk form penerima.
- `formatRupiah()` dari `lib/format-angka.ts` dan `GambarProduk` dari `components/GambarProduk.tsx`.
- `tambahCallbackUrl()` dari `lib/callback-url.ts` untuk tombol masuk di detail produk permintaan (3.12). Halaman login, daftar, dan lengkapi profil mengecek `?callbackUrl=` dengan `jalurKembaliAman()`, jadi pengunjung kembali ke produk yang sama setelah masuk dengan email dan password, Google (lewat `/lengkapi-profil`), atau setelah mendaftar.
- Komponen umum dari `components/ui/`.

## Catatan antar-tugas

Catatan untuk tugas lain yang belum di-merge. Format entri dan cara menulisnya ada di `CONTRIBUTING.md` bagian 4.7. Hapus entri di PR yang mengerjakannya.

- **Untuk 3.10 (#179, @MrMoopii), dari 3.7 (#176):** tambahkan menu "Permintaan Produk" ke
  `/admin/permintaan-produk` di `app/admin/AdminNav.tsx`. Halaman daftar dan detailnya sudah ada
  dan sudah dicek `requireAdmin()` di query dan Server Action, jadi menu cukup menambah satu entri.
- **Untuk 3.10 (#179, @MrMoopii), dari 3.9 (#178):** tambahkan menu "Pesanan Toko" ke
  `/admin/pesanan-toko` di `app/admin/AdminNav.tsx`. Halaman daftar (dengan filter `?status=`)
  dan detail `/admin/pesanan-toko/[id]` sudah ada dan sudah dicek `requireAdmin()` di query dan
  Server Action, jadi menu cukup menambah satu entri. Penanda menu aktif `isLinkActive()` sudah
  mencakup halaman detail karena memakai awalan `/admin/pesanan-toko/`.
- **Untuk 3.15 (#201, @Mity-U), dari 3.13 (#199):** pakai `kendalaProdukKeranjang()` dari
  `features/toko/aturan.ts` di `tambahKeKeranjang()` dan `ubahJumlahKeranjang()`
  (`app/toko/keranjang/actions.ts`) serta di halaman detail produk (`app/toko/detail/[id]/`),
  supaya aturan "boleh dibeli lewat keranjang" sama dengan checkout. Fungsinya murni (tanpa
  database), jadi bisa dipakai di server maupun komponen klien. Masukannya
  `{ statusProduk, caraBeli, jumlah, stok }`, hasilnya `KendalaProduk` (`"nonaktif"`,
  `"permintaan"`, `"stok_kurang"`, tipe di `features/toko/types.ts`) atau `null` jika boleh.
  Contoh pemakaian ada di `getDataCheckout()` (`features/toko/queries/checkout.ts`), dan
  teks pesan setiap kendala di `pesanKendala()`
  (`app/toko/checkout/_components/ringkasan-checkout.tsx`).
