# features/toko-mitra

Toko mitra yang menjual produk WW: dikelola admin, lalu ditampilkan ke pengunjung tanpa login di `/toko-terdekat`, diurutkan dari yang terdekat dengan lokasi browser.

## Peta file

Kode tugas mengikuti issue Tahap 3. Satu file dipegang pemilik kode tugasnya (`CONTRIBUTING.md` bagian 4.3).

| File                    | Isi                                                                                                                                   | Kode tugas |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `types.ts`              | Tipe tampilan `TokoMitraTampilan` (latitude dan longitude berupa `number`) dan `ProdukTokoTampilan`                                  | 3.1        |
| `queries/admin.ts`      | `getDaftarTokoAdmin()` (dengan `jumlahProduk`), `getTokoAdmin(id)`, `getProdukAktif()`, dan `getProdukToko(id)`; semua memanggil `requireAdmin()` | 3.4        |
| `actions/admin.ts`      | `tambahToko()`, `ubahToko()`, dan `hapusToko()`; daftar produk disimpan, dan toko dihapus beserta baris `produk_toko`-nya, masing-masing dalam satu perintah SQL | 3.4        |
| `validasi/admin.ts`     | `skemaIdToko`, `skemaToko`, `skemaKoordinat`, dan `skemaLinkMaps`: koordinat ditempel sebagai satu isian (`-7.7829, 110.3671`), lalu dipecah dan dicek rentangnya. Latitude dibatasi −11 sampai 6 (wilayah Indonesia). Link Google Maps wajib, hanya `https` dari domain Google Maps | 3.4, 3.5   |
| `queries/publik.ts`     | `getTokoMitraPublik()` dan tipe `TokoPublik`: toko aktif beserta produk aktif yang dijual, urut nama, tanpa cek sesi. Latitude dan longitude diubah dengan `Number()` sebelum dikirim ke komponen | 3.5        |
| `jarak.ts`              | Fungsi murni: `jarakKm()` (Haversine, jarak garis lurus dalam km) dan `urutkanTerdekat()` (urutan toko dari lokasi browser)          | 3.5        |
| `app/admin/toko-mitra/` | Halaman admin: daftar toko (`page.tsx`, `_components/daftar-toko.tsx`), tambah (`tambah/page.tsx`), ubah (`edit/[id]/page.tsx`), form (`_components/form-toko.tsx`), dan centang produk (`_components/daftar-centang-produk.tsx`). Isian memakai `Input` di `Field`, tombol Tambah/Ubah/Hapus memakai varian `utama`/`edit`/`bahaya`, dan hapus memakai `DialogKonfirmasi` (4.8) | 3.4, 4.8 |
| `app/toko-terdekat/`    | Halaman publik: `page.tsx` (judul statis, daftar di `<Suspense>`), `error.tsx`, `_components/daftar-toko-terdekat.tsx` (klien: tombol "Gunakan lokasi saya" dan urutan), `_components/kartu-toko.tsx` (kartu dan tautan "Buka di Google Maps" dari `link_maps`, atau dari koordinat untuk toko lama), dan `_components/kerangka-toko-terdekat.tsx` | 3.5        |

Lokasi browser dibaca lewat `hooks/use-lokasi-browser.ts` (3.5), yang dicatat di `hooks/README.md`. Menu Toko Mitra di `app/admin/AdminNav.tsx` ditambahkan 3.10.

Skema Zod untuk input lain ditaruh di `validasi/<nama>.ts` yang namanya sama dengan file `actions/` atau `queries/` pemakainya (`CONTRIBUTING.md` bagian 9.8).

## Tabel

Didefinisikan di `lib/db/schema-toko.ts` (3.1) bersama tabel toko online, lalu diekspor ulang dari `lib/db/schema.ts`, jadi impor tetap dari `@/lib/db/schema`. Tabel hanya diubah pemilik skema, sesuai `CONTRIBUTING.md` bagian 6.3. Nama constraint di bawah muncul di pesan error Postgres saat isian ditolak.

| Tabel         | Aturan yang dijaga database                                                                                                                                                                                              |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `toko_mitra`  | `nama_toko`, `alamat`, `latitude`, dan `longitude` wajib. `latitude` −90 sampai 90 (`toko_mitra_latitude_valid`) dan `longitude` −180 sampai 180 (`toko_mitra_longitude_valid`), keduanya `numeric(9,6)`. `aktif` bawaan `true`. `jam_buka` (teks bebas) dan `kontak` boleh kosong. `link_maps` boleh kosong, tetapi jika diisi harus diawali `https://` (`toko_mitra_link_maps_https`, 3.5). |
| `produk_toko` | Satu baris per pasangan toko dan produk (kunci gabungan `produk_toko_pkey`). Baris ikut terhapus jika tokonya atau produknya dihapus (`ON DELETE CASCADE` di kedua foreign key).                                           |

Cara memakainya:

