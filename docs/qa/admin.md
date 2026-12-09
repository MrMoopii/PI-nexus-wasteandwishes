# Admin: tampilan seluruh halaman admin (kode tugas 4.8)

Kelompok **dashboard dan pengguna**: `/admin` dan `/admin/users` (PR 1).
Kelompok **langganan dan kunjungan**: `/admin/langganan`, `/admin/jadwal-kunjungan`
(pengganti `/admin/buat-kunjungan`), `/admin/hari-libur`, `/admin/jadwal-pelanggan`,
`/admin/kunjungan`, `/admin/kendala`, dan `/admin/laporan-bulanan` (PR 2).
Kelompok **event**: `/admin/events` beserta tambah dan edit (PR 3).
Kelompok **toko**: `/admin/produk`, `/admin/toko-mitra`, `/admin/permintaan-produk`, dan
`/admin/pesanan-toko` (PR 4).

Nomor `ADM-01` sampai `ADM-20` dipakai untuk kode tugas 4.8. Issue 4.8 dipecah menjadi
beberapa PR per kelompok halaman, dan semua PR itu memakai sisa blok yang sama
(`docs/qa/README.md`: tugas lanjutan dari tugas yang sama boleh memakai sisa blok tugas
asalnya). Nomor yang sudah terpakai di PR sebelumnya tidak dipakai ulang.

## ADM-01: Filter daftar pengguna memakai Input dan Select

- **Kode tugas:** 4.8
- **Peran:** admin
- **Persiapan data:** branch Neon pribadi berisi minimal dua akun `user` dan satu akun `admin`, dengan nama dan email berbeda.
- **Langkah:**
  1. Login sebagai admin, buka `/admin/users`.
  2. Ketik sebagian nama salah satu pengguna pada isian **Cari pengguna**.
  3. Kosongkan pencarian, lalu pilih **Admin** pada isian **Peran**.
  4. Pilih **Semua Peran** lagi.
- **Hasil yang diharapkan:** Langkah 2 menampilkan hanya pengguna yang nama atau email-nya cocok. Langkah 3 menampilkan hanya akun admin. Langkah 4 menampilkan kembali seluruh pengguna. Isian memakai `Input` dan `Select` dari `components/ui` dengan label dari `Field`; saat data sedang dimuat, tabel meredup dan penanda "Memuat..." tampil.
- **Keadaan gagal yang dicek:** kata kunci yang tidak cocok menampilkan "Pengguna tidak ditemukan."; `/api/admin/users` gagal (misalnya sesi berakhir) menampilkan "Gagal memuat data pengguna" dan tabel tidak menampilkan data lama.
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)

## ADM-02: Ubah data pengguna lewat dialog

- **Kode tugas:** 4.8
- **Peran:** admin
- **Persiapan data:** satu akun `user` yang bukan akun penguji.
- **Langkah:**
  1. Di `/admin/users`, tekan tombol ikon `•••` pada baris pengguna.
  2. Pilih **Edit**, ubah nama, username, atau email, lalu tekan **Simpan**.
  3. Ulangi dan kosongkan isian **Nama**, lalu tekan **Simpan**.
  4. Buka kembali dialog, tekan **Batal**.
- **Hasil yang diharapkan:** Langkah 2 menutup dialog dan baris berubah tanpa memuat ulang seluruh halaman. Langkah 3 tidak mengirim form (isian wajib) dan pesan kesalahan tampil di dialog. Langkah 4 menutup dialog tanpa mengubah data. Tombol **Batal** bergaya garis dan **Simpan** bergaya edit.
- **Keadaan gagal yang dicek:** email yang sudah dipakai akun lain ditolak route API dan pesan tampil di dialog; sesi idle atau bukan admin membuat permintaan PATCH dijawab 401/403 dan pesan tampil; menutup dialog dengan klik latar luar sama dengan Batal.
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)

## ADM-03: Hapus pengguna memakai DialogKonfirmasi

