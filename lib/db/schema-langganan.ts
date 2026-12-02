import { sql } from "drizzle-orm";
import {
  check,
  date,
  foreignKey,
  index,
  integer,
  numeric,
  pgTable,
  text,
  time,
  timestamp,
  unique,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { users } from "./schema";

/** Tabel langganan: pengajuan dan pesan negosiasi (kode tugas 0.2), serta data_langganan
    dan pembayaran_langganan yang dipindah dari schema.ts di 2.8 tanpa mengubah database.
    Dipisah dari schema.ts supaya file itu tidak bertambah panjang (CONTRIBUTING 4.2 no. 9),
    lalu diekspor ulang dari schema.ts sehingga impor tetap dari "@/lib/db/schema".

    Daftar status di CHECK di bawah HARUS sama dengan STATUS_PENGAJUAN di
    features/langganan/types.ts. lib/ tidak boleh mengimpor dari features/ (4.2 no. 6),
    jadi daftarnya ditulis dua kali. Mengubah daftar berarti migrasi baru.

    diperbarui_pada tidak diisi otomatis: setiap UPDATE (termasuk WITH … UPDATE lewat sql)
    wajib menulis diperbarui_pada = now() sendiri.

    Foreign key penunjuk kesepakatan (2.8) ditulis dengan foreignKey() bernama, karena nama
    otomatis yang lebih dari 63 karakter diganti nama acak oleh drizzle-kit.
*/

/** Pengajuan langganan dari pelanggan, beserta syarat yang ditetapkan admin. */
export const pengajuanLangganan = pgTable(
  "pengajuan_langganan",
  {
    idPengajuan: integer("id_pengajuan")
      .primaryKey()
      .generatedAlwaysAsIdentity(),
    idUser: integer("id_user")
      .notNull()
      .references(() => users.idUser),

    namaInstansi: text("nama_instansi").notNull(),
    jenisInstansi: text("jenis_instansi").notNull(),
    jenisInstansiLain: text("jenis_instansi_lain"),
    alamatPengambilan: text("alamat_pengambilan").notNull(),
    namaPic: text("nama_pic").notNull(),
    telpPic: text("telp_pic").notNull(),
    jenisLimbah: text("jenis_limbah"),
    estimasiEmber: integer("estimasi_ember").notNull(),
    catatanPelanggan: text("catatan_pelanggan"),
    jenisPelanggan: text("jenis_pelanggan"),
    hariPengambilan: integer("hari_pengambilan").array(),
    jamMulai: time("jam_mulai"),
    jamSelesai: time("jam_selesai"),
    jumlahEmber: integer("jumlah_ember"),
    hargaFinal: numeric("harga_final", { precision: 12, scale: 2 }),
    alasanDitolak: text("alasan_ditolak"),
    status: text("status").notNull().default("menunggu_review"),
    dibuatPada: timestamp("dibuat_pada", { withTimezone: true })
      .notNull()
      .defaultNow(),
    diperbaruiPada: timestamp("diperbarui_pada", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    // Satu pengajuan berjalan per akun. Status di luar daftar ditolak CHECK di bawah,
    // supaya salah ketik (misalnya 'Ditolak') tidak ikut terhitung berjalan.
    uniqueIndex("pengajuan_langganan_satu_berjalan_per_user")
      .on(table.idUser)
      .where(sql`${table.status} NOT IN ('ditolak', 'dibatalkan')`),
    // Target foreign key gabungan dari kunjungan_pengambilan (2.1): kunjungan harus
    // memakai pengajuan milik pelanggan yang sama.
    unique("pengajuan_langganan_pengajuan_user_unique").on(
      table.idPengajuan,
      table.idUser,
    ),
    check(
      "pengajuan_langganan_status_valid",
      sql`${table.status} IN ('menunggu_review', 'ditawarkan', 'negosiasi', 'disetujui_pelanggan', 'siap_bayar', 'ditolak', 'dibatalkan')`,
    ),
    check(
      "pengajuan_langganan_estimasi_ember_positif",
      sql`${table.estimasiEmber} > 0`,
    ),
    check(
      "pengajuan_langganan_jumlah_ember_positif",
      sql`${table.jumlahEmber} > 0`,
    ),
    check(
      "pengajuan_langganan_harga_final_positif",
      sql`${table.hargaFinal} > 0`,
    ),
    // Minimal satu hari, dan setiap hari di rentang Senin–Jumat.
    check(
      "pengajuan_langganan_hari_valid",
      sql`cardinality(${table.hariPengambilan}) > 0 AND ${table.hariPengambilan} <@ ARRAY[1, 2, 3, 4, 5]`,
    ),
    // Jam diisi berpasangan, dan jam selesai setelah jam mulai.
    check(
      "pengajuan_langganan_rentang_jam_valid",
      sql`(${table.jamMulai} IS NULL AND ${table.jamSelesai} IS NULL) OR (${table.jamMulai} IS NOT NULL AND ${table.jamSelesai} IS NOT NULL AND ${table.jamMulai} < ${table.jamSelesai})`,
    ),
  ],
);

/** Riwayat pesan dan harga usulan dalam negosiasi satu pengajuan. */
export const pesanNegosiasi = pgTable(
  "pesan_negosiasi",
  {
    idPesan: integer("id_pesan").primaryKey().generatedAlwaysAsIdentity(),
    pengajuanId: integer("pengajuan_id")
      .notNull()
      .references(() => pengajuanLangganan.idPengajuan),
    pengirim: text("pengirim").notNull(),
    idPengirim: integer("id_pengirim")
      .notNull()
      .references(() => users.idUser),
    hargaUsulan: numeric("harga_usulan", { precision: 12, scale: 2 }),
    pesan: text("pesan"),
    dibuatPada: timestamp("dibuat_pada", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("pesan_negosiasi_pengajuan_id_idx").on(table.pengajuanId),
    // Harus sama dengan PENGIRIM_PESAN di features/langganan/types.ts (ditambahkan di 2.1).
    check(
      "pesan_negosiasi_pengirim_valid",
      sql`${table.pengirim} IN ('pelanggan', 'admin')`,
    ),
    check(
      "pesan_negosiasi_harga_usulan_positif",
      sql`${table.hargaUsulan} > 0`,
    ),
  ],
);

/** Izin dan masa berlaku langganan, satu baris per pelanggan. Keadaan (aktif, berakhir,
    dan seterusnya) dihitung lib/langganan.ts, tidak disimpan (CONTRIBUTING 9.7). */
export const dataLangganan = pgTable(
  "data_langganan",
  {
    idLangganan: integer("id_langganan")
      .primaryKey()
      .generatedAlwaysAsIdentity(),
    userId: integer("id_user")
      .notNull()
      .unique()
      .references(() => users.idUser),
    statusLangganan: text("status_langganan").notNull(),
    tanggalMulaiLangganan: date("tanggal_mulai_langganan"),
    tanggalAkhirLangganan: date("tanggal_akhir_langganan"),
    // Kesepakatan yang berlaku (2.8): pengajuan yang terakhir dibayar. Hanya diubah webhook
    // Midtrans saat pembayaran berhasil. Kosong untuk pembayaran sebelum 2.8 dan alur lama.
    pengajuanId: integer("pengajuan_id"),
  },
  (table) => [
    // Gabungan: kesepakatan harus milik pelanggan yang sama, memakai unique
    // pengajuan_langganan_pengajuan_user_unique (2.1). Dilewati jika pengajuan_id kosong.
    foreignKey({
      name: "data_langganan_pengajuan_user_fkey",
      columns: [table.pengajuanId, table.userId],
      foreignColumns: [
        pengajuanLangganan.idPengajuan,
        pengajuanLangganan.idUser,
      ],
    }),
  ],
);

/** Pembayaran langganan lewat Midtrans, satu baris per checkout (order_id). */
export const pembayaranLangganan = pgTable(
  "pembayaran_langganan",
  {
    idPembayaranLangganan: integer("id_pembayaran_langganan")
      .primaryKey()
      .generatedAlwaysAsIdentity(),
    langgananId: integer("langganan_id")
      .notNull()
      .references(() => dataLangganan.idLangganan),
    orderId: text("order_id").notNull().unique(),
    midtransTransactionId: text("midtrans_transaction_id"),
    jumlah: numeric("jumlah", { precision: 12, scale: 2 }).notNull(),
    statusPembayaran: text("status_pembayaran").notNull(),
    tanggalDibuat: timestamp("tanggal_dibuat", { withTimezone: true })
      .notNull()
      .defaultNow(),
    tanggalDibayar: timestamp("tanggal_dibayar", { withTimezone: true }),
    // Pengajuan yang dibayar (2.8), diisi mulaiPembayaranLangganan() saat checkout karena
    // webhook hanya tahu order_id. Kosong untuk pembayaran sebelum 2.8.
    pengajuanId: integer("pengajuan_id"),
  },
  (table) => [
    foreignKey({
      name: "pembayaran_langganan_pengajuan_id_fkey",
      columns: [table.pengajuanId],
      foreignColumns: [pengajuanLangganan.idPengajuan],
    }),
  ],
);
