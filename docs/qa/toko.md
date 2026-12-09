# Skenario uji: toko

Blok nomor per kode tugas (`docs/qa/README.md`): 3.1 → `TKO-01` sampai `TKO-09` (skema tabel toko dan toko mitra), 3.6 → `TKO-10` sampai `TKO-19` (termasuk perbaikannya 3.12), 3.8 → `TKO-20` sampai `TKO-29` (termasuk lanjutannya 3.14 dan 3.16), 3.4 → `TKO-30` sampai `TKO-39`, 3.7 → `TKO-40` sampai `TKO-49` (termasuk perbaikannya 3.17), 3.9 → `TKO-50` sampai `TKO-59`, 3.15 → `TKO-60` sampai `TKO-69`, 3.16 → `TKO-70` sampai `TKO-79` (setelah sisa blok 3.8 habis), dan 3.5 → `TKO-80` sampai `TKO-89` (termasuk batas latitude dan link Google Maps di form toko mitra). Kode tugas lain mengambil blok kosong berikutnya dan menuliskannya di paragraf ini.

Data uji diisi lewat SQL Editor Neon di branch `development` (`CONTRIBUTING.md` bagian 6.5).

## TKO-01: Constraint skema toko, toko mitra, dan permintaan produk

- **Kode tugas:** 3.1
- **Peran:** pemilik skema (SQL Editor Neon)
- **Persiapan data:** migrasi 3.1 sudah diterapkan dengan `pnpm db:migrate`. Skrip membuat data ujinya sendiri (satu akun, tiga produk, satu toko mitra, satu keranjang, satu transaksi dengan pembayarannya, satu permintaan), lalu membatalkan semuanya di akhir.
- **Langkah:**
  1. Buka SQL Editor Neon, pilih branch `development`.
  2. Tempel seluruh skrip di bawah, lalu jalankan sekali.
  3. Baca pesan di akhir.
  4. Jalankan `SELECT count(*) FROM users WHERE email LIKE 'uji-3-1-%@contoh.invalid';`.
- **Hasil yang diharapkan:**
  - Langkah 3: skrip berhenti dengan `ERROR: Uji skema 3.1 (toko) selesai: 35 lolos, 0 gagal.` Pesan ini **sengaja berupa error** supaya semua data uji dibatalkan. Jika ada yang gagal, nama kasusnya tertulis di bawah ringkasan, beserta constraint yang menolaknya atau keterangan lain.
  - Langkah 4: hasilnya `0`. Nomor identity tetap bertambah karena Postgres tidak membatalkan sequence. Itu wajar.
- **Keadaan gagal yang dicek:**
  - Koordinat toko di luar rentang (−90 sampai 90 dan −180 sampai 180), dengan nilai batas yang harus diterima.
  - Produk ganda di satu toko, atau toko dan produk yang tidak ada.
  - Cara beli di luar daftar atau berhuruf besar.
  - Stok minus saat produk dibuat dan karena pengurangan stok (pola checkout 3.8), dengan pengurangan sampai 0 yang harus diterima.
  - Produk yang sudah dibeli atau diminta tidak bisa dihapus.
  - Status transaksi dan status permintaan di luar daftar.
  - `order_id` ganda, dan pembayaran untuk transaksi yang tidak ada.
  - `jumlah_kg` 0, negatif, atau dibulatkan menjadi 0 (`0.004`), dengan `0.01` yang harus diterima.
  - Permintaan dari akun atau untuk produk yang tidak ada.
  - Nilai bawaan: cara beli `keranjang`, status transaksi `menunggu_bayar`, status permintaan `baru`, dan toko `aktif`.
  - Cascade: menghapus produk ikut menghapus foto, isi keranjang, dan `produk_toko`-nya; menghapus toko ikut menghapus `produk_toko`-nya.
- **Hasil uji terakhir:** 27 Nov 2026, MrMoopii, lolos (35 lolos, 0 gagal, branch Neon `development`)

Jika skrip berhenti dengan error lain sebelum ringkasan, ada dua kemungkinan. "relation … does not exist" atau "column … does not exist" berarti migrasi belum diterapkan. Nama constraint di pesan error berarti data uji sah di langkah 1 skrip ditolak, jadi constraint itu terlalu ketat.

```sql
-- TKO-01: uji constraint skema toko, toko mitra, dan permintaan produk (kode tugas 3.1).
DO $uji$
DECLARE
  akun integer;   -- akun uji
  pk integer;     -- produk keranjang, stok 5, sudah dibeli di transaksi trx
  pp integer;     -- produk permintaan, sudah diminta di permintaan minta
  ph integer;     -- produk yang dihapus di uji cascade
  toko integer;   -- toko mitra yang menjual pk dan ph
  krj integer;    -- keranjang akun uji, berisi ph
  trx integer;    -- transaksi akun uji
  minta integer;  -- permintaan produk akun uji
  kasus record;
  perintah text;
  nama_constraint text;
  lolos integer := 0;
  gagal integer := 0;
  rincian text := '';
BEGIN
  -- 1. Data uji sah. Kolom yang punya nilai bawaan sengaja tidak diisi, supaya bawaannya diuji di langkah 3.
  INSERT INTO users (email) VALUES ('uji-3-1-a@contoh.invalid') RETURNING id_user INTO akun;
  INSERT INTO produk (nama_produk, jenis_produk, harga_produk, jumlah_stok)
    VALUES ('Uji 3.1 Kompos', 'Kompos', 25000, 5) RETURNING id_produk INTO pk;
  INSERT INTO produk (nama_produk, jenis_produk, harga_produk, cara_beli)
    VALUES ('Uji 3.1 Pupuk basah', 'Pupuk', 5000, 'permintaan') RETURNING id_produk INTO pp;
  INSERT INTO produk (nama_produk, jenis_produk, harga_produk)
    VALUES ('Uji 3.1 Produk dihapus', 'Kompos', 10000) RETURNING id_produk INTO ph;
  INSERT INTO foto_produk (product_id, url, file_id) VALUES (ph, 'https://contoh.invalid/ph.jpg', 'file-uji-ph');
  INSERT INTO toko_mitra (nama_toko, alamat, latitude, longitude)
    VALUES ('Uji 3.1 Toko', 'Alamat uji', -7.782889, 110.367083) RETURNING id_toko INTO toko;
  INSERT INTO produk_toko (toko_id, produk_id) VALUES (toko, pk), (toko, ph);
  INSERT INTO keranjang (id_user) VALUES (akun) RETURNING id_keranjang INTO krj;
  INSERT INTO detail_keranjang (keranjang_id, produk_id) VALUES (krj, ph);
  INSERT INTO transaksi (id_user, metode_pembayaran, total_harga, nama_penerima, telp_penerima, alamat_pengiriman)
    VALUES (akun, 'midtrans', 50000, 'Penerima uji', '0800000001', 'Alamat uji') RETURNING id_transaksi INTO trx;
  INSERT INTO detail_transaksi (transaksi_id, produk_id, jumlah_produk, harga_beli) VALUES (trx, pk, 2, 25000);
  INSERT INTO pembayaran_toko (transaksi_id, order_id, jumlah, status_pembayaran, tanggal_kedaluwarsa)
    VALUES (trx, 'uji-3-1-order-1', 50000, 'pending', now() + interval '1 day');
  INSERT INTO permintaan_produk (id_user, produk_id, jumlah_kg, nama_pic, telp_pic, alamat_pengiriman)
    VALUES (akun, pp, 2.5, 'PIC uji', '0800000002', 'Alamat uji') RETURNING id_permintaan INTO minta;

  -- 2. Setiap kasus dijalankan di blok sendiri lalu dibatalkan, jadi kasus tidak saling memengaruhi.
  --    harapan = nama constraint yang harus menolak, atau NULL jika isian harus diterima.
  FOR kasus IN
    SELECT * FROM (VALUES
      ('M01 latitude di atas 90', $s$INSERT INTO toko_mitra (nama_toko, alamat, latitude, longitude) VALUES ('Uji 3.1 M01', 'Alamat', 90.000001, 110)$s$, 'toko_mitra_latitude_valid'),
      ('M02 latitude di bawah -90', $s$INSERT INTO toko_mitra (nama_toko, alamat, latitude, longitude) VALUES ('Uji 3.1 M02', 'Alamat', -90.5, 110)$s$, 'toko_mitra_latitude_valid'),
      ('M03 longitude di atas 180', $s$INSERT INTO toko_mitra (nama_toko, alamat, latitude, longitude) VALUES ('Uji 3.1 M03', 'Alamat', -7.5, 180.5)$s$, 'toko_mitra_longitude_valid'),
      ('M04 longitude di bawah -180', $s$INSERT INTO toko_mitra (nama_toko, alamat, latitude, longitude) VALUES ('Uji 3.1 M04', 'Alamat', -7.5, -180.000001)$s$, 'toko_mitra_longitude_valid'),
      ('M05 sah: batas -90 dan 180', $s$INSERT INTO toko_mitra (nama_toko, alamat, latitude, longitude) VALUES ('Uji 3.1 M05', 'Alamat', -90, 180)$s$, NULL),
      ('M06 sah: batas 90 dan -180', $s$INSERT INTO toko_mitra (nama_toko, alamat, latitude, longitude) VALUES ('Uji 3.1 M06', 'Alamat', 90, -180)$s$, NULL),
      ('G01 produk ganda di satu toko', $s$INSERT INTO produk_toko (toko_id, produk_id) VALUES ({toko}, {pk})$s$, 'produk_toko_pkey'),
      ('G02 toko tidak ada', $s$INSERT INTO produk_toko (toko_id, produk_id) VALUES (-1, {pk})$s$, 'produk_toko_toko_id_toko_mitra_id_toko_fkey'),
      ('G03 produk tidak ada', $s$INSERT INTO produk_toko (toko_id, produk_id) VALUES ({toko}, -1)$s$, 'produk_toko_produk_id_produk_id_produk_fkey'),
      ('G04 sah: produk lain di toko yang sama', $s$INSERT INTO produk_toko (toko_id, produk_id) VALUES ({toko}, {pp})$s$, NULL),
      ('P01 cara beli di luar daftar', $s$INSERT INTO produk (nama_produk, jenis_produk, harga_produk, cara_beli) VALUES ('Uji 3.1 P01', 'Kompos', 1000, 'grosir')$s$, 'produk_cara_beli_valid'),
      ('P02 cara beli berhuruf besar', $s$INSERT INTO produk (nama_produk, jenis_produk, harga_produk, cara_beli) VALUES ('Uji 3.1 P02', 'Kompos', 1000, 'Keranjang')$s$, 'produk_cara_beli_valid'),
      ('P03 stok minus saat produk dibuat', $s$INSERT INTO produk (nama_produk, jenis_produk, harga_produk, jumlah_stok) VALUES ('Uji 3.1 P03', 'Kompos', 1000, -1)$s$, 'produk_jumlah_stok_tidak_negatif'),
      ('P04 stok minus karena pengurangan', $s$UPDATE produk SET jumlah_stok = jumlah_stok - 6 WHERE id_produk = {pk}$s$, 'produk_jumlah_stok_tidak_negatif'),
      ('P05 sah: pengurangan sampai stok 0', $s$UPDATE produk SET jumlah_stok = jumlah_stok - 5 WHERE id_produk = {pk}$s$, NULL),
      ('H01 produk yang sudah dibeli tidak bisa dihapus', $s$DELETE FROM produk WHERE id_produk = {pk}$s$, 'detail_transaksi_produk_id_produk_id_produk_fkey'),
      ('H02 produk yang sudah diminta tidak bisa dihapus', $s$DELETE FROM produk WHERE id_produk = {pp}$s$, 'permintaan_produk_produk_id_produk_id_produk_fkey'),
      ('T01 status transaksi di luar daftar', $s$INSERT INTO transaksi (id_user, metode_pembayaran, total_harga, nama_penerima, telp_penerima, alamat_pengiriman, status) VALUES ({akun}, 'midtrans', 1000, 'Penerima', '0800', 'Alamat', 'lunas')$s$, 'transaksi_status_valid'),
      ('T02 sah: transaksi kedaluwarsa', $s$INSERT INTO transaksi (id_user, metode_pembayaran, total_harga, nama_penerima, telp_penerima, alamat_pengiriman, status) VALUES ({akun}, 'midtrans', 1000, 'Penerima', '0800', 'Alamat', 'kedaluwarsa')$s$, NULL),
      ('B01 order_id ganda', $s$INSERT INTO pembayaran_toko (transaksi_id, order_id, jumlah, status_pembayaran, tanggal_kedaluwarsa) VALUES ({trx}, 'uji-3-1-order-1', 50000, 'pending', now() + interval '1 day')$s$, 'pembayaran_toko_order_id_key'),
      ('B02 transaksi tidak ada', $s$INSERT INTO pembayaran_toko (transaksi_id, order_id, jumlah, status_pembayaran, tanggal_kedaluwarsa) VALUES (-1, 'uji-3-1-order-2', 50000, 'pending', now() + interval '1 day')$s$, 'pembayaran_toko_transaksi_id_transaksi_id_transaksi_fkey'),
      ('B03 sah: order_id lain', $s$INSERT INTO pembayaran_toko (transaksi_id, order_id, jumlah, status_pembayaran, tanggal_kedaluwarsa) VALUES ({trx}, 'uji-3-1-order-3', 50000, 'pending', now() + interval '1 day')$s$, NULL),
      ('R01 status permintaan di luar daftar', $s$INSERT INTO permintaan_produk (id_user, produk_id, jumlah_kg, nama_pic, telp_pic, alamat_pengiriman, status) VALUES ({akun}, {pp}, 1, 'PIC', '0800', 'Alamat', 'ditolak')$s$, 'permintaan_produk_status_valid'),
      ('R02 jumlah kg 0', $s$INSERT INTO permintaan_produk (id_user, produk_id, jumlah_kg, nama_pic, telp_pic, alamat_pengiriman) VALUES ({akun}, {pp}, 0, 'PIC', '0800', 'Alamat')$s$, 'permintaan_produk_jumlah_kg_positif'),
      ('R03 jumlah kg negatif', $s$INSERT INTO permintaan_produk (id_user, produk_id, jumlah_kg, nama_pic, telp_pic, alamat_pengiriman) VALUES ({akun}, {pp}, -1.5, 'PIC', '0800', 'Alamat')$s$, 'permintaan_produk_jumlah_kg_positif'),
      ('R04 jumlah kg dibulatkan menjadi 0', $s$INSERT INTO permintaan_produk (id_user, produk_id, jumlah_kg, nama_pic, telp_pic, alamat_pengiriman) VALUES ({akun}, {pp}, 0.004, 'PIC', '0800', 'Alamat')$s$, 'permintaan_produk_jumlah_kg_positif'),
      ('R05 akun tidak ada', $s$INSERT INTO permintaan_produk (id_user, produk_id, jumlah_kg, nama_pic, telp_pic, alamat_pengiriman) VALUES (-1, {pp}, 1, 'PIC', '0800', 'Alamat')$s$, 'permintaan_produk_id_user_users_id_user_fkey'),
      ('R06 produk tidak ada', $s$INSERT INTO permintaan_produk (id_user, produk_id, jumlah_kg, nama_pic, telp_pic, alamat_pengiriman) VALUES ({akun}, -1, 1, 'PIC', '0800', 'Alamat')$s$, 'permintaan_produk_produk_id_produk_id_produk_fkey'),
      ('R07 sah: 0,01 kg', $s$INSERT INTO permintaan_produk (id_user, produk_id, jumlah_kg, nama_pic, telp_pic, alamat_pengiriman) VALUES ({akun}, {pp}, 0.01, 'PIC', '0800', 'Alamat')$s$, NULL)
    ) AS t(kode, perintah, harapan)
  LOOP
    perintah := replace(replace(replace(replace(replace(kasus.perintah,
      '{akun}', akun::text), '{pk}', pk::text), '{pp}', pp::text),
      '{toko}', toko::text), '{trx}', trx::text);
    BEGIN
      EXECUTE perintah;
      -- Isian diterima: lempar error buatan supaya barisnya ikut dibatalkan.
      RAISE EXCEPTION 'diterima';
    EXCEPTION
      WHEN raise_exception THEN
        IF kasus.harapan IS NULL THEN
          lolos := lolos + 1;
        ELSE
          gagal := gagal + 1;
          rincian := rincian || E'\n  GAGAL ' || kasus.kode || ': isian salah diterima';
        END IF;
      WHEN OTHERS THEN
        GET STACKED DIAGNOSTICS nama_constraint = CONSTRAINT_NAME;
        IF nama_constraint = kasus.harapan THEN
          lolos := lolos + 1;
        ELSE
          gagal := gagal + 1;
          rincian := rincian || E'\n  GAGAL ' || kasus.kode || ': ditolak oleh '
            || coalesce(nullif(nama_constraint, ''), SQLERRM);
        END IF;
    END;
  END LOOP;

  -- 3. Nilai bawaan dari data uji di langkah 1, yang sengaja tidak mengisi kolom itu.
  IF (SELECT cara_beli FROM produk WHERE id_produk = pk) = 'keranjang' THEN
    lolos := lolos + 1;
  ELSE
    gagal := gagal + 1;
    rincian := rincian || E'\n  GAGAL D01: cara_beli bawaan bukan keranjang';
  END IF;
  IF (SELECT status FROM transaksi WHERE id_transaksi = trx) = 'menunggu_bayar' THEN
    lolos := lolos + 1;
  ELSE
    gagal := gagal + 1;
    rincian := rincian || E'\n  GAGAL D02: status transaksi bawaan bukan menunggu_bayar';
  END IF;
  IF (SELECT status FROM permintaan_produk WHERE id_permintaan = minta) = 'baru' THEN
    lolos := lolos + 1;
  ELSE
    gagal := gagal + 1;
    rincian := rincian || E'\n  GAGAL D03: status permintaan bawaan bukan baru';
  END IF;
  IF (SELECT aktif FROM toko_mitra WHERE id_toko = toko) THEN
    lolos := lolos + 1;
  ELSE
    gagal := gagal + 1;
    rincian := rincian || E'\n  GAGAL D04: toko mitra baru tidak aktif';
  END IF;

  -- 4. Cascade, masing-masing di blok sendiri supaya error tidak menghentikan ringkasan.
  BEGIN
    DELETE FROM produk WHERE id_produk = ph;
    IF EXISTS (SELECT 1 FROM detail_keranjang WHERE produk_id = ph)
      OR EXISTS (SELECT 1 FROM produk_toko WHERE produk_id = ph)
      OR EXISTS (SELECT 1 FROM foto_produk WHERE product_id = ph) THEN
      gagal := gagal + 1;
      rincian := rincian || E'\n  GAGAL C01: isi keranjang, produk_toko, atau foto tertinggal setelah produk dihapus';
    ELSE
      lolos := lolos + 1;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    gagal := gagal + 1;
    rincian := rincian || E'\n  GAGAL C01: produk tidak bisa dihapus: ' || SQLERRM;
  END;
  BEGIN
    DELETE FROM toko_mitra WHERE id_toko = toko;
    IF EXISTS (SELECT 1 FROM produk_toko WHERE toko_id = toko) THEN
      gagal := gagal + 1;
      rincian := rincian || E'\n  GAGAL C02: produk_toko tertinggal setelah toko dihapus';
    ELSE
      lolos := lolos + 1;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    gagal := gagal + 1;
    rincian := rincian || E'\n  GAGAL C02: toko tidak bisa dihapus: ' || SQLERRM;
  END;

  -- 5. Ringkasan sengaja dikirim sebagai error supaya semua data uji di atas dibatalkan.
  RAISE EXCEPTION 'Uji skema 3.1 (toko) selesai: % lolos, % gagal.%', lolos, gagal, rincian;
END
$uji$;
```