- **Kode tugas:** 4.8
- **Peran:** admin
- **Persiapan data:** satu akun uji yang boleh dihapus.
- **Langkah:**
  1. Di `/admin/users`, tekan `•••` pada baris akun uji, lalu pilih **Hapus**.
  2. Periksa dialog konfirmasi, tekan **Batal**.
  3. Ulangi, lalu tekan **Hapus** pada dialog.
- **Hasil yang diharapkan:** Langkah 2 menutup dialog tanpa menghapus. Langkah 3 menghapus baris dari tabel, memperbarui kartu statistik, dan menutup dialog. Dialog memakai `DialogKonfirmasi`, bukan `window.confirm`; tombol konfirmasi bergaya bahaya dan tombol Batal bergaya garis. Tombol `•••` punya `aria-label` dan `title`.
- **Keadaan gagal yang dicek:** akun yang sudah dihapus di tab lain menghasilkan pesan gagal dan baris tidak hilang; sesi idle atau bukan admin menghasilkan 401/403; tombol Esc pada dialog sama dengan Batal.
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)

## ADM-04: Kontras isian dan tombol di mode terang dan gelap

- **Kode tugas:** 4.8
- **Peran:** admin
- **Persiapan data:** tidak ada data khusus.
- **Langkah:**
  1. Buka `/admin/users` dalam mode terang. Periksa garis isian pencarian dan peran, fokus keyboard pada keduanya, serta warna tombol **Edit** dan **Hapus** di menu aksi.
  2. Aktifkan tema gelap lewat tombol tema di header admin, lalu ulangi pemeriksaan.
  3. Buka dialog ubah dan dialog hapus, lalu periksa label, pesan, dan tombolnya.
  4. Ukur skor aksesibilitas Lighthouse halaman ini sebelum dan sesudah perubahan.
- **Hasil yang diharapkan:** Garis isian minimal 3:1, teks minimal 4,5:1, fokus isian terlihat (garis aksen + ring), dan tombol sesuai varian (`edit` kuning, `bahaya` merah, `garis` untuk Batal). Skor aksesibilitas Lighthouse tidak turun.
- **Keadaan gagal yang dicek:** isian salah menampilkan garis merah dan pesan dari `Field`, bukan hanya warna; disabled/readOnly berlatar abu-abu muda; teks abu-abu kecil tidak memakai `text-gray-400`.
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)

## ADM-05: Keadaan gagal halaman pengguna

- **Kode tugas:** 4.8
- **Peran:** admin dan non-admin
- **Persiapan data:** satu akun `user` biasa untuk uji penolakan.
- **Langkah:**
  1. Buka `/admin/users` tanpa login.
  2. Login sebagai akun `user` biasa, lalu buka `/admin/users`.
  3. Sebagai admin, biarkan halaman terbuka sampai sesi idle, lalu ubah data pengguna.
  4. Sebagai admin, panggil `GET /api/admin/users` langsung dari browser setelah logout.
- **Hasil yang diharapkan:** Langkah 1 dan 2 dialihkan ke halaman login. Langkah 3 menampilkan pesan sesi berakhir dan data tidak berubah. Langkah 4 dijawab JSON 401 (belum login) atau 403 (bukan admin), bukan halaman HTML login.
- **Keadaan gagal yang dicek:** akun non-admin tidak melihat data pengguna sama sekali; route API tidak mengembalikan 200 berisi `{ error }`.
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)

## ADM-06: Isian dan tombol halaman langganan memakai components/ui

- **Kode tugas:** 4.8
- **Peran:** admin
- **Persiapan data:** satu pengajuan langganan berstatus `menunggu_review` dan satu berstatus `ditawarkan`.
- **Langkah:**
  1. Buka `/admin/langganan`, periksa tab filter status: tab aktif bergaris dan berlatar aksi, tab lain bergaris `gray-500`.
  2. Buka detail pengajuan `menunggu_review`. Periksa form **Kirim penawaran**: harga, jenis pelanggan, jam mulai/selesai, jumlah ember, dan catatan memakai `Input`/`Select`/`Textarea` di dalam `Field`.
  3. Tekan **Kirim penawaran**.
  4. Pada pengajuan `ditawarkan`, periksa tombol **Terima tawaran** dan **Aktifkan pembayaran**, lalu tekan salah satunya dan batalkan di dialog.
  5. Buka form **Tolak pengajuan**, isi alasan, tekan **Tolak pengajuan**, lalu batalkan di dialog.
