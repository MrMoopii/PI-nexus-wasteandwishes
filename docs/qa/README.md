# docs/qa

Skenario uji per fitur. Tujuannya supaya siapa pun di tim, termasuk yang tidak menulis kodenya, bisa menguji fitur dengan langkah yang sama, dan supaya bug yang pernah ditemukan diuji ulang sebelum rilis ke `main`.

## Template

Satu file per fitur, misalnya `langganan.md`. Setiap skenario ditulis dengan pola ini:

```md
## <KODE-NN>: <judul singkat>

- **Kode tugas:** <misalnya 1.1>
- **Peran:** publik | pelanggan | admin
- **Persiapan data:** <data uji di branch Neon pribadi (CONTRIBUTING.md bagian 6.5)>
- **Langkah:**
  1. <langkah pertama>
  2. <langkah berikutnya>
- **Hasil yang diharapkan:** <yang terlihat di layar dan yang berubah di database>
- **Keadaan gagal yang dicek:** <misalnya belum login, sesi idle, bukan pemilik data, ID salah di URL, isian tidak valid>
- **Hasil uji terakhir:** <tanggal>, <akun GitHub penguji>, lolos | gagal (<tautan issue jika gagal>)
```

- Kode skenario memakai awalan fitur dan nomor urut, misalnya `LGN-01` untuk langganan dan `KJG-01` untuk kunjungan. Nomor tidak dipakai ulang walaupun skenarionya dihapus.
- **Setiap kode tugas memakai blok nomornya sendiri**, sepuluh nomor per blok, misalnya 3.6 → `TKO-10` sampai `TKO-19` dan 3.8 → `TKO-20` sampai `TKO-29`. Blok setiap tugas ditulis di paragraf pembuka file fitur. Tugas yang belum punya blok mengambil blok kosong berikutnya dan menuliskannya di paragraf itu, di PR yang sama dengan skenarionya. Tugas lanjutan atau perbaikan dari tugas yang sama boleh memakai sisa blok tugas asalnya.
- **Jangan mengambil "nomor berikutnya" dari file di branch sendiri.** Tugas lain yang dikerjakan bersamaan mungkin sudah memakai nomor itu di branch mereka. Dua PR toko pernah sama-sama memakai `TKO-10` sampai `TKO-13` untuk skenario yang berbeda (PR #194 dan #195).
- Bug yang ditemukan saat pengujian ditambahkan sebagai skenario baru, supaya ikut diuji ulang.
- Skenario yang butuh pembayaran memakai Midtrans sandbox lewat ngrok (`CONTRIBUTING.md` bagian 5.1).