- Toko mitra tidak punya stok, dan lokasi pengunjung tidak disimpan di database.
- `latitude` dan `longitude` dikembalikan Drizzle sebagai string. Ubah dengan `Number(...)` di query (`CONTRIBUTING.md` bagian 9.2).
- Angka di belakang koma yang lebih dari enam digit dibulatkan Postgres, bukan ditolak. Angka dengan lebih dari tiga digit di depan koma ditolak dengan `numeric field overflow` (kode `22003`), bukan oleh CHECK. Karena itu rentang dan format tetap dicek skema Zod (3.4).
- Toko disembunyikan sementara lewat centang "Toko aktif" di form ubah (`aktif = false`), dan bisa diaktifkan lagi dengan centang yang sama. Tombol Hapus di daftar admin menghapus toko secara permanen beserta baris `produk_toko`-nya (`hapusToko()`). Query publik hanya membaca toko yang `aktif`.
- Daftar produk sebuah toko disimpan dalam satu perintah: `WITH hapus AS (DELETE … WHERE produk_id <> ALL(…)) INSERT … ON CONFLICT DO NOTHING` (`CONTRIBUTING.md` bagian 6.2). Kunci gabungan mencegah baris ganda.
- Produk dibaca dari tabelnya lewat `lib/db/schema.ts`, tidak dengan mengimpor dari `features/toko/`.
- Hanya produk `status_produk = 'aktif'` yang bisa masuk `produk_toko`. ID produk dari form tetap disaring dengan join ke tabel `produk` di Server Action, karena hidden input bisa diubah siapa pun. Toko boleh disimpan tanpa produk (centang kosong). Query publik juga hanya menampilkan produk yang masih `aktif`, karena produk yang dinonaktifkan setelah dicentang tetap ada di `produk_toko` sampai tokonya disimpan ulang.
- `skemaKoordinat` menerima satu isian `"lat, lng"`. Angka di belakang koma boleh sepanjang hasil salin Google Maps (sekitar 15 angka), lalu dibulatkan ke enam angka sebelum dicek dan disimpan (3.5; sebelumnya lebih dari enam angka ditolak). URL Google Maps, format lain, dan nilai di luar rentang ditolak dengan pesan per isian. Latitude dibatasi −11 sampai 6 (wilayah Indonesia, ditambahkan 3.5), supaya minus yang lupa diketik tidak tersimpan sebagai titik di utara khatulistiwa. Longitude tetap −180 sampai 180.
- `link_maps` (3.5) diisi dari tombol **Bagikan** → **Salin link** di Google Maps, dan wajib di form tambah maupun ubah. `skemaLinkMaps` hanya menerima `https` dari `maps.app.goo.gl`, `google.com/maps`, `google.co.id/maps`, dan `maps.google.com`, karena link ini tampil di halaman publik. Kolomnya boleh kosong hanya untuk toko yang dibuat sebelum kolom ini ada; tombol publik toko itu memakai pencarian koordinat sampai admin mengisi linknya. Koordinat tetap wajib, karena dipakai untuk menghitung jarak dan link pendek tidak berisi koordinat.
- Menu Toko Mitra di app/admin/AdminNav.tsx ditambahkan 3.10.

## Halaman admin

| Halaman                        | Isi                                                                 |
| ------------------------------ | ------------------------------------------------------------------- |
| `/admin/toko-mitra`            | Tabel toko (nama, alamat, jam buka, kontak, jumlah produk, status). Tombol Edit dan Hapus (hapus permanen, dengan dialog konfirmasi) |
| `/admin/toko-mitra/tambah`     | Form toko baru dengan centang produk aktif                          |
| `/admin/toko-mitra/edit/[id]`  | Form ubah toko; ID tidak valid atau toko tidak ada → 404            |

Server Action mengembalikan `HasilAksiToko` untuk `useActionState`, dan setelah berhasil halaman daftar/ubah disegarkan lewat `revalidatePath`. Folder ini punya `error.tsx` untuk kegagalan query (bagian 9.4).

## Halaman publik

`/toko-terdekat` boleh dibuka tanpa login, karena `auth.config.ts` tidak menjaganya, dan dibuka dari menu "Mitra" di header (3.2). Lokasi pengunjung hanya ada di state komponen: tidak dikirim ke server, tidak disimpan, dan tidak masuk URL. Jaraknya garis lurus, jadi lebih pendek dari rute di Google Maps; jarak rute butuh API key dan lokasi pengunjung dikirim ke Google, keduanya dilarang issue #174. Produk hanya ditampilkan namanya, tanpa harga dan tautan, karena produk toko mitra dibeli langsung di toko.

| Keadaan                                                                                  | Yang tampil                                                 |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Tombol "Gunakan lokasi saya" belum ditekan                                               | Toko aktif urut nama, tanpa jarak                           |
| Lokasi terbaca dengan perkiraan meleset paling banyak 1 km                               | Toko urut dari yang terdekat, dengan jarak garis lurus (km) |
| Lokasi terbaca tetapi meleset lebih dari 1 km (misalnya laptop tanpa GPS)               | Pesan dengan perkiraan meleset (km), toko tetap urut nama   |
| Izin ditolak, browser tidak mendukung, bukan HTTPS/localhost, atau posisi tidak terbaca | Pesan sesuai penyebabnya, toko tetap urut nama              |
| Tidak ada toko aktif                                                                     | "Belum ada toko mitra yang aktif."                          |
| Query gagal                                                                              | `error.tsx` dengan tombol "Coba lagi"                       |

## Catatan antar-tugas

Catatan untuk tugas lain yang belum di-merge. Format entri dan cara menulisnya ada di `CONTRIBUTING.md` bagian 4.7. Hapus entri di PR yang mengerjakannya.

Belum ada.