- **Hasil yang diharapkan:** Semua isian memakai satu kelas isian dari `components/ui` (garis minimal 3:1, fokus ring). Tombol kirim penawaran/pesan bergaya `utama`, tombol tolak bergaya `bahaya`. Konfirmasi memakai `DialogKonfirmasi`, bukan `window.confirm`; Esc sama dengan Batal.
- **Keadaan gagal yang dicek:** isian tidak valid menampilkan pesan per isian dari `Field`; status pengajuan yang sudah berubah di tab lain menampilkan pesan "Muat ulang halaman" dan tidak menimpa data.
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)

## ADM-07: Tombol hapus hari libur memakai DialogKonfirmasi

- **Kode tugas:** 4.8
- **Peran:** admin
- **Persiapan data:** satu hari libur mendatang.
- **Langkah:**
  1. Buka `/admin/hari-libur`, tekan **Hapus** pada satu baris.
  2. Periksa dialog, tekan **Batal**.
  3. Ulangi dan tekan **Hapus** di dialog.
- **Hasil yang diharapkan:** Langkah 2 tidak mengubah data. Langkah 3 menghapus baris. Dialog memakai `DialogKonfirmasi`; tombol hapus bergaya `bahaya`.
- **Keadaan gagal yang dicek:** hari libur yang sudah dihapus di tab lain menampilkan pesan gagal; Esc sama dengan Batal.
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)

## ADM-08: Isian filter dan form jadwal memakai components/ui

- **Kode tugas:** 4.8
- **Peran:** admin
- **Persiapan data:** minimal satu pelanggan aktif dengan kesepakatan terjadwal dan kunjungan pada hari ini.
- **Langkah:**
  1. Buka `/admin/jadwal-kunjungan`. Periksa isian **Tanggal** dan **Nama instansi**; pilih salah satu mode dan pastikan isian lain nonaktif.
  2. Buka `/admin/jadwal-pelanggan`, buka **Ubah pola**, lalu periksa jam, tanggal berlaku, dan alasan memakai `Input`/`Textarea` di `Field`. Tombol simpan bergaya `edit`.
  3. Buka `/admin/kunjungan`, periksa pemilih tanggal, form catat ember/berat, tandai tertunda, dan edit pencatatan.
- **Hasil yang diharapkan:** Semua isian memakai `Input`/`Select`/`Textarea` dari `components/ui`. Isian nonaktif berlatar abu-abu muda dan teksnya tetap terbaca. Tombol simpan tambah/kirim bergaya `utama`, tombol simpan perubahan bergaya `edit`, tombol **Batalkan penundaan** bergaya `bahaya`.
- **Keadaan gagal yang dicek:** tanggal atau instansi tidak valid di URL menghasilkan 404; form dengan isian wajib kosong tidak terkirim; status kunjungan yang sudah berubah di tab lain ditolak server.
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)

## ADM-09: Form kendala memakai components/ui dan konfirmasi tolak

- **Kode tugas:** 4.8
- **Peran:** admin
- **Persiapan data:** satu laporan kendala `menunggu` dan satu permintaan lewati `menunggu` dengan usulan tanggal pengganti.
- **Langkah:**
  1. Buka `/admin/kendala`. Pada laporan kendala, periksa isian tanggapan memakai `Textarea` di `Field`, lalu kirim.
  2. Pada permintaan lewati, pilih **Tolak**, isi tanggapan, lalu tekan tombol tolak.
  3. Batalkan di dialog, lalu ulangi dan konfirmasi.
  4. Pilih **Setujui usulan** dan kirim.
- **Hasil yang diharapkan:** Isian memakai `Textarea`/`Input` dari `components/ui`. Tombol setujui/tanggal lain bergaya `utama`, tombol tolak bergaya `bahaya` dengan `DialogKonfirmasi`. Berhasil memunculkan notifikasi dan kartu pindah ke **Terakhir ditanggapi**.
- **Keadaan gagal yang dicek:** laporan yang sudah ditanggapi di tab lain menampilkan pesan "Muat ulang halaman"; tanggal pengganti yang tidak memenuhi syarat ditolak server; sesi idle ditolak.
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)

