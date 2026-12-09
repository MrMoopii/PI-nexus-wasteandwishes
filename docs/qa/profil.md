# Skenario uji: profil

Blok nomor per kode tugas (`docs/qa/README.md`): 3.11 → `PRF-01` sampai `PRF-09` (pembaruan sumber data halaman `/profil`); 4.9 → `PRF-10` sampai `PRF-19` (form akun dan tampilan profil).

Data uji diisi lewat SQL Editor Neon di branch pribadi (`CONTRIBUTING.md` bagian 6.5). Tanggal langganan diuji relatif terhadap hari ini di zona `Asia/Jakarta`.

## PRF-01: Akses /profil saat belum login dan sesi idle

- **Kode tugas:** 3.11
- **Peran:** publik / pelanggan
- **Persiapan data:** satu akun `user` biasa.
- **Langkah:**
  1. Buka `/profil` dalam keadaan belum login.
  2. Login, tunggu hingga melewati batas waktu idle (`SESSION_IDLE_TIMEOUT_MS` di `lib/session.ts`), lalu muat ulang `/profil`.
- **Hasil yang diharapkan:**
  - Kedua keadaan dialihkan ke `/auth/login` (dengan `?reason=idle` jika sesi idle) tanpa menampilkan data akun mana pun.
- **Keadaan gagal yang dicek:** belum login, sesi idle, sesi dengan `idUser` tidak ditemukan di database.
- **Hasil uji terakhir:** belum diuji

## PRF-02: Status langganan dengan kasus batas tanggal

- **Kode tugas:** 3.11
- **Peran:** pelanggan
- **Persiapan data:** tiga akun terpisah di branch Neon pribadi:
  1. Akun A: baris `data_langganan` dengan `status_langganan = 'aktif'` dan `tanggal_akhir_langganan = (now() AT TIME ZONE 'Asia/Jakarta')::date` (berakhir hari ini).
  2. Akun B: baris `data_langganan` dengan `status_langganan = 'aktif'` dan `tanggal_akhir_langganan = (now() AT TIME ZONE 'Asia/Jakarta')::date - 1` (berakhir kemarin).
  3. Akun C: tanpa baris di `data_langganan`.
  4. (Opsional) Akun D: baris `data_langganan` dengan `status_langganan = 'dihentikan'`.
- **Langkah:**
  1. Login sebagai masing-masing akun dan buka `/profil`.
  2. Bandingkan label status dan tanggal di kartu Status Langganan dengan halaman `/langganan`.
- **Hasil yang diharapkan:**
  - Akun A menampilkan **Aktif** sepanjang hari terakhir (termasuk setelah pukul 07.00 WIB).
  - Akun B menampilkan **Berakhir** beserta tanggal mulai dan berakhir.
  - Akun C menampilkan **Belum Berlangganan** tanpa baris tanggal.
  - Akun D menampilkan **Dihentikan**.
- **Keadaan gagal yang dicek:** batas hari terakhir pada zona waktu Jakarta, akun tanpa baris `data_langganan`.
- **Hasil uji terakhir:** belum diuji

## PRF-03: Total sampah diambil sama dengan /tracker

- **Kode tugas:** 3.11
- **Peran:** pelanggan
- **Persiapan data:** akun dengan langganan aktif yang memiliki beberapa baris `kunjungan_pengambilan`: berstatus `dijadwalkan`, `diambil` (hanya `jumlah_ember`), dan `ditimbang` (misalnya dua kunjungan dengan `berat_kg` `4.50` dan `3.25`). Tidak perlu data di `riwayat_pengambilan` atau `jadwal`.
- **Langkah:**
  1. Login dan buka `/tracker`, catat nilai **Total berat**.
  2. Buka `/profil`, lihat kartu **Sampah Diambil**.
- **Hasil yang diharapkan:**
  - Kartu **Sampah Diambil** menampilkan `7,75 kg`, sama persis dengan **Total berat** di `/tracker`.
  - Kunjungan `dijadwalkan` dan `diambil` tidak ikut terhitung.
  - Tidak ada kartu **Event Diikuti** maupun daftar event terakhir.
- **Keadaan gagal yang dicek:** akun tanpa kunjungan `ditimbang` menampilkan `0 kg`.
- **Hasil uji terakhir:** belum diuji

## PRF-04: Ringkasan produk dibeli dan harga beli tetap

- **Kode tugas:** 3.11
- **Peran:** pelanggan dan admin
- **Persiapan data:** satu akun dengan minimal 6 item pembelian di `transaksi` + `detail_transaksi`:
  - 5 transaksi berstatus `dibayar` atau `selesai` (total 6 item, memakai `harga_beli` saat checkout).
  - Masing-masing 1 transaksi berstatus `menunggu_bayar`, `kedaluwarsa`, dan `dibatalkan`.
- **Langkah:**
  1. Login sebagai pelanggan dan buka `/profil`. Catat angka **Produk Dibeli** dan harga pada daftar **Pembelian Terakhir**.
  2. Login sebagai admin, ubah `harga_produk` salah satu produk yang ada di pembelian terakhir tadi lewat `/admin/produk`.
  3. Muat ulang `/profil` sebagai pelanggan.
- **Hasil yang diharapkan:**
  - **Produk Dibeli** berjumlah `6` (pesanan `menunggu_bayar`, `kedaluwarsa`, dan `dibatalkan` tidak ikut dihitung).
  - **Pembelian Terakhir** hanya menampilkan paling banyak 5 item terbaru dari pesanan `dibayar`/`selesai`.
  - Setelah admin mengubah harga produk di `/admin/produk`, harga yang tampil di **Pembelian Terakhir** tetap memakai `detail_transaksi.harga_beli`.
- **Keadaan gagal yang dicek:** akun tanpa transaksi lunas menampilkan `0` dan pesan `Belum ada pembelian tercatat`.
- **Hasil uji terakhir:** belum diuji

## PRF-10: Form akun memakai field berlabel dan tata letak responsif

- **Kode tugas:** 4.9
- **Peran:** publik / pelanggan
- **Persiapan data:** akun pelanggan yang dapat masuk; untuk registrasi gunakan email dan username yang belum pernah dipakai.
- **Langkah:**
  1. Buka `/auth/login`, `/auth/register`, `/lengkapi-profil`, `/profil`, dan `/profil/edit` pada lebar viewport 375 px.
  2. Pastikan setiap isian memiliki label terlihat, fokus keyboard tampak, teks error diumumkan, dan tombol tetap dapat digunakan tanpa halaman melebar horizontal.
  3. Kirim registrasi dengan email/username baru yang valid, lalu coba isian invalid; edit profil dengan data valid, lalu kirim tanggal lahir atau nomor telepon invalid.
- **Hasil yang diharapkan:** form memakai komponen UI bersama; label terkait pada isian, tampilan tidak overflow pada 375 px, data valid mengikuti alur yang sama, dan input invalid ditolak server dengan pesan yang terlihat.
- **Keadaan gagal yang dicek:** belum login atau sesi idle pada `/profil` dan `/profil/edit`; email/username terpakai; email tidak valid; password kurang dari 8 karakter atau konfirmasi berbeda; nomor telepon tidak valid; tanggal lahir tidak valid/di masa depan; profil belum ada.
- **Hasil uji terakhir:** belum diuji
