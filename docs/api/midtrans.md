# Route Midtrans

Kontrak route di `app/api/midtrans/`. Pemanggilnya hanya Midtrans, jadi perubahan kode status atau bentuk respons dibicarakan dulu dengan pemegang pembayaran (`CONTRIBUTING.md` bagian 9.5).

## POST /api/midtrans/notification

- **File:** `app/api/midtrans/notification/route.ts`
- **Siapa yang boleh memanggil:** Midtrans (HTTP notification). Tidak memakai sesi. Isi body tidak dipercaya: status transaksi selalu dibaca ulang dari Midtrans lewat `getMidtransSnap().transaction.notification()`, sehingga notifikasi palsu tidak bisa mengaktifkan langganan, pendaftaran event, atau menandai pesanan toko dibayar.
- **Dipanggil dari:** URL notifikasi pembayaran di dashboard Midtrans (sandbox diarahkan ke ngrok, `CONTRIBUTING.md` bagian 5.1). Tidak ada halaman atau komponen di repo yang memanggilnya.
- **Input:** body JSON notifikasi Midtrans.
  - Body divalidasi dengan `skemaPayloadNotifikasi` di `features/langganan/validasi/pembayaran.ts`. Hanya `transaction_id` (teks, wajib) yang dipakai.
  - Data hasil verifikasi Midtrans divalidasi dengan `skemaNotifikasiMidtrans` di file yang sama: `order_id`, `transaction_status`, `gross_amount` (teks desimal, misalnya `"150000.00"`), `transaction_id` dan `fraud_status` (boleh kosong).
- **Pemrosesan** (setelah verifikasi):
  1. `order_id` dicari di `pembayaran_event`. Jika ada, diproses sebagai pembayaran event (tabel di bawah), lalu selesai.
  2. Jika tidak ada dan `order_id` berawalan `toko-`, dicari di `pembayaran_toko` oleh `prosesNotifikasiToko()` di `lib/pembayaran-toko/notifikasi.ts`. Jika ada, diproses sebagai pembayaran toko (tabel kedua di bawah), lalu selesai.
  3. Jika tidak ada, dicari di `pembayaran_langganan`.
  4. `gross_amount` harus sama dengan kolom `jumlah` pembayaran itu. Untuk langganan, `jumlah` diisi `mulaiPembayaranLangganan()` dari `pengajuan_langganan.harga_final`, dan `pengajuan_id` (pengajuan yang dibayar, kode tugas 2.8) diisi saat checkout yang sama. Untuk toko, `jumlah` diisi `checkoutToko()` dari `transaksi.total_harga`.

  | `transaction_status` dari Midtrans              | Pembayaran langganan berstatus `pending`                                                                                                                                                                                                  | Pembayaran event berstatus `pending`/`memproses`                         |
  | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
  | `settlement`, atau `capture` dengan `fraud_status` `accept` | Pembayaran menjadi `berhasil`. `data_langganan` menjadi `aktif` 30 hari: perpanjangan jika tanggal akhir ≥ hari ini (WIB), selain itu langganan baru (`CONTRIBUTING.md` bagian 9.7). `data_langganan.pengajuan_id` diisi `pengajuan_id` pembayaran itu; pembayaran tanpa `pengajuan_id` (checkout sebelum 2.8) tidak mengosongkan penunjuk yang sudah ada. Status `dihentikan` **tidak** ditimpa: pembayaran tetap `berhasil`, langganan (termasuk penunjuknya) tidak berubah, dan server mencatat `console.error` untuk ditindaklanjuti admin | `selesaikanPembayaranEvent()` di `lib/pembayaran-event.ts`               |
  | `expire` / `cancel`                             | Pembayaran menjadi `kedaluwarsa` / `dibatalkan`. Langganan tidak berubah                                                                                                                                                                  | Pembayaran menjadi `kedaluwarsa` / `dibatalkan`                          |
  | `pending`                                       | Hanya menyimpan `midtrans_transaction_id`                                                                                                                                                                                                 | Hanya menyimpan `midtrans_transaction_id`                                |
  | lainnya (`deny`, `refund`, …)                   | Diabaikan                                                                                                                                                                                                                                 | Diabaikan                                                                |

  Pembayaran yang sudah tidak `pending` (misalnya notifikasi ulang untuk transaksi yang sudah `berhasil`) tidak diubah lagi.

  Pembayaran toko (kode tugas 3.8). Transaksi dan stok hanya berubah jika `transaksi.status` masih `menunggu_bayar`:

  | `transaction_status` dari Midtrans                          | Pembayaran toko berstatus `pending`                                                                                                                                                                  |
  | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `settlement`, atau `capture` dengan `fraud_status` `accept` | Pembayaran menjadi `berhasil`, transaksi menjadi `dibayar`. Jika transaksinya sudah tidak `menunggu_bayar`, hanya pembayaran yang berubah dan server mencatat `console.error` untuk ditindaklanjuti admin |
  | `expire`                                                    | Transaksi dan pembayaran menjadi `kedaluwarsa`. Stok setiap produk di pesanan dikembalikan                                                                                                           |
  | `cancel`                                                    | Transaksi dan pembayaran menjadi `dibatalkan`. Stok dikembalikan                                                                                                                                     |
  | `deny`                                                      | Sama dengan `pending`: hanya menyimpan `midtrans_transaction_id`. Transaksi tetap `menunggu_bayar` dan stok tidak berubah, karena pelanggan masih bisa membayar dengan cara lain dengan `order_id` yang sama (kode tugas 3.14) |
  | `pending`                                                   | Hanya menyimpan `midtrans_transaction_id`                                                                                                                                                            |
  | lainnya (`refund`, …)                                       | Diabaikan                                                                                                                                                                                            |

  Pesanan toko yang belum dibayar sampai `tanggal_kedaluwarsa` + 15 menit dibatalkan `batalkanPesananLewatBatas()` saat ada checkout berikutnya, bukan oleh route ini (kode tugas 3.14). Transaksi dan pembayarannya menjadi `kedaluwarsa` dan stoknya dikembalikan, jadi notifikasi `expire` atau `cancel` yang datang setelahnya tidak mengubah apa pun.

  Notifikasi berhasil untuk pembayaran toko yang sudah `kedaluwarsa`, `dibatalkan`, atau `gagal` (misalnya notifikasi yang terlambat datang setelah pesanannya dibersihkan karena lewat batas bayar) tidak mengubah apa pun. Server mencatat `console.error` karena uangnya perlu dikembalikan admin.