## TKO-02: Admin menghapus produk yang ada di keranjang pelanggan

- **Kode tugas:** 3.1
- **Peran:** pelanggan dan admin
- **Persiapan data:** migrasi 3.1 sudah diterapkan. Siapkan satu akun `user` dan satu akun `admin` (`CONTRIBUTING.md` bagian 6.4). Admin membuat satu produk uji baru di `/admin/produk`, supaya produk itu belum punya transaksi atau permintaan.
- **Langkah:**
  1. Login sebagai `user`, buka `/toko`, masukkan produk uji ke keranjang, lalu buka `/toko/keranjang`.
  2. Di browser lain atau jendela private, login sebagai admin, buka `/admin/produk`, lalu hapus produk uji.
  3. Kembali ke akun `user`, lalu muat ulang `/toko/keranjang`.
  4. Di SQL Editor Neon, jalankan `SELECT count(*) FROM detail_keranjang WHERE produk_id = <id produk uji>;`.
- **Hasil yang diharapkan:**
  - Langkah 2: dialog tertutup dan produk hilang dari daftar admin. Sebelum 3.1, penghapusan ini gagal dengan pesan "Terjadi kesalahan. Silakan coba lagi." karena produk masih ada di keranjang pelanggan.
  - Langkah 3: produk uji tidak ada lagi di keranjang, dan halaman tidak error.
  - Langkah 4: hasilnya `0`.