## ADM-10: Filter dan tombol cetak laporan bulanan

- **Kode tugas:** 4.8
- **Peran:** admin
- **Persiapan data:** minimal satu kunjungan `ditimbang` pada bulan berjalan.
- **Langkah:**
  1. Buka `/admin/laporan-bulanan`. Periksa isian **Bulan** dan **Instansi** memakai `Input`/`Select`, lalu tekan **Tampilkan**.
  2. Tekan **Cetak**.
- **Hasil yang diharapkan:** Filter mengubah URL dan tabel sesuai pilihan. Tombol **Tampilkan** dan **Cetak** bergaya `utama`. Dialog cetak browser terbuka dan hanya area laporan yang tercetak.
- **Keadaan gagal yang dicek:** bulan atau instansi tidak valid di URL menjadi 404; akun bukan admin ditolak.
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)

## ADM-11: Isian dan tombol form event memakai components/ui

- **Kode tugas:** 4.8
- **Peran:** admin
- **Persiapan data:** satu event `draft` dan satu event `aktif`; satu poster uji.
- **Langkah:**
  1. Buka `/admin/events/tambah`. Periksa semua isian memakai `Input`/`Select`/`Textarea` di `Field`: nama, jenis, penyelenggara, peran WW, tautan info, tanggal, jam, lokasi, deskripsi, dan status.
  2. Pilih **Lainnya** pada peran WW, lalu periksa isian teks kustom tampil dan bisa diisi.
  3. Isi form dan tekan **Simpan Event** (varian utama).
  4. Buka `/admin/events/edit/<id>`, ubah satu isian, lalu tekan **Simpan Perubahan** (varian edit).
  5. Tekan **Batal** setelah mengubah isian, lalu periksa dialog konfirmasi.
- **Hasil yang diharapkan:** Semua isian memakai `components/ui` dengan label dari `Field`. Tombol simpan tambah bergaya `utama`, simpan perubahan bergaya `edit`, dan Batal bergaya `garis`. Dialog batal memakai `DialogKonfirmasi` dengan tombol **Tetap Di Sini** dan **Biarkan Hilang**.
- **Keadaan gagal yang dicek:** isian wajib kosong membuat tombol simpan nonaktif; tautan info bukan `https://` ditolak server dengan pesan di isian; ID event tidak valid di URL menjadi 404.
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)

## ADM-12: Tombol ikon dan konfirmasi hapus event

- **Kode tugas:** 4.8
- **Peran:** admin
- **Persiapan data:** satu event `aktif`, satu event `draft`, dan satu event `lalu`.
- **Langkah:**
  1. Di `/admin/events?tab=aktif`, arahkan kursor ke tombol arsip dan tombol ke draft. Periksa `aria-label` dan `title` lewat DevTools.
  2. Di tab **ARSIP**, tekan tombol hapus ikon.
  3. Periksa dialog, tekan **Batal**, lalu ulangi dan konfirmasi **Hapus**.
  4. Di tab **DRAFT**, tekan tombol aktifkan ikon.
- **Hasil yang diharapkan:** Semua tombol ikon punya `aria-label` dan `title`. Dialog hapus memakai `DialogKonfirmasi` dengan peringatan tidak bisa dibatalkan. Hapus berhasil menghilangkan kartu dan menampilkan notifikasi.
- **Keadaan gagal yang dicek:** tombol hapus tidak muncul untuk event yang belum berstatus `lalu`; Esc pada dialog sama dengan Batal; akun bukan admin ditolak.
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)

## ADM-13: Form produk memakai components/ui dan konfirmasi hapus