- **Respons sukses:** `200` dengan bentuk `{ "received": true }`. Dikirim juga untuk status yang diabaikan, notifikasi ulang, pembayaran langganan yang dihentikan, dan pembayaran toko yang pesanannya sudah dibatalkan, supaya Midtrans tidak mengirim ulang.
- **Respons gagal:**
  - `400` `{ "error": "Payload tidak valid." }`: body bukan JSON, atau tidak berisi `transaction_id` berupa teks.
  - `400` `{ "error": "Nominal transaksi tidak cocok." }`: `gross_amount` dari Midtrans berbeda dengan `jumlah` yang dicatat (event, toko, maupun langganan).
  - `404` `{ "error": "Transaksi tidak ditemukan." }`: `order_id` tidak ada di `pembayaran_event`, `pembayaran_toko`, maupun `pembayaran_langganan`.
  - `500` `{ "error": "Notifikasi belum dapat diproses." }`: pengecekan ke Midtrans gagal (misalnya `transaction_id` tidak dikenal Midtrans atau kunci server salah), data dari Midtrans tidak sesuai `skemaNotifikasiMidtrans`, atau query database gagal (termasuk penunjuk kesepakatan yang ditolak foreign key karena data rusak; pembayaran tetap `pending` sampai datanya diperbaiki dan Midtrans mengirim ulang). Penyebabnya dicatat dengan `console.error`.
- **Catatan:** Midtrans mengirim ulang notifikasi yang dijawab selain `2xx`. Semua perubahan status memakai `WHERE status_pembayaran = 'pending'` (atau `IN ('pending', 'memproses')` untuk event), sehingga notifikasi yang dikirim ulang tidak mengubah data dua kali. Untuk toko, pengembalian stok juga bergantung pada `UPDATE transaksi … WHERE status = 'menunggu_bayar'` di perintah yang sama, jadi stok dikembalikan tepat satu kali, termasuk jika pesanan sudah dibersihkan `batalkanPesananLewatBatas()`, yang memakai syarat yang sama.