- **Keadaan gagal yang dicek:** produk yang sudah punya transaksi atau permintaan tetap tidak bisa dihapus (kasus `H01` dan `H02` di `TKO-01`). Lewat halaman admin, penghapusan itu menampilkan "Terjadi kesalahan. Silakan coba lagi.", dan foto ImageKit produk itu sudah terlanjur terhapus karena `hapusProduk()` menghapus foto lebih dulu. Urutan itu diperbaiki di 3.6 (#175).
- **Hasil uji terakhir:** belum diuji

## TKO-10: Admin memilih cara beli produk

- **Kode tugas:** 3.6, 3.12
- **Peran:** admin
- **Persiapan data:** satu akun admin (`CONTRIBUTING.md` bagian 6.4)
- **Langkah:**
  1. Buka `/admin/produk`, tambah produk baru, pilih cara beli "Permintaan", simpan.
  2. Edit produk yang sama, ubah cara beli menjadi "Keranjang", simpan.
  3. Di SQL Editor, jalankan `SELECT cara_beli FROM produk ORDER BY id_produk DESC LIMIT 1;`.
  4. Edit produk yang sama lagi. Di DevTools (Elements), ubah `value="permintaan"` pada pilihan "Permintaan" menjadi `value="grosir"`, pilih "Permintaan", lalu simpan. Ulangi untuk form tambah produk.
- **Hasil yang diharapkan:**
  - Langkah 3: nilai `cara_beli` sesuai pilihan terakhir, bukan tetap `keranjang`.
  - Langkah 4: form menampilkan "Cara beli tidak valid", dan `cara_beli` di database tetap `keranjang` (jalankan lagi query langkah 3). Form tambah juga menolak dan tidak membuat produk baru.
- **Keadaan gagal yang dicek:** cara beli di luar daftar ditolak di server (`skemaCaraBeli.safeParse`, tanpa `as` sejak 3.12). Belum login atau bukan admin ditolak `requireAdmin()`.
- **Hasil uji terakhir:** belum diuji

## TKO-11: Pelanggan mengajukan permintaan produk by request

- **Kode tugas:** 3.6, 3.12
- **Peran:** pelanggan
- **Persiapan data:** satu akun `user` dengan profil lengkap, satu produk `cara_beli = 'permintaan'` berstatus aktif.
- **Langkah:**
  1. Login sebagai `user`, buka detail produk permintaan.
  2. Pastikan nama, telepon, dan alamat terisi awal dari profil, isi jumlah kg (mis. `2.5`), lalu kirim form.
  3. Di SQL Editor, jalankan `SELECT count(*), max(jumlah_kg) FROM permintaan_produk WHERE produk_id = <id produk>;` dan catat jumlahnya.
  4. Tanpa memuat ulang halaman, klik **Ajukan permintaan lain**.
  5. Jalankan lagi query langkah 3.
- **Hasil yang diharapkan:**
  - Langkah 2: form diganti pesan "Permintaan terkirim…" dengan tautan **Lihat Permintaan Saya** (ke `/toko/permintaan`) dan tombol **Ajukan permintaan lain**. Tombol "Ajukan permintaan" tidak tampil lagi, jadi isian yang sama tidak bisa dikirim dua kali.
  - Langkah 3: ada satu baris baru berstatus `baru` dengan `jumlah_kg` sesuai isian.
  - Langkah 4: form tampil lagi dengan nama, telepon, dan alamat dari profil, sedangkan jumlah kg dan catatan kosong.
  - Langkah 5: jumlah baris sama dengan langkah 3. Membuka form lagi tidak membuat baris baru.
- **Keadaan gagal yang dicek:**
  - Belum login atau sesi idle: form tidak tampil, diganti tombol "Masuk untuk mengajukan permintaan". Alur kembali ke produk setelah masuk ada di `TKO-14`.
  - Sesi berakhir saat form sudah terbuka (misalnya logout di tab lain, lalu kirim dari tab ini): ditolak dengan "Silakan login terlebih dahulu." (atau "Sesi Anda telah berakhir…" jika idle) dari `ajukanPermintaan()`, dan tidak ada baris baru. Jumlah kg dan catatan yang diketik ikut kosong, karena aksi tidak mengembalikan isian saat sesi gagal. Setelah dimuat ulang, tombol masuk tampil.
  - Akun admin: ditolak dengan "Hanya akun pelanggan yang dapat mengajukan permintaan."
  - Produk `cara_beli = 'keranjang'`: ditolak dengan "Produk ini dibeli lewat keranjang, bukan permintaan."
  - Produk tidak aktif atau tidak ada: ditolak.
  - Jumlah kg `0`, negatif, teks, atau lebih dari dua desimal: ditolak dengan pesan per isian.
- **Hasil uji terakhir:** belum diuji

## TKO-12: Etalase dan detail menampilkan cara yang sesuai

- **Kode tugas:** 3.6, 3.12
- **Peran:** publik dan pelanggan
- **Persiapan data:** satu produk `cara_beli = 'permintaan'` dan satu produk `cara_beli = 'keranjang'`, keduanya aktif. Satu akun `user`.
- **Langkah:**
  1. Buka `/toko`. Pastikan produk permintaan memiliki penanda "Permintaan" dan produk keranjang tidak.
  2. Tanpa login, buka detail produk permintaan.
  3. Login sebagai `user`, buka lagi detail produk permintaan.
  4. Buka detail produk keranjang.
- **Hasil yang diharapkan:**
  - Langkah 2: panel kanan menampilkan "Ajukan permintaan" dengan tombol "Masuk untuk mengajukan permintaan", tanpa stepper, tombol "+ Keranjang", dan baris "Stok tersedia".
  - Langkah 3: panel kanan menampilkan form permintaan, tetap tanpa baris "Stok tersedia".
  - Langkah 4: baris "Stok tersedia" dengan jumlah stok, stepper, dan tombol "+ Keranjang" tetap tampil seperti sebelumnya.
- **Keadaan gagal yang dicek:** produk permintaan dengan stok 0 tetap menampilkan form permintaan tanpa baris stok (stok tidak relevan).
- **Hasil uji terakhir:** belum diuji

## TKO-13: Keranjang menolak produk by request

- **Kode tugas:** 3.6
- **Peran:** pelanggan
- **Persiapan data:** satu akun `user`, satu produk `cara_beli = 'permintaan'` aktif.
- **Langkah:**
  1. Login sebagai `user`. Panggil `tambahKeKeranjang` dengan `produkId` produk permintaan dan `jumlah` 1.
  2. Di SQL Editor, jalankan `SELECT count(*) FROM detail_keranjang WHERE produk_id = <id produk permintaan>;`.
- **Hasil yang diharapkan:** langkah 1: `ok: false`, error "Produk ini diajukan lewat permintaan, bukan keranjang." Langkah 2: `0`, tidak ada baris baru di keranjang.
- **Keadaan gagal yang dicek:** produk keranjang tetap bisa masuk keranjang seperti biasa.
- **Hasil uji terakhir:** belum diuji

## TKO-14: Kembali ke produk permintaan setelah masuk

- **Kode tugas:** 3.12
- **Peran:** pengunjung, pelanggan
- **Persiapan data:** satu produk `cara_beli = 'permintaan'` aktif (catat ID-nya). Akun A berperan `user` dengan email dan password serta profil lengkap. Akun Google B yang sudah pernah login dengan profil lengkap. Akun Google C yang belum pernah login (test user di Google Cloud Console). Login Google diuji di `pnpm dev` (localhost) atau lewat ngrok (`CONTRIBUTING.md` bagian 5.1).
- **Langkah:**
  1. Tanpa login, buka `/toko/detail/<id>`, klik **Masuk untuk mengajukan permintaan**, lalu masuk sebagai A dengan email dan password.
  2. Logout. Ulangi langkah 1, tetapi klik **Lanjutkan dengan Google** dan pilih akun B.
  3. Logout. Ulangi langkah 1 dengan akun Google C, lalu isi form lengkapi profil dan simpan.
  4. Logout. Ulangi langkah 1, klik **Daftar sekarang**, daftar akun baru, lalu masuk dengan akun itu.
  5. Login sebagai A, biarkan sampai sesi idle (30 menit), lalu buka lagi `/toko/detail/<id>` dan klik tombol masuk.
- **Hasil yang diharapkan:**
  - Langkah 1: URL halaman login berisi `callbackUrl=%2Ftoko%2Fdetail%2F<id>`. Setelah masuk, kembali ke `/toko/detail/<id>` dengan form terisi nama, telepon, dan alamat A.
  - Langkah 2: setelah Google, kembali ke `/toko/detail/<id>` (lewat `/lengkapi-profil` tanpa menampilkan form) dengan form terisi dari profil B.
  - Langkah 3: form lengkapi profil tampil. Setelah disimpan, kembali ke `/toko/detail/<id>` dengan form terisi dari profil yang baru diisi.
  - Langkah 4: URL halaman daftar dan halaman login sesudahnya tetap berisi `callbackUrl`. Setelah masuk, kembali ke produk yang sama.
  - Langkah 5: tombol masuk tampil, bukan form. Setelah masuk lagi, kembali ke produk yang sama.
- **Keadaan gagal yang dicek:**
  - Buka `/auth/login?callbackUrl=//example.com`, `/auth/login?callbackUrl=https://example.com`, dan `/auth/login?callbackUrl=%2F%5Cexample.com`, lalu masuk sebagai A: semuanya ke beranda, tidak ke `example.com`.
  - Buka `/lengkapi-profil?callbackUrl=//example.com` saat login sebagai B: dialihkan ke beranda.
  - Tanpa `callbackUrl`, login tetap seperti sebelumnya: admin ke `/admin`, akun lain ke beranda, dan Google ke `/lengkapi-profil` lalu beranda.
  - Login admin dari tombol masuk kembali ke produk dan form tampil, tetapi pengiriman ditolak "Hanya akun pelanggan yang dapat mengajukan permintaan." (`TKO-11`).
- **Hasil uji terakhir:** belum diuji

## Data uji bersama untuk checkout (3.8)

Jalankan di SQL Editor branch Neon pribadimu (`CONTRIBUTING.md` bagian 6.5). Ganti `<email akun uji>` dengan email akun berperan `user`. Skenario yang menunggu notifikasi Midtrans memakai `pnpm build`, `pnpm start`, dan ngrok, dengan URL notifikasi di dashboard Midtrans sandbox diarahkan ke `https://<domain-ngrok>/api/midtrans/notification` (`CONTRIBUTING.md` bagian 5.1). Permintaan yang masuk dan responsnya terlihat di `http://127.0.0.1:4040`.

Sejak 3.14, setiap checkout juga membatalkan pesanan `menunggu_bayar` milik siapa pun yang batas bayarnya sudah lewat lebih dari 15 menit, lalu mengembalikan stoknya. Sebelum skenario yang menghitung stok, pastikan query pesanan tertinggal di bawah tidak mengembalikan baris. Jika ada, stok produk uji bisa bertambah saat checkout.

Sejak 3.16, detail produk, keranjang, dan checkout menampilkan stok tersedia: `jumlah_stok` ditambah isi pesanan seperti itu yang belum dibersihkan. Jadi angka di halaman bisa lebih besar daripada hasil query stok di bawah sampai ada checkout berikutnya. Halaman admin produk tetap menampilkan `jumlah_stok`.

```sql
-- Dua produk keranjang untuk checkout: stok 5 dan stok 1 (kasus batas: dibeli sampai 0).
INSERT INTO produk (nama_produk, jenis_produk, harga_produk, jumlah_stok)
VALUES ('Uji 3.8 Kompos', 'Kompos', 25000, 5), ('Uji 3.8 Pupuk', 'Pupuk', 15000, 1);

-- Periksa pesanan terbaru akun uji beserta pembayarannya.
SELECT t.id_transaksi, t.status, t.total_harga, p.order_id, p.jumlah,
       p.status_pembayaran, p.tanggal_kedaluwarsa, p.redirect_url IS NOT NULL AS ada_url
FROM transaksi t
JOIN pembayaran_toko p ON p.transaksi_id = t.id_transaksi
WHERE t.id_user = (SELECT id_user FROM users WHERE email = '<email akun uji>')
ORDER BY t.id_transaksi DESC;

-- Periksa stok produk uji dan isi keranjang akun uji.
SELECT nama_produk, jumlah_stok FROM produk WHERE nama_produk LIKE 'Uji 3.8 %';
SELECT d.produk_id, d.jumlah_produk
FROM detail_keranjang d
JOIN keranjang k ON k.id_keranjang = d.keranjang_id
WHERE k.id_user = (SELECT id_user FROM users WHERE email = '<email akun uji>');

-- Pesanan tertinggal: menunggu_bayar milik akun mana pun yang berisi produk uji (3.14).
SELECT t.id_transaksi, t.id_user, p.order_id, p.tanggal_kedaluwarsa
FROM transaksi t
JOIN pembayaran_toko p ON p.transaksi_id = t.id_transaksi
WHERE t.status = 'menunggu_bayar'
  AND EXISTS (
    SELECT 1
    FROM detail_transaksi d
    JOIN produk pr ON pr.id_produk = d.produk_id
    WHERE d.transaksi_id = t.id_transaksi AND pr.nama_produk LIKE 'Uji 3.8 %'
  );
```

## TKO-20: Checkout dan bayar di sandbox berhasil

- **Kode tugas:** 3.8
- **Peran:** pelanggan
- **Persiapan data:** data uji bersama checkout. Profil akun uji berisi nama, telepon, dan alamat.
- **Langkah:**
  1. Login dengan akun uji. Dari `/toko`, masukkan 2 "Uji 3.8 Kompos" dan 1 "Uji 3.8 Pupuk" ke keranjang.
  2. Buka `/toko/keranjang`. Periksa Total, lalu klik **Checkout**.
  3. Di `/toko/checkout`, periksa ringkasan, keterangan ongkir, dan isian penerima. Klik **Bayar**.
  4. Selesaikan pembayaran di halaman Snap sandbox, lalu tunggu notifikasi masuk.
  5. Jalankan query periksa di data uji bersama.
- **Hasil yang diharapkan:**
  - Langkah 2: Total Rp65.000 (tanpa ongkos kirim) dan keterangan bahwa ongkir diatur di luar sistem.
  - Langkah 3: isian penerima terisi dari profil, total Rp65.000, keterangan ongkir tampil. Setelah Bayar, browser pindah ke Snap.
  - Langkah 4: Snap menagih Rp65.000. Notifikasi dijawab `200 {"received":true}`.
  - Langkah 5: transaksi `dibayar`, `total_harga` dan `jumlah` 65000.00, pembayaran `berhasil`, `order_id` berawalan `toko-`, `tanggal_kedaluwarsa` 6 jam setelah Bayar, `ada_url` true. Stok Kompos 3, stok Pupuk 0. Keranjang kosong.
- **Keadaan gagal yang dicek:** Bayar yang diklik dua kali cepat hanya membuat satu transaksi.
- **Hasil uji terakhir:** belum diuji

## TKO-21: Pembayaran kedaluwarsa atau dibatalkan mengembalikan stok satu kali

- **Kode tugas:** 3.8
- **Peran:** pelanggan
- **Persiapan data:** data uji bersama checkout dengan stok awal, keranjang berisi 2 Kompos.
- **Langkah:**
  1. Checkout sampai Snap terbuka, pilih transfer bank (virtual account) supaya transaksi `pending`. Catat stok Kompos (seharusnya berkurang 2).
  2. Di dashboard Midtrans sandbox, buka transaksi itu lalu **Cancel**. Tunggu notifikasi masuk.
  3. Kirim ulang notifikasi yang sama dari terminal (`transaction_id` dari `http://127.0.0.1:4040`):
     ```bash
     curl -i -X POST https://<domain-ngrok>/api/midtrans/notification -H "Content-Type: application/json" --data "{\"transaction_id\":\"<transaction_id>\"}"
     ```
  4. Ulangi langkah 1, lalu biarkan sampai kedaluwarsa (6 jam), atau ubah `expiry` sementara di laptop saja untuk uji cepat tanpa di-commit.
- **Hasil yang diharapkan:**
  - Langkah 2: transaksi `dibatalkan`, pembayaran `dibatalkan`, stok Kompos kembali seperti awal. Keranjang tetap kosong.
  - Langkah 3: dijawab `200 {"received":true}`, dan stok **tidak** bertambah lagi.
  - Langkah 4: transaksi dan pembayaran `kedaluwarsa`, stok kembali satu kali.
- **Keadaan gagal yang dicek:** notifikasi ganda tidak mengembalikan stok dua kali.
- **Hasil uji terakhir:** belum diuji

## TKO-22: Kartu ditolak, pesanan tetap menunggu bayar, lalu bayar dengan cara lain berhasil

- **Kode tugas:** 3.8, 3.14
- **Peran:** pelanggan
- **Persiapan data:** data uji bersama checkout, keranjang berisi 1 Kompos. Catat stok Kompos sebelum checkout.
- **Langkah:**
  1. Checkout sampai Snap terbuka, lalu bayar dengan kartu kredit uji sandbox yang hasilnya ditolak (lihat daftar kartu uji di dokumentasi sandbox Midtrans). Jangan tutup Snap.
  2. Tunggu notifikasi `deny`, lalu jalankan query periksa dan query ini (`<order_id>` dari query periksa):
     ```sql
     SELECT status_pembayaran, midtrans_transaction_id, redirect_url
     FROM pembayaran_toko WHERE order_id = '<order_id>';
     ```
  3. Di Snap yang sama, bayar dengan cara lain yang berhasil, misalnya kartu uji yang berhasil. Jika Snap sudah tertutup, buka lagi `redirect_url` dari query langkah 2. Tunggu notifikasi, lalu jalankan query periksa lagi dan periksa log server.
- **Hasil yang diharapkan:**
  - Langkah 2: notifikasi dijawab `200 {"received":true}`. Transaksi tetap `menunggu_bayar`, pembayaran tetap `pending` dengan `midtrans_transaction_id` terisi, stok Kompos tetap berkurang 1, dan keranjang tetap kosong.
  - Langkah 3: notifikasi dijawab `200`. Transaksi `dibayar`, pembayaran `berhasil`, stok Kompos tidak berubah lagi, dan log server tidak menulis "Pembayaran toko … berhasil, tetapi …".
- **Keadaan gagal yang dicek:** `deny` tidak membatalkan pesanan dan tidak mengembalikan stok, jadi pembayaran berikutnya dengan `order_id` yang sama tidak perlu dikembalikan manual. Jika Snap tidak mengizinkan mencoba lagi setelah kartu ditolak, catat di kolom hasil uji: pesanan itu baru batal setelah lewat batas bayar (TKO-27).
- **Hasil uji terakhir:** belum diuji

## TKO-23: Checkout ditolak karena isi keranjang

- **Kode tugas:** 3.8
- **Peran:** pelanggan
- **Persiapan data:** data uji bersama checkout.
- **Langkah:**
  1. Keranjang kosong: buka `/toko/checkout`.
  2. Masukkan 1 Kompos, lalu jalankan `UPDATE produk SET cara_beli = 'permintaan' WHERE nama_produk = 'Uji 3.8 Kompos';` dan muat ulang `/toko/checkout`. Kembalikan ke `'keranjang'`, lalu ulangi dengan `status_produk = 'nonaktif'`.
  3. Kembalikan produk ke `aktif`, isi keranjang 3 Kompos, lalu jalankan `UPDATE produk SET jumlah_stok = 2 WHERE nama_produk = 'Uji 3.8 Kompos';` dan muat ulang `/toko/checkout`.
  4. Kembalikan stok ke 5, buka `/toko/checkout` (tombol Bayar aktif). **Tanpa memuat ulang**, jalankan `UPDATE produk SET jumlah_stok = 2 …`, lalu klik **Bayar**.
  5. Ulangi langkah 4 dengan `cara_beli = 'permintaan'` sebagai pengganti perubahan stok.
- **Hasil yang diharapkan:**
  - Langkah 1: "Keranjang Anda kosong…" dengan tombol Kembali ke Toko, tanpa form.
  - Langkah 2: produk ditandai merah ("hanya bisa dibeli lewat form permintaan" atau "sudah tidak dijual") dan tombol Bayar mati.
  - Langkah 3: produk ditandai "Stok tersisa 2…" dan tombol Bayar mati.
  - Langkah 4: pesan "Stok tidak cukup untuk sebagian produk di keranjang…", bukan halaman error. Tidak ada transaksi baru, stok tetap 2, keranjang tetap berisi 3 Kompos.
  - Langkah 5: pesan "Ada produk di keranjang yang sudah tidak dijual atau hanya bisa dibeli lewat permintaan…". Tidak ada transaksi baru, keranjang tidak berubah.
- **Keadaan gagal yang dicek:** keranjang kosong, produk permintaan, produk nonaktif, stok kurang (di halaman dan di server).
- **Hasil uji terakhir:** belum diuji

## TKO-24: Akses dan isian checkout

- **Kode tugas:** 3.8
- **Peran:** publik, pelanggan, admin
- **Persiapan data:** data uji bersama checkout, keranjang akun uji berisi 1 Kompos. Satu akun admin (`CONTRIBUTING.md` bagian 6.4).
- **Langkah:**
  1. Tanpa login, buka `/toko/checkout`.
  2. Login dengan akun uji, biarkan sesi sampai idle, lalu klik **Bayar**.
  3. Login lagi, kosongkan nama penerima, isi telepon `123`, alamat `abc`, catatan lebih dari 500 karakter (lewat DevTools, hapus `maxLength`), lalu klik **Bayar**.
  4. Login sebagai admin, buka `/toko/checkout`.
- **Hasil yang diharapkan:**
  - Langkah 1: dialihkan ke `/auth/login`.
  - Langkah 2: pesan "Sesi Anda telah berakhir…", tidak ada transaksi baru.
  - Langkah 3: pesan per isian ("Nama penerima wajib diisi.", "Nomor telepon 9–15 angka…", "Alamat harus memiliki 5-200 karakter!", "Catatan paling banyak 500 karakter."). Isian yang lain tetap terisi. Tidak ada transaksi baru.
  - Langkah 4: "Hanya akun pelanggan yang dapat membeli produk.", tanpa form.
- **Keadaan gagal yang dicek:** belum login, sesi idle, isian tidak valid, akun admin.
- **Hasil uji terakhir:** belum diuji

## TKO-25: Midtrans gagal membuat transaksi

- **Kode tugas:** 3.8
- **Peran:** pelanggan
- **Persiapan data:** data uji bersama checkout, keranjang berisi 2 Kompos. Di laptop, ubah sementara `MIDTRANS_SERVER_KEY` di `.env.local` menjadi nilai salah, lalu jalankan ulang server.
- **Langkah:**
  1. Buka `/toko/checkout`, klik **Bayar**.
  2. Jalankan query periksa. Kembalikan `MIDTRANS_SERVER_KEY` setelah selesai.
- **Hasil yang diharapkan:** pesan "Pembayaran belum dapat dibuat. Silakan coba beberapa saat lagi." Transaksi terbaru `dibatalkan`, pembayaran `gagal`, stok Kompos kembali seperti awal, dan keranjang kembali berisi 2 Kompos.
- **Keadaan gagal yang dicek:** stok dan keranjang tidak hilang saat Midtrans gagal.
- **Hasil uji terakhir:** belum diuji

## TKO-26: Notifikasi langganan dan event tetap jalan

- **Kode tugas:** 3.8
- **Peran:** pelanggan
- **Persiapan data:** sesuai skenario yang diulang.
- **Langkah:** ulangi `LGN-20`, `LGN-29`, `LGN-30`, dan `LGN-31` di `docs/qa/langganan.md`. Untuk toko, ulangi `LGN-30` dengan mengubah `pembayaran_toko.jumlah` sebelum membayar.
- **Hasil yang diharapkan:** hasil langganan sama dengan yang tertulis di skenario itu. Notifikasi toko dengan nominal yang diubah dijawab `400 {"error":"Nominal transaksi tidak cocok."}`, dan pesanan tetap `menunggu_bayar`.
- **Keadaan gagal yang dicek:** cabang toko tidak mengubah kontrak webhook untuk langganan.
- **Hasil uji terakhir:** belum diuji

## TKO-27: Pesanan lewat batas dibatalkan saat checkout berikutnya

- **Kode tugas:** 3.14, 3.16
- **Peran:** pelanggan (dua akun)
- **Persiapan data:** data uji bersama checkout dengan stok awal (Kompos 5, Pupuk 1), dan query pesanan tertinggal tidak mengembalikan baris. Dua akun berperan `user` dengan profil lengkap: akun A (akun uji) dan akun B. Skenario ini tidak menunggu notifikasi Midtrans, jadi ngrok tidak wajib.
- **Langkah:**
  1. Login sebagai A. Checkout 2 Kompos, klik **Bayar**, lalu tutup Snap tanpa memilih cara bayar. Ulangi dengan 1 Kompos. Catat `order_id` kedua pesanan dari query periksa.
  2. Mundurkan batas bayar kedua pesanan A sehingga baru lewat 10 menit, masih dalam tenggang 15 menit:
     ```sql
     UPDATE pembayaran_toko SET tanggal_kedaluwarsa = now() - interval '10 minutes'
     WHERE order_id IN ('<order_id 1>', '<order_id 2>');
     ```
  3. Dalam 5 menit setelah `UPDATE` itu, login sebagai B di browser lain atau jendela samaran. Checkout 1 Pupuk, klik **Bayar**, lalu tutup Snap. Jalankan query periksa untuk akun A dan query stok.
  4. Jalankan lagi `UPDATE` di langkah 2 dengan `interval '16 minutes'`. Sebagai B, buka detail "Uji 3.8 Kompos".
  5. Sebagai B, masukkan 1 Kompos ke keranjang, buka `/toko/checkout`, isi telepon `123`, lalu klik **Bayar**. Jalankan query periksa untuk akun A.
  6. Perbaiki telepon, klik **Bayar**, lalu tutup Snap. Jalankan query periksa untuk akun A dan B, query stok, dan query keranjang akun A.
- **Hasil yang diharapkan:**
  - Langkah 1: kedua pesanan A `menunggu_bayar` dengan pembayaran `pending`. Stok Kompos 2.
  - Langkah 3: kedua pesanan A tetap `menunggu_bayar`, karena batasnya belum lewat 15 menit. Stok Kompos 2, Pupuk 0.
  - Langkah 4: detail Kompos menampilkan stok 5: `jumlah_stok` 2 ditambah 3 Kompos dari kedua pesanan A yang sudah lewat batas tetapi belum dibersihkan (stok tersedia, 3.16). Database belum berubah karena belum ada checkout sejak batasnya lewat.
  - Langkah 5: pesan "Nomor telepon 9–15 angka…" di isian telepon. Kedua pesanan A tetap `menunggu_bayar`, karena pembersihan baru berjalan setelah isian valid.
  - Langkah 6: kedua pesanan A dan pembayarannya `kedaluwarsa`. Stok Kompos 4: 3 Kompos dari kedua pesanan A kembali, lalu berkurang 1 untuk pesanan baru B. Pesanan Pupuk milik B tetap `menunggu_bayar`, Pupuk tetap 0. Keranjang A tetap kosong.
- **Keadaan gagal yang dicek:** pesanan yang masih dalam tenggang tidak dibatalkan; isian tidak valid tidak menjalankan pembersihan; dua pesanan berisi produk yang sama mengembalikan stok sebanyak jumlah keduanya, bukan salah satunya.
- **Hasil uji terakhir:** belum diuji

## TKO-28: Notifikasi `expire` setelah dibersihkan tidak mengembalikan stok dua kali

- **Kode tugas:** 3.14
- **Peran:** pelanggan (dua akun)
- **Persiapan data:** seperti TKO-27: stok awal, akun A dan B, dan query pesanan tertinggal tidak mengembalikan baris. Server dijalankan dengan `pnpm build`, `pnpm start`, dan ngrok seperti di data uji bersama.
- **Langkah:**
  1. Login sebagai A. Checkout 2 Kompos sampai Snap terbuka, lalu pilih transfer bank (virtual account) supaya transaksinya `pending` di Midtrans. Tunggu notifikasi `pending`, lalu catat `order_id` dari query periksa.
  2. Mundurkan batas bayar pesanan itu sehingga lewat 16 menit:
     ```sql
     UPDATE pembayaran_toko SET tanggal_kedaluwarsa = now() - interval '16 minutes'
     WHERE order_id = '<order_id>';
     ```
  3. Login sebagai B di browser lain. Checkout 1 Pupuk, klik **Bayar**, lalu tutup Snap. Jalankan query periksa untuk akun A dan query stok.
  4. Minta Midtrans mengakhiri transaksi A lewat Expire API sandbox. `<server key>` adalah nilai `MIDTRANS_SERVER_KEY` sandbox di `.env.local`. Jangan menyalinnya ke dokumen, issue, atau chat:
     ```bash
     curl -i -X POST -u "<server key>:" -H "Accept: application/json" https://api.sandbox.midtrans.com/v2/<order_id>/expire
     ```
     Tunggu notifikasi `expire` masuk di `http://127.0.0.1:4040`, lalu kirim ulang notifikasi itu seperti TKO-21 langkah 3.
  5. Jalankan query periksa untuk akun A dan query stok lagi.
  6. Ulangi langkah 1 dan 2 dengan pesanan baru A. Sebagai B, checkout 1 Kompos, klik **Bayar**, lalu tutup Snap. Setelah itu, bayar virtual account pesanan A yang baru lewat simulator sandbox Midtrans. Tunggu notifikasinya, lalu periksa log server, query periksa untuk akun A, dan query stok.
- **Hasil yang diharapkan:**
  - Langkah 3: pesanan A dan pembayarannya `kedaluwarsa`, stok Kompos kembali 5. Pesanan Pupuk milik B `menunggu_bayar`, Pupuk 0.
  - Langkah 4: Expire API menjawab dengan `status_code` `407`. Notifikasi `expire` dan kiriman ulangnya dijawab `200 {"received":true}`.
  - Langkah 5: pesanan A tetap `kedaluwarsa`, dan stok Kompos tetap 5, **bukan** 7.
  - Langkah 6: pesanan A yang baru sudah `kedaluwarsa` sebelum dibayar. Notifikasi pembayarannya dijawab `200`, pesanan tetap `kedaluwarsa`, stok Kompos tetap 4, dan log server menulis "Pembayaran toko … berhasil, tetapi pembayarannya sudah berstatus kedaluwarsa." Di production, admin mengembalikan uang pembayaran seperti ini.
- **Keadaan gagal yang dicek:** notifikasi `expire` dan kiriman ulangnya setelah pembersihan tidak mengembalikan stok lagi; pembayaran berhasil yang datang terlambat tidak menghidupkan pesanan yang sudah dibersihkan.
- **Hasil uji terakhir:** belum diuji

## TKO-29: Stok tersedia menghitung pesanan lewat batas sebelum dibersihkan

- **Kode tugas:** 3.16
- **Peran:** publik, pelanggan (dua akun), admin
- **Persiapan data:** seperti TKO-27: data uji bersama checkout dengan stok awal (Kompos 5, Pupuk 1), query pesanan tertinggal tidak mengembalikan baris, dan akun A dan B berperan `user` dengan profil lengkap. Keranjang B kosong. Satu akun admin (`CONTRIBUTING.md` bagian 6.4). Skenario ini tidak menunggu notifikasi Midtrans, jadi ngrok tidak wajib.
- **Langkah:**
  1. Login sebagai A. Checkout 2 Kompos, klik **Bayar**, lalu tutup Snap tanpa memilih cara bayar. Catat `order_id` dari query periksa.
  2. Login sebagai B di browser lain, lalu buka detail "Uji 3.8 Kompos". Buka juga detail yang sama di jendela samaran tanpa login.
  3. Mundurkan batas bayar pesanan A sehingga baru lewat 10 menit, masih dalam tenggang 15 menit:
     ```sql
     UPDATE pembayaran_toko SET tanggal_kedaluwarsa = now() - interval '10 minutes'
     WHERE order_id = '<order_id>';
     ```
     Dalam 5 menit setelah `UPDATE` itu, muat ulang detail Kompos sebagai B.
  4. Jalankan lagi `UPDATE` di langkah 3 dengan `interval '16 minutes'`. Muat ulang detail Kompos sebagai B dan di jendela samaran. Jalankan query stok dan query periksa untuk akun A.
  5. Login sebagai admin, buka `/admin/produk`, lalu klik **Edit** pada "Uji 3.8 Kompos". Klik **Update Produk** tanpa mengubah isian, lalu jalankan query stok.
  6. Sebagai B, naikkan jumlah di detail Kompos dengan tombol **+** sampai tombolnya mati. Sebelum menekan **+ Keranjang**, kembalikan batas bayar pesanan A ke masa depan:
     ```sql
     UPDATE pembayaran_toko SET tanggal_kedaluwarsa = now() + interval '1 hour'
     WHERE order_id = '<order_id>';
     ```
     Tanpa memuat ulang halaman, klik **+ Keranjang**.
  7. Jalankan lagi `UPDATE` di langkah 3 dengan `interval '16 minutes'`. Sebagai B, muat ulang detail Kompos, naikkan jumlah sampai tombol **+** mati, lalu klik **+ Keranjang**. Buka `/toko/keranjang`, lalu `/toko/checkout`.
  8. Klik **Bayar**, lalu tutup Snap. Jalankan query periksa untuk akun A dan B, dan query stok.
  9. Sebagai B, buka lagi detail Kompos.
- **Hasil yang diharapkan:**
  - Langkah 2: B dan pengunjung tanpa login sama-sama melihat "Stok tersedia" 3.
  - Langkah 3: tetap 3, karena batasnya belum lewat 15 menit.
  - Langkah 4: B dan pengunjung melihat 5. Query stok: Kompos tetap 3. Pesanan A tetap `menunggu_bayar` dengan pembayaran `pending`, karena database baru berubah saat ada checkout.
  - Langkah 5: kartu produk admin dan form Edit menampilkan stok 3 (`jumlah_stok`), bukan 5. Setelah disimpan, query stok tetap 3.
  - Langkah 6: tombol **+** mati di 5. Setelah **+ Keranjang** diklik, pesan "Jumlah melebihi stok yang tersedia." tampil di atas tombol dan keranjang B tetap kosong, karena server menghitung ulang stok tersedia (3), bukan memakai angka di halaman.
  - Langkah 7: detail kembali menampilkan 5 dan produk masuk keranjang. Keranjang berisi 5 Kompos dengan tombol **+** mati. Checkout tidak menandai stok kurang, dan tombol **Bayar** aktif.
  - Langkah 8: pesanan A dan pembayarannya `kedaluwarsa`. Pesanan baru B `menunggu_bayar` berisi 5 Kompos. Stok Kompos 0: 3 ditambah 2 dari pesanan A, lalu dikurangi 5. Hasil 2 berarti stok tersedia ikut tersimpan di langkah 5.
  - Langkah 9: "Stok tersedia" 0 dan tombol "Stok Habis", karena pesanan A yang sudah `kedaluwarsa` tidak dihitung lagi.
- **Keadaan gagal yang dicek:**
  - Pesanan yang masih dalam tenggang 15 menit tidak menambah stok tersedia.
  - Server memeriksa stok tersedia saat aksi keranjang dipanggil, bukan angka yang sudah tampil di halaman.
  - Halaman admin produk tetap membaca dan menyimpan `jumlah_stok`.
  - Pesanan yang sudah dibersihkan tidak dihitung dua kali.
  - Pengunjung tanpa login melihat stok tersedia yang sama, dan **+ Keranjang** mengarah ke `/auth/login`. Sesi B yang idle juga diarahkan ke `/auth/login` saat menekan **+ Keranjang**.
  - `/toko/detail/abc`, `/toko/detail/0`, `/toko/detail/1.5`, `/toko/detail/-3`, `/toko/detail/999999`, `/toko/detail/99999999999999999999`, dan detail produk nonaktif tetap 404. ID dicek `skemaIdProduk` di `page.tsx` sebelum query.
  - Produk tanpa pesanan lewat batas menampilkan stok yang sama dengan `jumlah_stok` (TKO-12 langkah 4).
- **Hasil uji terakhir:** belum diuji

## TKO-30: Admin menambah toko mitra beserta produk yang dijual

- **Kode tugas:** 3.4
- **Peran:** admin
- **Persiapan data:** satu akun admin (`CONTRIBUTING.md` bagian 6.4), minimal dua produk aktif dan satu produk nonaktif di `/admin/produk`.
- **Langkah:**
  1. Buka `/admin/toko-mitra`, klik **Tambah Toko**.
  2. Isi nama, alamat, link Google Maps (dari tombol **Bagikan** → **Salin link** di Google Maps), koordinat `-7.7829, 110.3671`, jam buka, kontak. Centang dua produk aktif dan centang **Toko aktif**. Simpan.
  3. Di SQL Editor, jalankan:
     ```sql
     SELECT t.id_toko, t.nama_toko, t.latitude, t.longitude, t.link_maps, t.aktif, count(pt.produk_id) AS jumlah_produk
     FROM toko_mitra t LEFT JOIN produk_toko pt ON pt.toko_id = t.id_toko
     WHERE t.nama_toko = '<nama toko uji>' GROUP BY t.id_toko;
     ```
- **Hasil yang diharapkan:**
  - Langkah 2: pesan "Toko berhasil disimpan." dan tombol menjadi "Tersimpan" (nonaktif). Buka `/admin/toko-mitra`: toko tampil dengan status Aktif dan "2 produk".
  - Langkah 3: `latitude` -7.782900, `longitude` 110.367100, `link_maps` sama dengan link yang ditempel, `aktif` true, `jumlah_produk` 2.
- **Keadaan gagal yang dicek:**
  - Koordinat berupa URL Google Maps atau format lain → ditolak dengan pesan per isian. Lebih dari enam angka di belakang koma (salinan Google Maps) diterima dan dibulatkan ke enam angka (sejak 3.5, lihat TKO-85).
  - Latitude di luar −11…6 (wilayah Indonesia, sejak 3.5, lihat TKO-85) atau longitude di luar −180…180 → ditolak dengan pesan rentang.
  - Nama atau alamat kosong → ditolak dengan pesan wajib diisi.
  - Link Google Maps kosong atau bukan link https Google Maps → ditolak dengan pesan per isian (sejak 3.5, lihat TKO-86).
  - ID produk nonaktif yang disisipkan lewat DevTools (ubah `value` checkbox) → tidak masuk `produk_toko`.
  - Centang produk kosong → toko tetap tersimpan dengan 0 produk.
  - Belum login atau akun bukan admin → dialihkan; Server Action menolak.
- **Hasil uji terakhir:** belum diuji

## TKO-31: Admin mengubah toko dan mengganti daftar produk

- **Kode tugas:** 3.4
- **Peran:** admin
- **Persiapan data:** satu toko mitra dari TKO-30 dengan dua produk, minimal tiga produk aktif.
- **Langkah:**
  1. Di `/admin/toko-mitra`, klik **Edit** pada toko uji.
  2. Ubah nama dan koordinat, hapus centang satu produk, centang satu produk lain. Simpan.
  3. Muat ulang form ubah dan jalankan query TKO-30 untuk toko yang sama.
- **Hasil yang diharapkan:**
  - Langkah 2: pesan "Perubahan toko disimpan."
  - Langkah 3: nilai baru tersimpan, centang sesuai pilihan terakhir, `jumlah_produk` sesuai (produk yang dilepas hilang, produk baru masuk). Tidak ada baris ganda di `produk_toko`.
- **Keadaan gagal yang dicek:**
  - ID toko tidak valid di URL (`/admin/toko-mitra/edit/abc`) → 404.
  - ID toko yang tidak ada (`/admin/toko-mitra/edit/999999`) → 404.
  - Isian tidak valid → pesan per isian, centang dan teks terakhir tetap tampil.
  - Toko lama yang belum punya link Google Maps → simpan ditolak dengan "Link Google Maps wajib diisi." sampai linknya diisi (sejak 3.5, lihat TKO-86).
- **Hasil uji terakhir:** belum diuji

## TKO-32: Admin menonaktifkan dan menghapus toko mitra

- **Kode tugas:** 3.4 (tombol Nonaktifkan diganti Hapus di PR #227, skenario disesuaikan di 3.5)
- **Peran:** admin
- **Persiapan data:** satu toko mitra aktif dengan dua produk dari TKO-30. Catat `id_toko`-nya: `SELECT id_toko FROM toko_mitra WHERE nama_toko = '<nama toko uji>';`.
- **Langkah:**
  1. Di `/admin/toko-mitra`, klik **Edit** pada toko uji, hapus centang **Toko aktif**, lalu simpan.
  2. Buka `/toko-terdekat` di jendela penyamaran (tanpa login).
  3. Kembali ke form ubah, centang lagi **Toko aktif**, simpan, lalu muat ulang `/toko-terdekat`.
  4. Di `/admin/toko-mitra`, klik **Hapus** pada toko uji, lalu klik **Batal** di dialog. Ulangi dengan menekan Esc.
  5. Klik **Hapus** lagi, lalu konfirmasi dengan **Hapus**. Jalankan:
     ```sql
     SELECT (SELECT count(*) FROM toko_mitra WHERE id_toko = <id_toko>) AS toko,
            (SELECT count(*) FROM produk_toko WHERE toko_id = <id_toko>) AS produk;
     ```
- **Hasil yang diharapkan:**
  - Langkah 1: pesan "Perubahan toko disimpan.". Di daftar admin statusnya Nonaktif, dan baris toko serta produknya tetap ada.
  - Langkah 2: toko uji tidak tampil.
  - Langkah 3: status kembali Aktif dan toko tampil lagi di `/toko-terdekat`.
  - Langkah 4: dialog tertutup dan tidak ada yang berubah.
  - Langkah 5: dialog tertutup, lalu toko hilang dari daftar admin dan dari `/toko-terdekat`. Query mengembalikan `toko` 0 dan `produk` 0.
- **Keadaan gagal yang dicek:** Batal dan Esc tidak menghapus; menghapus toko yang sudah dihapus di tab lain menampilkan "Toko tidak ditemukan atau sudah dihapus."; akun bukan admin tidak bisa memanggil aksi.
- **Hasil uji terakhir:** belum diuji

## TKO-33: Akses halaman admin toko mitra

- **Kode tugas:** 3.4
- **Peran:** publik, pelanggan, admin
- **Persiapan data:** satu akun `user` dan satu akun admin.
- **Langkah:**
  1. Tanpa login, buka `/admin/toko-mitra`, `/admin/toko-mitra/tambah`, dan `/admin/toko-mitra/edit/1`.
  2. Login sebagai `user`, ulangi ketiga URL.
  3. Login sebagai admin, biarkan sesi idle, lalu submit form tambah toko.
- **Hasil yang diharapkan:**
  - Langkah 1: dialihkan ke halaman login.
  - Langkah 2: dialihkan ke beranda (bukan admin).
  - Langkah 3: pesan "Sesi Anda telah berakhir…", tidak ada toko baru.
- **Keadaan gagal yang dicek:** belum login, bukan admin, sesi idle.
- **Hasil uji terakhir:** belum diuji

## TKO-40: Admin melihat daftar permintaan produk dengan filter status

- **Kode tugas:** 3.7
- **Peran:** admin
- **Persiapan data:** satu akun admin, minimal satu permintaan berstatus `baru` (TKO-11), dan satu permintaan berstatus `diproses` (ubah lewat SQL: `UPDATE permintaan_produk SET status='diproses' WHERE id_permintaan=<id>;`).
- **Langkah:**
  1. Login sebagai admin, lalu klik **Permintaan Produk** di sidebar (kategori Application, di bawah **Produk**).
  2. Klik tombol filter "Diproses".
  3. Klik tombol filter "Semua".
  4. Klik baris permintaan untuk membuka detail.
- **Hasil yang diharapkan:**
  - Langkah 1: menu **Permintaan Produk** aktif (juga di halaman detail, dan hanya menu itu). Daftar menampilkan semua permintaan, lengkap dengan nama produk, jumlah kg, nama pelanggan, status (badge warna), dan waktu update terakhir.
  - Langkah 2: hanya permintaan berstatus `diproses` yang tampil; lainnya tidak ada.
  - Langkah 3: semua permintaan tampil kembali.
  - Langkah 4: halaman detail menampilkan produk, jumlah, kontak PIC, alamat, catatan pelanggan, dan catatan admin, serta form ubah status.
- **Keadaan gagal yang dicek:**
  - URL `?status=xyz` (nilai di luar daftar) menghasilkan 404.
  - URL `?status=` kosong dianggap semua.
  - Akun `user` yang membuka `/admin/permintaan-produk` dialihkan ke login atau beranda (middleware).
- **Hasil uji terakhir:** belum diuji

## TKO-41: Admin mengubah status permintaan sesuai alur

- **Kode tugas:** 3.7, 3.17
- **Peran:** admin
- **Persiapan data:** satu permintaan berstatus `baru` yang dibuat lewat TKO-11.
- **Langkah:**
  1. Buka detail permintaan `baru`, pilih status `diproses`, isi catatan admin (mis. "Menunggu bahan"), simpan.
  2. Muat ulang halaman detail.
  3. Pilih status `selesai`, isi catatan admin "Sudah dikirim", simpan.
  4. Muat ulang; pastikan tidak ada pilihan status tujuan dari `selesai`.
  5. Di SQL Editor, jalankan `UPDATE permintaan_produk SET status = 'diproses' WHERE id_permintaan = <id permintaan uji>;` untuk mengembalikan status ke `diproses`. Muat ulang detail, pilih `dibatalkan`, lalu simpan.
- **Hasil yang diharapkan:**
  - Langkah 1: pesan sukses "Status permintaan <id> diubah ke Diproses." tampil di atas form, memakai label status, bukan nilai database `diproses`.
  - Langkah 2: badge status berubah menjadi `Diproses`, catatan admin muncul di bawah "Catatan admin". Pesan sukses tidak tampil lagi setelah halaman dimuat ulang.
  - Langkah 3: status berubah ke `Selesai`, catatan admin diperbarui. Form diganti teks "Permintaan berstatus Selesai tidak bisa diubah lagi.", dan pesan sukses "Status permintaan <id> diubah ke Selesai." tetap tampil di bawahnya.
  - Langkah 4: form menampilkan pesan "Permintaan berstatus Selesai tidak bisa diubah lagi." dan tidak ada tombol simpan.
  - Langkah 5: status `dibatalkan` berhasil. Teks "Permintaan berstatus Dibatalkan tidak bisa diubah lagi." dan pesan sukses "Status permintaan <id> diubah ke Dibatalkan." tampil.
- **Keadaan gagal yang dicek:**
  - Dua tab bersamaan di status `baru`: tab A mengubah ke `diproses`, tab B (yang belum di-refresh, masih menampilkan `baru`) mencoba mengubah ke `dibatalkan` → ditolak dengan pesan "Status sudah berubah di tempat lain. Muat ulang halaman." karena `statusAsal` dari form tab B adalah `baru`, bukan `diproses`.
  - Transisi yang tidak diizinkan ditolak di server, bukan hanya disembunyikan di form: di detail permintaan `diproses`, ubah `value` salah satu opsi status menjadi `baru` lewat DevTools lalu simpan. Pesan gagal "Status tidak bisa berubah dari Diproses ke Baru." tampil dengan label status (bukan `diproses` dan `baru`), catatan yang diketik tetap ada, dan status tetap `diproses`.
  - Akun `user` memanggil `ubahStatusPermintaan()` langsung → ditolak `requireAdmin()`.
- **Hasil uji terakhir:** belum diuji

## TKO-42: Pelanggan melihat riwayat permintaan dan membatalkan

- **Kode tugas:** 3.7, 3.17
- **Peran:** pelanggan dan pelanggan lain
- **Persiapan data:** dua akun `user` (A dan B), masing-masing membuat satu permintaan `baru` lewat TKO-11. Isi catatan admin permintaan A lewat SQL Editor: `UPDATE permintaan_produk SET catatan_admin = 'Catatan uji 3.17' WHERE id_permintaan = <id permintaan A>;`. Dari aplikasi, permintaan `baru` tidak bisa punya catatan admin, karena form admin selalu mengubah status saat menyimpan catatan.
- **Langkah:**
  1. Login sebagai A, buka `/toko/permintaan`.
  2. Di jendela private (sesi terpisah), login sebagai B, buka `/toko/permintaan`.
  3. Sebagai A, klik "Batalkan permintaan" pada permintaan miliknya.
  4. Di SQL Editor, jalankan `SELECT id_permintaan, status, catatan_admin FROM permintaan_produk WHERE id_permintaan IN (<id permintaan A>, <id permintaan B>);`.
- **Hasil yang diharapkan:**
  - Langkah 1: hanya permintaan milik A yang tampil, lengkap dengan badge Baru, keterangan "Menunggu ditinjau tim WW.", catatan, catatan tim "Catatan uji 3.17", dan tombol batalkan. Permintaan B tidak ada.
  - Langkah 2: hanya permintaan milik B yang tampil. Permintaan A tidak ada.
  - Langkah 3: tombol batalkan hilang, badge berubah menjadi Dibatalkan dengan keterangan "Permintaan dibatalkan.", dan catatan tim "Catatan uji 3.17" tetap tampil.
  - Langkah 4: permintaan A berstatus `dibatalkan` dengan `catatan_admin` tetap `Catatan uji 3.17`, tidak ikut kosong. Permintaan B tetap `baru` (tidak ikut batal).
- **Keadaan gagal yang dicek:**
  - Mencoba membatalkan permintaan yang statusnya sudah `diproses` (ubah lewat SQL) → ditolak dengan "Permintaan tidak bisa dibatalkan. Muat ulang halaman."
  - Memanggil `batalkanPermintaan()` dengan `idPermintaan` milik akun lain → ditolak (baris tidak cocok dengan `id_user` dari sesi).
  - Akun admin memanggil `batalkanPermintaan()` → hanya bisa membatalkan permintaannya sendiri (kolom `id_user` dari sesi), tidak bisa membatalkan permintaan pelanggan lain.
- **Hasil uji terakhir:** belum diuji

## TKO-43: Dari form permintaan ke riwayat, dengan keterangan setiap status

- **Kode tugas:** 3.17
- **Peran:** pelanggan dan admin
- **Persiapan data:** satu akun `user` dengan profil lengkap, satu akun admin, dan satu produk `cara_beli = 'permintaan'` berstatus aktif.
- **Langkah:**
  1. Login sebagai `user`, buka detail produk permintaan, lalu baca teks di atas form.
  2. Isi jumlah kg, kirim form, lalu klik **Lihat Permintaan Saya**.
  3. Di jendela private, login sebagai admin, buka permintaan tadi dari `/admin/permintaan-produk`, lalu ubah statusnya ke `diproses`. Sebagai pelanggan, muat ulang `/toko/permintaan`.
  4. Sebagai admin, ubah status permintaan itu ke `selesai`. Sebagai pelanggan, muat ulang `/toko/permintaan`.
  5. Sebagai pelanggan, kirim permintaan kedua dari detail produk yang sama, klik **Lihat Permintaan Saya**, lalu klik **Batalkan permintaan** pada permintaan kedua.
- **Hasil yang diharapkan:**
  - Langkah 1: teks di atas form berbunyi "Produk ini tidak dibeli lewat keranjang. Isi detail permintaan di bawah. Harga, ongkos kirim, dan pembayaran diurus tim WW lewat telepon ke PIC."
  - Langkah 2: `/toko/permintaan` terbuka. Permintaan baru ada di urutan teratas dengan badge Baru, keterangan "Menunggu ditinjau tim WW." di bawah baris nama produk dan badge, dan waktu dibuat berbentuk seperti "2 Des 2026, 20.50 WIB".
  - Langkah 3: badge Diproses dengan keterangan "Permintaan diterima. Tim WW akan menghubungi PIC untuk harga, ongkos kirim, dan pembayaran." Tombol batalkan tidak tampil lagi.
  - Langkah 4: badge Selesai dengan keterangan "Pesanan sudah dikirim."
  - Langkah 5: permintaan kedua menjadi Dibatalkan dengan keterangan "Permintaan dibatalkan.", sedangkan permintaan pertama tetap Selesai.
- **Keadaan gagal yang dicek:**
  - Tanpa login, buka `/toko/permintaan` → dialihkan ke `/auth/login`. Sesi idle juga dialihkan ke halaman login.
  - Pengunjung yang belum login di detail produk permintaan melihat tombol "Masuk untuk mengajukan permintaan", bukan form (`TKO-12`), jadi teks cara bayar baru terlihat setelah masuk.
  - Akun `user` lain tidak melihat permintaan ini di `/toko/permintaan` (`TKO-42`).
- **Hasil uji terakhir:** belum diuji

## TKO-50: Pelanggan melihat riwayat pesanan dengan harga saat dibeli

- **Kode tugas:** 3.9
- **Peran:** pelanggan dan pelanggan lain
- **Persiapan data:** data uji bersama checkout (3.8). Akun A punya satu pesanan `dibayar` dari TKO-20 (2 "Uji 3.8 Kompos" dan 1 "Uji 3.8 Pupuk", Rp65.000). Akun B berperan `user`.
- **Langkah:**
  1. Login sebagai A, buka `/toko`, lalu klik **Pesanan Saya** di kanan atas (di samping keranjang).
  2. Di SQL Editor, jalankan `UPDATE produk SET harga_produk = 99000 WHERE nama_produk = 'Uji 3.8 Kompos';`, lalu muat ulang `/toko/pesanan`.
  3. Kembalikan harga: `UPDATE produk SET harga_produk = 25000 WHERE nama_produk = 'Uji 3.8 Kompos';`.
  4. Di jendela private, login sebagai B dan buka `/toko/pesanan`.
  5. Sebagai A, kembali ke `/toko`, lalu klik **Permintaan Saya**.
- **Hasil yang diharapkan:**
  - Langkah 1: `/toko/pesanan` terbuka. Pesanan A tampil dengan nomor, tanggal (WIB), badge Dibayar, isi "Uji 3.8 Kompos" 2 × Rp25.000 = Rp50.000 dan "Uji 3.8 Pupuk" 1 × Rp15.000 = Rp15.000, serta Total Rp65.000. Ada tombol "Lihat nota", tidak ada tombol "Lanjutkan pembayaran". Kolom tabel isi sejajar di setiap kartu pesanan.
  - Langkah 2: harga satuan Kompos tetap Rp25.000 dan total tetap Rp65.000, karena riwayat memakai `harga_beli`.
  - Langkah 4: pesanan A tidak tampil. B melihat pesanannya sendiri, atau "Belum ada pesanan." dengan tautan "Lihat produk di toko".
  - Langkah 5: `/toko/permintaan` terbuka dengan riwayat permintaan A.
- **Keadaan gagal yang dicek:**
  - Tanpa login, buka `/toko/pesanan` → dialihkan ke `/auth/login`. Sesi idle juga dialihkan ke halaman login.
  - Akun admin membuka `/toko/pesanan` → "Belum ada pesanan." (admin tidak bisa checkout).
  - Pelanggan tidak punya URL detail pesanan, jadi tidak ada ID yang bisa diganti di URL. Pesanan disaring `id_user` dari sesi di query.
- **Hasil uji terakhir:** belum diuji

## TKO-51: Kembali dari Snap dan lanjutkan pembayaran

- **Kode tugas:** 3.9
- **Peran:** pelanggan
- **Persiapan data:** data uji bersama checkout (3.8), dijalankan dengan `pnpm build`, `pnpm start`, dan ngrok. Keranjang akun A berisi 1 "Uji 3.8 Kompos".
- **Langkah:**
  1. Checkout dan klik **Bayar**. Di Snap, jangan membayar: kembali ke situs lewat tombol kembali di Snap, atau buka `https://<domain-ngrok>/toko/pesanan`.
  2. Di `/toko/pesanan`, klik **Lanjutkan pembayaran** pada pesanan baru.
  3. Selesaikan pembayaran di Snap sandbox.
  4. Tunggu notifikasi masuk di `http://127.0.0.1:4040`, lalu muat ulang `/toko/pesanan`.
  5. Ulangi langkah 1 dengan 1 Kompos lagi. Jalankan `UPDATE pembayaran_toko SET tanggal_kedaluwarsa = now() - interval '1 minute' WHERE transaksi_id = <id pesanan baru>;`, lalu muat ulang `/toko/pesanan` dan jalankan query periksa di data uji bersama.
- **Hasil yang diharapkan:**
  - Langkah 1: dari tombol kembali Snap, browser pindah ke `/toko/pesanan`, bukan `/toko`. Pesanan baru berbadge "Menunggu pembayaran", dengan tombol "Lanjutkan pembayaran" dan "Bayar sebelum <6 jam setelah Bayar> WIB".
  - Langkah 2: Snap terbuka untuk pesanan yang sama, menagih Rp25.000.
  - Langkah 3: setelah membayar, Snap kembali ke `/toko/pesanan`.
  - Langkah 4: badge Dibayar, tombol "Lanjutkan pembayaran" hilang.
  - Langkah 5: badge Kedaluwarsa dan tombol hilang. Di query periksa, transaksi itu masih `menunggu_bayar` dan pembayarannya `pending`. Status tampilan tidak mengubah database, dan stoknya baru kembali saat dibersihkan (TKO-27).
- **Keadaan gagal yang dicek:** pesanan yang batas bayarnya lewat tidak mengirim URL Snap ke halaman. View Page Source tidak memuat `redirect_url` pesanan itu.
- **Hasil uji terakhir:** belum diuji

## TKO-52: Admin melihat daftar pesanan dengan filter status dan detailnya

- **Kode tugas:** 3.9
- **Peran:** admin
- **Persiapan data:** satu akun admin, pesanan dari TKO-50 dan TKO-51 (`dibayar` dan satu `menunggu_bayar` yang batas bayarnya sudah lewat). Menu admin ditambahkan 3.10, jadi halaman dibuka lewat URL.
- **Langkah:**
  1. Login sebagai admin, buka `/admin/pesanan-toko`.
  2. Klik filter "Dibayar", lalu "Kedaluwarsa", lalu "Menunggu pembayaran", lalu "Semua".
  3. Klik pesanan A dari TKO-50.
  4. Kembali ke daftar, lalu buka pesanan yang kedaluwarsa dari TKO-51 langkah 5.
- **Hasil yang diharapkan:**
  - Langkah 1: semua pesanan tampil, terbaru dulu, dengan nomor, total, nama pelanggan (atau email), nama penerima, waktu, dan badge status.
  - Langkah 2: "Dibayar" hanya menampilkan pesanan dibayar. "Kedaluwarsa" ikut menampilkan pesanan dari TKO-51 langkah 5 walaupun di database masih `menunggu_bayar`, dan pesanan itu tidak muncul di "Menunggu pembayaran". "Semua" menampilkan semuanya lagi.
  - Langkah 3: detail menampilkan nama, telepon, dan alamat penerima, catatan (atau "Tidak ada catatan."), waktu dipesan dan dibayar, Order ID Midtrans berawalan `toko-`, isi pesanan dengan harga beli dan total, serta kotak "Proses pesanan" dengan tombol **Tandai selesai**.
  - Langkah 4: badge Kedaluwarsa, ada "Batas bayar", dan tidak ada tombol **Tandai selesai**.
- **Keadaan gagal yang dicek:**
  - `?status=xyz` → 404. `?status=` kosong → semua status.
  - `/admin/pesanan-toko/abc`, `/admin/pesanan-toko/0`, dan `/admin/pesanan-toko/999999` → 404.
- **Hasil uji terakhir:** belum diuji

## TKO-53: Admin menandai pesanan dibayar sebagai selesai

- **Kode tugas:** 3.9
- **Peran:** admin dan pelanggan
- **Persiapan data:** pesanan A `dibayar` dari TKO-50 dan pesanan kedaluwarsa dari TKO-51 langkah 5. Catat ID keduanya.
- **Langkah:**
  1. Buka detail pesanan A di dua tab admin (tab 1 dan tab 2).
  2. Di tab 1, klik **Tandai selesai**, lalu **Batal** di dialog.
  3. Di tab 1, klik **Tandai selesai**, lalu **Ya, tandai selesai**.
  4. Di tab 2 (tanpa muat ulang), klik **Tandai selesai**, lalu **Ya, tandai selesai**.
  5. Di tab 2, buka DevTools, ubah `value` input tersembunyi `idTransaksi` menjadi ID pesanan kedaluwarsa, lalu klik **Tandai selesai** dan **Ya, tandai selesai**.
  6. Login sebagai A, buka `/toko/pesanan`.
  7. Jalankan `SELECT id_transaksi, status FROM transaksi WHERE id_transaksi IN (<id pesanan A>, <id pesanan kedaluwarsa>);`.
- **Hasil yang diharapkan:**
  - Langkah 2: dialog tertutup, status tetap Dibayar.
  - Langkah 3: badge berubah menjadi Selesai dan kotak "Proses pesanan" hilang. Di daftar, pesanan A muncul di filter "Selesai".
  - Langkah 4: pesan "Pesanan tidak ditemukan atau statusnya bukan Dibayar lagi. Muat ulang halaman."
  - Langkah 5: pesan yang sama. Pesanan yang belum dibayar tidak berubah.
  - Langkah 6: pesanan A berbadge Selesai.
  - Langkah 7: pesanan A `selesai`, pesanan kedaluwarsa tetap `menunggu_bayar` (atau `kedaluwarsa` jika sudah dibersihkan).
- **Keadaan gagal yang dicek:**
  - `idTransaksi` diubah menjadi `abc` lewat DevTools → "Pesanan tidak valid."
  - Logout di tab lain, lalu klik **Tandai selesai** di tab detail yang masih terbuka → "Silakan login terlebih dahulu.", status tidak berubah.
- **Hasil uji terakhir:** belum diuji

## TKO-54: Akses halaman pesanan toko admin

- **Kode tugas:** 3.9
- **Peran:** publik, pelanggan, admin
- **Persiapan data:** satu akun `user`, satu akun admin, dan satu ID pesanan yang ada.
- **Langkah:**
  1. Tanpa login, buka `/admin/pesanan-toko` dan `/admin/pesanan-toko/<id>`.
  2. Login sebagai `user`, buka kedua URL itu.
  3. Login sebagai admin, biarkan sampai sesi idle, lalu muat ulang `/admin/pesanan-toko`.
- **Hasil yang diharapkan:**
  - Langkah 1: dialihkan ke halaman login.
  - Langkah 2: dialihkan ke beranda.
  - Langkah 3: dialihkan ke `/auth/login?reason=idle`.
- **Keadaan gagal yang dicek:** belum login, bukan admin, sesi idle.
- **Hasil uji terakhir:** belum diuji

## TKO-55: Pelanggan melihat dan mencetak nota pesanan yang sudah dibayar

- **Kode tugas:** 3.9
- **Peran:** pelanggan dan pelanggan lain
- **Persiapan data:** pesanan A `dibayar` dari TKO-50 dan pesanan kedaluwarsa dari TKO-51 langkah 5. Akun B berperan `user`. Catat ID kedua pesanan A.
- **Langkah:**
  1. Login sebagai A, buka `/toko/pesanan`, lalu klik **Lihat nota** pada pesanan yang Dibayar.
  2. Klik **Cetak / simpan PDF**, lalu lihat pratinjau cetak dan pilih "Save as PDF".
  3. Setelah admin menandai pesanan itu selesai (TKO-53), buka lagi notanya.
  4. Sebagai A, buka `/toko/pesanan/<id pesanan kedaluwarsa>/nota`.
  5. Di jendela private, login sebagai B dan buka `/toko/pesanan/<id pesanan A yang dibayar>/nota`.
- **Hasil yang diharapkan:**
  - Langkah 1: nota terbuka di `/toko/pesanan/<id>/nota` dengan "Waste & Wishes", alamat dan Instagram WW, "Nota pembelian", nomor pesanan, tanda LUNAS, tanggal pesan dan bayar (WIB), nama dan email pembeli, nama dan telepon penerima, alamat pengiriman, "Midtrans" dengan Order ID berawalan `toko-`, isi dengan harga beli, dan Total Rp65.000.
  - Langkah 2: pratinjau cetak hanya berisi nota. Header, footer situs, tombol cetak, dan tautan kembali tidak ikut tercetak. PDF tersimpan.
  - Langkah 3: nota tetap bisa dibuka untuk pesanan Selesai.
  - Langkah 4: 404. Pesanan kedaluwarsa juga tidak punya tombol "Lihat nota" di riwayat.
  - Langkah 5: 404. Nota pesanan akun lain tidak bisa dibuka lewat URL.
- **Keadaan gagal yang dicek:**
  - `/toko/pesanan/abc/nota`, `/toko/pesanan/0/nota`, dan `/toko/pesanan/999999/nota` → 404.
  - Tanpa login, buka URL nota pesanan yang ada → dialihkan ke `/auth/login`.
- **Hasil uji terakhir:** belum diuji

## TKO-60: Keranjang menolak produk yang cara belinya diubah admin

- **Kode tugas:** 3.15, 3.16
- **Peran:** pelanggan dan admin
- **Persiapan data:** satu akun `user`, satu akun `admin`, dan satu produk aktif `cara_beli = 'keranjang'` dengan stok cukup. Masukkan produk ke keranjang pelanggan.
- **Langkah:**
  1. Sebagai admin, ubah cara beli produk tersebut menjadi `permintaan` di `/admin/produk`.
  2. Sebagai pelanggan, buka `/toko/keranjang` lalu ubah jumlah produk itu.
  3. Periksa isi keranjang di halaman dan jalankan `SELECT jumlah_produk FROM detail_keranjang WHERE produk_id = <id produk>;`.
- **Hasil yang diharapkan:** langkah 2 menampilkan pesan "Produk ini diajukan lewat permintaan, bukan keranjang." Langkah 3 jumlah tersimpan tidak berubah.
- **Keadaan gagal yang dicek:**
  - Produk nonaktif menampilkan "Produk tidak ditemukan."; jumlah melebihi stok tersedia (3.16, lihat TKO-29) menampilkan "Jumlah melebihi stok yang tersedia."; produk aktif dengan cara beli keranjang tetap dapat diubah.
  - Untuk menguji server tanpa UI, ikuti pemanggilan aksi langsung di TKO-13. Sejak 3.16, argumen yang bukan angka bulat lebih dari 0 (misalnya `"3"`, `1.5`, `0`, atau tidak dikirim) ditolak skema Zod dengan "Produk atau jumlah tidak valid." di `tambahKeKeranjang` dan `ubahJumlahKeranjang`, dan "ID produk tidak valid." di `hapusDariKeranjang`. Keranjang tidak berubah.
- **Hasil uji terakhir:** belum diuji

## TKO-70: Tambahan ke keranjang dari dua tab dijumlahkan

- **Kode tugas:** 3.16
- **Peran:** pelanggan
- **Persiapan data:** data uji bersama checkout dengan stok awal (Kompos 5), query pesanan tertinggal tidak mengembalikan baris, dan akun A berperan `user` dengan keranjang kosong.
- **Langkah:**
  1. Login sebagai A. Buka detail "Uji 3.8 Kompos" di dua tab.
  2. Di tab 1, naikkan jumlah menjadi 2 dengan tombol **+**, lalu klik **+ Keranjang**.
  3. Di tab 2, tanpa memuat ulang, naikkan jumlah menjadi 2, lalu klik **+ Keranjang**. Jalankan query isi keranjang akun A.
  4. Masih di tab 2 tanpa memuat ulang, dengan jumlah tetap 2, klik **+ Keranjang** lagi. Jalankan lagi query isi keranjang.
  5. Hapus Kompos dari `/toko/keranjang`. Di kedua tab, jumlah masih 2. Klik **+ Keranjang** di tab 1, lalu segera di tab 2, berselang kurang dari setengah detik. Jalankan query isi keranjang. Ulangi langkah ini tiga kali.
- **Hasil yang diharapkan:**
  - Langkah 2: notifikasi "Uji 3.8 Kompos berhasil ditambahkan ke keranjang!".
  - Langkah 3: notifikasi yang sama. Keranjang A berisi 4 Kompos (2 dari tab 1 ditambah 2 dari tab 2), bukan 2.
  - Langkah 4: pesan "Jumlah melebihi stok yang tersedia." tampil di atas tombol, karena 4 + 2 melebihi stok tersedia 5. Keranjang tetap 4.
  - Langkah 5: setiap kali, kedua klik berhasil dan keranjang berisi 4. Tidak pernah 2, dan tidak ada halaman error.
- **Keadaan gagal yang dicek:**
  - Tambahan dari tab lain tidak hilang, karena jumlah baru dihitung database dari jumlah yang tersimpan di perintah yang sama (`CONTRIBUTING.md` bagian 6.2).
  - Jumlah total yang melebihi stok tersedia ditolak perintah itu sendiri, walaupun halaman masih menampilkan angka lama.
  - Produk yang belum ada di keranjang dan diklik hampir bersamaan dari dua tab tidak gagal karena primary key `detail_keranjang`.
  - Belum login atau sesi idle tetap diarahkan ke `/auth/login` (TKO-29).
- **Hasil uji terakhir:** belum diuji

## TKO-71: Admin mengubah stok yang sudah berubah karena pesanan

- **Kode tugas:** 3.16
- **Peran:** admin dan pelanggan
- **Persiapan data:** data uji bersama checkout dengan stok awal (Kompos 5), query pesanan tertinggal tidak mengembalikan baris, akun A berperan `user` dengan profil lengkap dan keranjang kosong, dan satu akun admin. Pesanan A dari langkah 2 tetap `menunggu_bayar` setelah skenario ini dan muncul di query pesanan tertinggal, seperti setelah TKO-29.
- **Langkah:**
  1. Login sebagai admin dan buka `/admin/produk` di dua tab. Di tab 1, klik **Edit** pada "Uji 3.8 Kompos".
  2. Sebagai A di browser lain, checkout 2 Kompos, klik **Bayar**, lalu tutup Snap. Jalankan query stok.
  3. Di tab 1, ubah stok menjadi 10, lalu klik **Update Produk**. Jalankan query stok.
  4. Masih di form yang sama, kembalikan stok menjadi 5, ubah deskripsi, lalu klik **Update Produk**. Jalankan query stok dan `SELECT deskripsi FROM produk WHERE nama_produk = 'Uji 3.8 Kompos';`.
  5. Di halaman yang sudah dimuat ulang, klik **Edit** pada Kompos, ubah stok menjadi 10, lalu klik **Update Produk**. Jalankan query stok.
  6. Di tab 2, yang belum dimuat ulang sejak langkah 1, klik **Edit** pada Kompos, ubah stok menjadi 7, lalu klik **Update Produk**. Jalankan query stok.
- **Hasil yang diharapkan:**
  - Langkah 1: form Edit menampilkan stok 5.
  - Langkah 2: Kompos 3.
  - Langkah 3: form tetap terbuka dengan isian yang diketik, dan pesan "Produk sudah dihapus atau stoknya berubah sejak halaman dibuka, misalnya karena ada pesanan. Muat ulang halaman, lalu ubah lagi." tampil. Query stok tetap 3, bukan 10.
  - Langkah 4: tersimpan dan halaman dimuat ulang. Kartu Kompos menampilkan stok 3, query stok 3, dan deskripsi berubah, karena stok yang tidak diubah admin tidak ditulis.
  - Langkah 5: form menampilkan stok 3. Setelah disimpan, query stok 10.
  - Langkah 6: form di tab 2 masih menampilkan stok 5, dan pesan yang sama dengan langkah 3 tampil. Query stok tetap 10.
- **Keadaan gagal yang dicek:**
  - Stok yang berubah karena checkout sejak form dibuka tidak tertimpa (`CONTRIBUTING.md` bagian 6.2).
  - Perubahan stok dari tab admin yang datanya sudah lama ditolak.
  - Produk lain tanpa pesanan yang dihapus di tab 2 selagi form Edit-nya terbuka di tab 1: **Update Produk** menampilkan pesan yang sama, bukan "Terjadi kesalahan saat menyimpan produk".
  - Stok desimal atau negatif dicegah browser (`min="0"` dan `step="1"`). Untuk menguji server, hapus atribut `min` dan `step` lewat DevTools, isi `1.5`, lalu simpan: pesan "Stok harus berupa angka tidak negatif", dan stok tidak berubah.
  - Menambah produk baru tetap berjalan tanpa stok lama.
  - Belum login atau bukan admin ditolak `requireAdmin()`.
- **Hasil uji terakhir:** belum diuji

## TKO-80: Pengunjung tanpa login melihat toko mitra aktif urut nama

- **Kode tugas:** 3.5
- **Peran:** publik
- **Persiapan data:** lewat `/admin/toko-mitra/tambah` (3.4), buat toko di bawah. Link Google Maps setiap toko diambil dari tombol **Bagikan** → **Salin link** pada titik yang sama di Google Maps.
  - "Uji 3.5 Tugu", aktif, koordinat `-7.782889, 110.367083`, jam buka dan kontak diisi, dua produk aktif dicentang.
  - "Uji 3.5 Titik Nol", aktif, koordinat `-7.801389, 110.364722`, jam buka dan kontak kosong, tanpa produk.
  - "Uji 3.5 Prambanan", aktif, koordinat `-7.752020, 110.491474`, satu produk aktif.
  - "Uji 3.5 Nonaktif", koordinat `-7.790000, 110.370000`, centang **Toko aktif** dihapus.
  - Setelah itu, nonaktifkan salah satu produk "Uji 3.5 Tugu" di `/admin/produk`.

  Toko lain yang sudah ada di branch itu ikut tampil. Yang dicek adalah urutan toko "Uji 3.5" satu sama lain.
- **Langkah:**
  1. Logout, atau buka jendela penyamaran, lalu klik menu **Mitra** di header.
  2. Periksa urutan dan isi setiap kartu.
  3. Klik **Buka di Google Maps** pada "Uji 3.5 Tugu".
- **Hasil yang diharapkan:**
  - Langkah 1: `/toko-terdekat` terbuka tanpa dialihkan ke halaman login. Kerangka abu-abu tampil sebentar, lalu daftar toko.
  - Langkah 2: urutannya "Uji 3.5 Prambanan", "Uji 3.5 Titik Nol", "Uji 3.5 Tugu" (menurut nama), tanpa jarak, dengan teks "Diurutkan menurut nama toko." di samping tombol. "Uji 3.5 Nonaktif" tidak tampil. "Uji 3.5 Tugu" hanya menampilkan produk yang masih aktif. "Uji 3.5 Titik Nol" menampilkan "Belum diisi" untuk jam buka dan kontak, dan "Belum ada produk yang dicatat.".
  - Langkah 3: tab baru membuka link Google Maps yang diisi admin untuk "Uji 3.5 Tugu", di halaman tempat Tugu Yogyakarta.
- **Keadaan gagal yang dicek:** belum login (halaman tetap terbuka), toko nonaktif dan produk nonaktif tidak tampil, jam buka dan kontak yang kosong diberi teks pengganti.
- **Hasil uji terakhir:** belum diuji

## TKO-81: Toko diurutkan dari yang terdekat dengan lokasi browser

- **Kode tugas:** 3.5
- **Peran:** publik
- **Persiapan data:** data TKO-80. Lokasi diatur di Chrome lewat DevTools → menu ⋮ → **More tools** → **Sensors** → **Location** → **Other…**: latitude `-7.782889`, longitude `110.367083` (Tugu). Jika Sensors di Chrome-mu punya kolom **Accuracy**, isi paling banyak `1000`, karena lokasi yang melesetnya lebih dari 1 km tidak dipakai (TKO-82 langkah 5).
- **Langkah:**
  1. Tanpa login, buka `/toko-terdekat` dengan DevTools terbuka di tab **Network**. Klik **Gunakan lokasi saya**, lalu izinkan akses lokasi.
  2. Ubah lokasi di Sensors menjadi latitude `-7.801389`, longitude `110.364722` (Titik Nol), lalu klik **Perbarui lokasi saya**.
- **Hasil yang diharapkan:**
  - Langkah 1: tombol sebentar menjadi "Mencari lokasi…", lalu "Perbarui lokasi saya". Urutannya "Uji 3.5 Tugu" 0,0 km, "Uji 3.5 Titik Nol" 2,1 km, "Uji 3.5 Prambanan" 14,1 km, dengan teks "Diurutkan dari yang terdekat dengan lokasi Anda (jarak garis lurus).". Tidak ada permintaan baru di tab Network setelah tombol diklik, karena lokasi tidak dikirim ke server.
  - Langkah 2: "Uji 3.5 Titik Nol" 0,0 km, "Uji 3.5 Tugu" 2,1 km, "Uji 3.5 Prambanan" 15,0 km.
- **Keadaan gagal yang dicek:**
  - Jarak dihitung sebagai garis lurus (Haversine), jadi bisa lebih pendek dari rute jalan di Google Maps. Dibandingkan alat **Ukur jarak** di Google Maps (klik kanan pada peta), selisihnya paling banyak sekitar 0,6%.
  - Toko dengan latitude tanpa minus, misalnya "Toko Tani Maju 1" (`7.782900`) di branch `development`, tampil sekitar 1.730 km dan berada di urutan terakhir sampai latitudenya diperbaiki (TKO-85).
- **Hasil uji terakhir:** belum diuji

## TKO-82: Lokasi tidak bisa dipakai

- **Kode tugas:** 3.5
- **Peran:** publik
- **Persiapan data:** data TKO-80.
- **Langkah:**
  1. Di Chrome, buka `/toko-terdekat`, klik **Gunakan lokasi saya**, lalu tolak izinnya (**Never allow**). Jika sebelumnya sudah diizinkan, ubah Lokasi menjadi **Blokir** lewat ikon pengaturan situs di kiri alamat, muat ulang, lalu klik tombolnya.
  2. Izinkan lokasi lagi. Di DevTools → **Sensors** → **Location**, pilih **Location unavailable**, lalu klik tombolnya.
  3. Kembalikan Sensors ke **No override**. Di tab **Console**, jalankan `delete Navigator.prototype.geolocation`, lalu klik tombolnya. Muat ulang halaman setelahnya.
  4. Jalankan `pnpm build` lalu `pnpm start`. Dari HP yang tersambung ke Wi-Fi yang sama, buka `http://<IP laptop>:3000/toko-terdekat` (bukan HTTPS dan bukan localhost), lalu klik tombolnya.
  5. Kembali ke laptop di `localhost`. Jika Sensors punya kolom **Accuracy**, isi lokasi Tugu dengan Accuracy `50000`. Jika tidak ada, pilih **No override** di laptop tanpa GPS: lokasinya ditebak dari alamat internet. Cek dulu akurasinya di Console dengan `navigator.geolocation.getCurrentPosition(p => console.log(p.coords.accuracy))`; langkah ini hanya berlaku jika angkanya di atas 1000. Lalu klik tombolnya.
- **Hasil yang diharapkan:** daftar tetap tampil urut nama tanpa jarak, dengan pesan biru sesuai penyebabnya:
  - Langkah 1: "Izin lokasi ditolak, jadi toko diurutkan menurut nama. Untuk memakai lokasi, izinkan akses lokasi untuk situs ini di pengaturan browser, lalu tekan tombol lagi."
  - Langkah 2: "Lokasi Anda belum terbaca, jadi toko diurutkan menurut nama. Pastikan layanan lokasi di perangkat menyala, lalu coba lagi."
  - Langkah 3: "Browser ini tidak bisa membaca lokasi, jadi toko diurutkan menurut nama."
  - Langkah 4: "Lokasi hanya bisa dibaca jika halaman dibuka lewat HTTPS, jadi toko diurutkan menurut nama."
  - Langkah 5: "Lokasi dari perangkat ini bisa meleset sampai sekitar 50 km, biasanya karena perangkat tidak punya GPS. Toko diurutkan menurut nama. Coba buka halaman ini di HP dengan GPS menyala, lalu tekan tombol lagi." Angka km mengikuti akurasi dari browser. Teks di samping tombol "Diurutkan menurut nama toko.".
- **Keadaan gagal yang dicek:** izin ditolak, posisi tidak tersedia, browser tanpa geolocation, halaman bukan HTTPS/localhost, dan lokasi yang meleset lebih dari 1 km (misalnya laptop tanpa GPS yang lokasinya ditebak dari alamat internet). Tidak ada halaman kosong atau halaman error.
- **Hasil uji terakhir:** belum diuji

## TKO-83: Tidak ada toko aktif dan daftar gagal dimuat

- **Kode tugas:** 3.5
- **Peran:** publik
- **Persiapan data:** branch Neon pribadi (`CONTRIBUTING.md` bagian 6.5), supaya data tim tidak berubah. Hapus centang **Toko aktif** di semua toko.
- **Langkah:**
  1. Tanpa login, buka `/toko-terdekat`.
  2. Dengan `pnpm dev` tetap berjalan, matikan internet laptop (database Neon jadi tidak terjangkau), lalu muat ulang `/toko-terdekat`. Klik **Coba lagi**. Nyalakan internet lagi, lalu klik **Coba lagi** sekali lagi.
- **Hasil yang diharapkan:**
  - Langkah 1: pesan "Belum ada toko mitra yang aktif. Silakan kembali lagi nanti.", tanpa tombol lokasi.
  - Langkah 2: halaman "Daftar toko mitra gagal dimuat" dengan tombol **Coba lagi** (di mode dev, tutup dulu overlay error Next.js). Selama internet mati, **Coba lagi** menampilkan halaman yang sama. Setelah internet menyala, daftar tampil lagi.
- **Keadaan gagal yang dicek:** data kosong dibedakan dari query yang gagal (`CONTRIBUTING.md` bagian 8 no. 4).
- **Hasil uji terakhir:** belum diuji

## TKO-84: Uji di HP lewat ngrok

- **Kode tugas:** 3.5
- **Peran:** publik
- **Persiapan data:** data TKO-80 dan ngrok terpasang (`CONTRIBUTING.md` bagian 5.1).
- **Langkah:**
  1. Jalankan `pnpm build`, `pnpm start`, lalu `ngrok http 3000`.
  2. Di HP, nyalakan layanan lokasi, buka alamat HTTPS dari ngrok ditambah `/toko-terdekat` tanpa login, klik **Gunakan lokasi saya**, lalu izinkan.
  3. Klik **Buka di Google Maps** pada toko teratas.
- **Hasil yang diharapkan:**
  - Langkah 2: toko diurutkan dari yang terdekat dengan posisi HP, dan jaraknya masuk akal dibandingkan Google Maps.
  - Langkah 3: aplikasi atau situs Google Maps terbuka di halaman tempat toko itu (dari link admin), atau di titik koordinatnya untuk toko lama yang belum punya link.
- **Keadaan gagal yang dicek:** lokasi bisa dibaca di HP karena ngrok memakai HTTPS. Jika izin ditolak di HP, pesan langkah 1 TKO-82 tampil.
- **Hasil uji terakhir:** belum diuji

## TKO-85: Admin menyimpan koordinat tanpa tanda minus atau salinan panjang Google Maps

- **Kode tugas:** 3.5 (batas latitude dan pembulatan koordinat di form toko mitra 3.4)
- **Peran:** admin
- **Persiapan data:** satu akun admin. "Toko Tani Maju 1" di branch `development` (latitude `7.782900`) bisa dipakai untuk langkah 3.
- **Langkah:**
  1. Buka `/admin/toko-mitra/tambah`, isi nama dan alamat, koordinat `7.7829, 110.3671`, lalu simpan.
  2. Ganti koordinat menjadi `-7.7829, 110.3671`, lalu simpan.
  3. Klik **Edit** pada toko yang latitudenya positif, lalu simpan tanpa mengubah koordinat. Setelah itu tambahkan minus di depan latitude, lalu simpan lagi.
  4. Tambah toko lain dengan koordinat `3.5952, 98.6722` (Medan, di utara khatulistiwa).
  5. Di Google Maps, klik kanan satu titik dan klik koordinat paling atas untuk menyalinnya (misalnya `-7.74378290384379, 110.41933406163837`). Tempel ke form tambah toko, lalu simpan. Jalankan `SELECT latitude, longitude FROM toko_mitra WHERE nama_toko = '<nama toko uji>';`.
- **Hasil yang diharapkan:**
  - Langkah 1: tidak tersimpan. Di bawah isian koordinat tampil "Latitude harus antara -11 dan 6 (wilayah Indonesia). Lokasi di selatan khatulistiwa diawali minus, misalnya Yogyakarta -7.7829.", dan teks yang sudah diketik tetap ada.
  - Langkah 2: tersimpan.
  - Langkah 3: simpan pertama ditolak dengan pesan yang sama. Setelah ditambah minus, tersimpan dan `latitude` di database menjadi negatif.
  - Langkah 4: tersimpan, karena latitude positif sampai 6 masih di wilayah Indonesia.
  - Langkah 5: tersimpan tanpa pesan format. Untuk contoh di atas, query mengembalikan `latitude` -7.743783 dan `longitude` 110.419334 (dibulatkan ke enam angka di belakang koma).
- **Keadaan gagal yang dicek:**
  - Latitude `-11.000001` dan `6.000001` ditolak, sedangkan `-11` dan `6` diterima. Pembulatan terjadi sebelum batas dicek, jadi `6.0000004` dibulatkan menjadi `6` dan diterima.
  - Longitude di luar −180…180 tetap ditolak dengan "Longitude harus antara -180 dan 180.".
  - Batas ini tidak menangkap minus yang hilang untuk lokasi dengan latitude antara −6 dan 0, misalnya Makassar (`-5.14`), karena `5.14` juga masih di wilayah Indonesia.
- **Hasil uji terakhir:** belum diuji

## TKO-86: Admin mengisi link Google Maps dan tombol publik membukanya

- **Kode tugas:** 3.5 (kolom `link_maps` di form toko mitra 3.4)
- **Peran:** admin, lalu publik
- **Persiapan data:** migrasi `link_maps` sudah diterapkan (`pnpm db:migrate`). Satu toko lama yang dibuat sebelum migrasi (`link_maps` kosong), misalnya "Toko Hammer" di branch `development`. Di Google Maps, buka tempat toko itu, tekan **Bagikan**, lalu **Salin link** (`https://maps.app.goo.gl/…`).
- **Langkah:**
  1. Tanpa login, buka `/toko-terdekat` dan klik **Buka di Google Maps** pada toko lama.
  2. Sebagai admin, klik **Edit** pada toko itu, lalu simpan tanpa mengisi link.
  3. Isi link dengan `maps.app.goo.gl/AbCd1234` (tanpa `https://`), lalu `https://www.example.com/maps`, dan simpan setiap kali.
  4. Tempel link dari Google Maps, lalu simpan. Jalankan `SELECT link_maps FROM toko_mitra WHERE nama_toko = '<nama toko>';`.
  5. Tanpa login, buka `/toko-terdekat` lagi dan klik **Buka di Google Maps** pada toko itu.
- **Hasil yang diharapkan:**
  - Langkah 1: tab baru membuka `https://www.google.com/maps/search/?api=1&query=<lat>,<lng>`, yaitu pin di titik koordinat, karena toko lama belum punya link.
  - Langkah 2: tidak tersimpan, dengan "Link Google Maps wajib diisi." di bawah isian link. Isian lain tetap berisi yang diketik.
  - Langkah 3: keduanya ditolak dengan "Tempel link dari tombol Bagikan di Google Maps, misalnya https://maps.app.goo.gl/AbCd1234.".
  - Langkah 4: tersimpan, dan query mengembalikan link yang ditempel.
  - Langkah 5: tab baru membuka halaman tempat toko itu di Google Maps (nama, foto, dan tombol **Rute**), bukan sekadar pin.
- **Keadaan gagal yang dicek:**
  - Link `http://`, domain selain Google Maps (`maps.app.goo.gl`, `google.com/maps`, `google.co.id/maps`, `maps.google.com`), dan link yang lebih dari 2000 karakter ditolak.
  - Alamat dari address bar Google Maps (`https://www.google.com/maps/place/…`) diterima.
  - Di SQL Editor, `UPDATE toko_mitra SET link_maps = 'javascript:alert(1)' WHERE id_toko = <id>;` ditolak Postgres oleh `toko_mitra_link_maps_https`.
  - Koordinat tetap wajib, karena dipakai untuk menghitung jarak; link pendek Google Maps tidak berisi koordinat.
- **Hasil uji terakhir:** belum diuji
