## Hari libur (kode tugas 2.2 dan 4.7)

## <KJG-01>: Tambah hari libur sukses
- **Kode tugas:** 2.2
- **Peran:** admin
- **Persiapan data:** branch Neon pribadi, tabel hari_libur kosong untuk tanggal yang dipilih
- **Langkah:**
  1. Login sebagai admin, buka /admin/hari-libur.
  2. Isi Tanggal (hari kerja, mulai hari ini), Keterangan, pilih Aturan.
  3. Klik "Tambah hari libur".
- **Hasil yang diharapkan:** Pesan "Hari libur ditambahkan.", daftar hari libur bertambah satu baris, halaman /admin/buat-kunjungan juga disegarkan.
- **Keadaan gagal yang dicek:** belum login → dialihkan ke login; tanggal Sabtu/Minggu → ditolak; tanggal sebelum hari ini → ditolak; tanggal yang sudah terdaftar → ditolak "Tanggal ini sudah terdaftar sebagai hari libur."
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)

## <KJG-02>: Ubah hari libur sukses
- **Kode tugas:** 2.2
- **Peran:** admin
- **Persiapan data:** satu baris hari libur di tabel hari_libur
- **Langkah:**
  1. Di /admin/hari-libur, klik "Ubah" pada baris hari libur.
  2. Ubah keterangan atau aturan, klik "Simpan perubahan".
- **Hasil yang diharapkan:** Pesan "Perubahan hari libur disimpan.", data yang diubah tampil di daftar.
- **Keadaan gagal yang dicek:** isian tanggal yang sudah dipakai libur lain → ditolak; ID yang tidak valid → pesan umum.
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)

## <KJG-03>: Hapus hari libur sukses
- **Kode tugas:** 2.2
- **Peran:** admin
- **Persiapan data:** satu baris hari libur di tabel hari_libur
- **Langkah:**
  1. Di /admin/hari-libur, klik "Hapus" pada baris hari libur.
  2. Konfirmasi dialog.
- **Hasil yang diharapkan:** Pesan "Hari libur dihapus.", baris hilang dari daftar.
- **Keadaan gagal yang dicek:** ID yang tidak valid → pesan umum; baris sudah dihapus di tab lain → "Hari libur ini sudah dihapus. Muat ulang halaman."
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)

## <KJG-11>: Komponen isian dan tombol baru (kode tugas 4.7)
- **Kode tugas:** 4.7
- **Peran:** admin
- **Persiapan data:** branch Neon pribadi dengan tabel hari_libur
- **Langkah:**
  1. Buka /admin/hari-libur.
  2. Periksa form tambah: Tanggal dan Keterangan pakai Input dengan border gray-500, fokus ring terlihat, state disabled/readOnly latar abu-abu muda.
  3. Periksa Aturan pakai Select dengan KELAS_ISIAN yang sama.
  4. Klik "Tambah hari libur" (varian utama bg-action teks putih).
  5. Klik "Ubah" → tombol "Simpan perubahan" pakai varian edit (bg-yellow-400 text-gray-900).
  6. Klik "Hapus" pakai varian bahaya (bg-red-600 text-white).
- **Hasil yang diharapkan:** Semua isian pakai satu kelas isian (garis >= 3:1), fokus terlihat, state salah garis merah + pesan dari Field, disabled/readOnly latar abu-abu. Tombol sesuai varian dan kontras teks >= 4,5:1.
- **Keadaan gagal yang dicek:** belum login → dialihkan ke login; bukan admin → ditolak; isian tidak valid → pesan per isian di bawah isian; ID salah → pesan umum.
- **Hasil uji terakhir:** [tanggal], [akun GitHub penguji], lolos | gagal (<tautan issue jika gagal>)
