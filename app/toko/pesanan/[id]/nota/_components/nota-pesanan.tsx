import Link from "next/link";
import { TabelItemPesanan } from "@/features/toko/components/item-pesanan";
import type { NotaPesanan as DataNota } from "@/features/toko/queries/nota";
import { TombolCetak } from "./tombol-cetak";

// Identitas WW di nota, disalin dari components/Footer.tsx (keputusan 3.9). Nomor WhatsApp
// di footer belum dikonfirmasi WW, jadi tidak dicantumkan di nota.
const ALAMAT_WW =
  "Nglarang no 37, Malangrejo, RT 5/RW 35, Wedomartani, Ngemplak, Sleman";
const INSTAGRAM_WW = "@wasteandwishes";

/** Kolom timestamp ditampilkan dalam zona Jakarta (CONTRIBUTING 9.2). */
function waktuJakarta(waktu: Date): string {
  const teks = waktu.toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });
  return `${teks} WIB`;
}

/**
 * Nota pembelian satu pesanan toko yang sudah lunas (kode tugas 3.9): identitas WW,
 * pembeli, penerima, pembayaran, isi dengan harga saat checkout, dan total. Tombol kembali
 * dan cetak tidak ikut tercetak. Tidak memakai elemen header/footer, karena keduanya
 * disembunyikan CSS cetak di app/globals.css. Hanya menerima props.
 */
export function NotaPesanan({ nota }: { nota: DataNota }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/toko/pesanan" className="text-sm text-waste hover:underline">
          &larr; Kembali ke pesanan
        </Link>
        <TombolCetak />
      </div>

      <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <p className="text-lg font-bold text-slate-900">Waste &amp; Wishes</p>
            <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
              {ALAMAT_WW}
            </p>
            <p className="text-xs text-slate-500">Instagram {INSTAGRAM_WW}</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
              Nota pembelian
            </p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              Pesanan #{nota.idTransaksi}
            </p>
            <span className="mt-2 inline-block rounded border-2 border-emerald-600 px-3 py-0.5 text-sm font-bold tracking-widest text-emerald-700">
              LUNAS
            </span>
          </div>
        </div>

        <dl className="grid gap-4 border-b border-slate-200 py-5 text-sm sm:grid-cols-2 print:grid-cols-2">
          <Data label="Tanggal pesan" nilai={waktuJakarta(nota.tanggalTransaksi)} />
          <Data
            label="Tanggal bayar"
            nilai={
              nota.tanggalDibayar === null
                ? "Tidak tercatat"
                : waktuJakarta(nota.tanggalDibayar)
            }
          />
          <Data
            label="Pembeli"
            nilai={`${nota.namaPembeli ?? nota.emailPembeli}\n${nota.emailPembeli}`}
          />
          <Data
            label="Penerima"
            nilai={`${nota.namaPenerima}\n${nota.telpPenerima}`}
          />
          <Data label="Alamat pengiriman" nilai={nota.alamatPengiriman} />
          <Data
            label="Pembayaran"
            nilai={
              nota.orderId === null
                ? "Midtrans"
                : `Midtrans\nOrder ID ${nota.orderId}`
            }
          />
          {nota.catatan !== null && (
            <Data label="Catatan pembeli" nilai={nota.catatan} />
          )}
        </dl>

        <div className="py-5">
          <TabelItemPesanan item={nota.item} total={nota.totalHarga} />
        </div>

        <p className="border-t border-slate-200 pt-4 text-xs leading-5 text-slate-500">
          Pembayaran diterima melalui Midtrans. Ongkos kirim diatur terpisah oleh
          Waste &amp; Wishes dan tidak termasuk dalam nota ini. Nota ini dibuat
          otomatis oleh sistem.
        </p>
      </article>
    </div>
  );
}

function Data({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </dt>
      <dd className="mt-0.5 whitespace-pre-line break-words text-slate-800">
        {nilai}
      </dd>
    </div>
  );
}