- **Kode tugas:** 4.8
- **Peran:** admin
- **Persiapan data:** minimal satu produk aktif.
- **Langkah:**
  1. Buka `/admin/produk`. Periksa filter pencarian, waktu, jenis, dan kategori stok memakai `Input`/`Select` di `Field`; tombol **Tambah Produk** bergaya `utama`.
  2. Tekan **Tambah Produk**. Periksa isian nama, harga, jenis, cara beli, stok, berat, dan deskripsi memakai `Input`/`Select`/`Textarea` di `Field`.
  3. Simpan produk baru. Ulangi dengan **Ubah** pada produk yang ada (tombol varian `edit`).
  4. Tekan **Hapus** pada satu produk, periksa dialog, lalu batalkan.
  5. Buka kembali dialog dan konfirmasi hapus.
- **Hasil yang diharapkan:** Semua isian memakai `components/ui`. Tombol tambah/simpan baru bergaya `utama`, ubah bergaya `edit`, hapus bergaya `bahaya` dengan `DialogKonfirmasi`. Tombol tutup form hanya ikon dan punya `aria-label` serta `title`.
- **Keadaan gagal yang dicek:** nama, harga, atau stok tidak valid menampilkan pesan per isian; produk yang dipakai transaksi ditolak server dengan pesan; akun bukan admin ditolak.
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)

## ADM-14: Isian dan tombol halaman toko mitra

- **Kode tugas:** 4.8
- **Peran:** admin
- **Persiapan data:** satu toko mitra dan minimal satu produk aktif.
- **Langkah:**
  1. Buka `/admin/toko-mitra`. Periksa tombol **Tambah Toko** (varian utama), **Ubah** (varian edit), dan **Hapus** (varian bahaya).
  2. Buka `/admin/toko-mitra/tambah`. Periksa isian memakai `Input` di `Field`, lalu simpan.
  3. Buka `/admin/toko-mitra/edit/<id>`, ubah satu isian, lalu simpan (varian edit).
  4. Tekan **Hapus** di daftar, periksa dialog, lalu batalkan.
- **Hasil yang diharapkan:** Semua isian memakai `Input` di `Field`; tombol sesuai varian; dialog hapus memakai `DialogKonfirmasi`.
- **Keadaan gagal yang dicek:** koordinat atau link Maps tidak valid ditolak dengan pesan per isian; ID toko tidak valid di URL menjadi 404; akun bukan admin ditolak.
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)

## ADM-15: Isian dan tombol permintaan produk serta pesanan toko

- **Kode tugas:** 4.8
- **Peran:** admin
- **Persiapan data:** satu permintaan produk berstatus `baru` dan satu pesanan toko berstatus `dibayar`.
- **Langkah:**
  1. Buka `/admin/permintaan-produk`, periksa filter status (aktif memakai warna aksi dan `aria-current`).
  2. Buka detail permintaan. Periksa isian status baru memakai `Select` dan catatan admin memakai `Textarea` di `Field`; simpan (varian edit).
  3. Buka `/admin/pesanan-toko`, periksa filter status, lalu buka detail pesanan `dibayar`.
  4. Tekan **Tandai selesai**, periksa dialog, lalu batalkan.
- **Hasil yang diharapkan:** Isian memakai `components/ui`; filter aktif ditandai `aria-current`; dialog selesai memakai `DialogKonfirmasi`.
- **Keadaan gagal yang dicek:** status permintaan yang sudah berubah di tab lain ditolak; pesanan yang bukan `dibayar` tidak punya tombol selesai; ID tidak valid di URL menjadi 404.
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)

## ADM-16: Kontras seluruh halaman admin di mode terang dan gelap

- **Kode tugas:** 4.8
- **Peran:** admin
- **Persiapan data:** data uji untuk semua halaman di atas.
- **Langkah:**
  1. Dengan tema terang, buka setiap halaman kelompok ini dan periksa garis isian, fokus keyboard, teks abu-abu kecil, dan tombol.
  2. Ulangi dengan tema gelap.
  3. Ukur Lighthouse aksesibilitas setiap halaman yang diubah, sebelum dan sesudah perubahan.
- **Hasil yang diharapkan:** Garis isian minimal 3:1, teks minimal 4,5:1, fokus terlihat, dan skor aksesibilitas tidak turun di semua halaman.
- **Keadaan gagal yang dicek:** isian disabled/readOnly tetap terbaca di mode gelap; tombol tidak memakai `bg-waste` dengan teks putih (kontras 2,7:1).
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)
