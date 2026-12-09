import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getDaftarEventAdmin } from "@/features/event/queries/admin";
import { eventSudahLewat } from "@/features/event/aturan";
import { skemaTabEvent } from "@/features/event/validasi/admin";
import { KartuEvent } from "./_components/kartu-event";
import { NotifikasiEvent } from "./_components/notifikasi-event";

// Halaman daftar event admin /admin/events (kode tugas 3.3).
// Data runtime ada di komponen anak di bawah <Suspense>, dengan fallback
// setinggi isi aslinya (CONTRIBUTING 8 no. 1 dan 10).

/**
 * Halaman daftar event admin dengan tab aktif, draft, dan lalu.
 * Tab yang tidak dikenal diabaikan supaya halaman tetap terbuka.
 */
export default async function AdminEventPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; status?: string; message?: string }>;
}) {
  const resolved = await searchParams;
  const status = resolved.status;
  const message = resolved.message;

  return (
    <Suspense fallback={<KerangkaDaftarEvent />}>
      <DaftarEvent searchParams={searchParams} />
      {status === "success" && message && (
        <NotifikasiEvent
          open
          jenis="sukses"
          pesan={message}
        />
      )}
    </Suspense>
  );
}

/** Isi halaman: membaca tab, lalu menyusun kartu tanpa mengubah data. */
async function DaftarEvent({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  // 1. Data runtime per permintaan; tanpa ini query dijalankan saat build (CONTRIBUTING 8 no. 2).
  await connection();

  // 2. Tab dari URL divalidasi dengan skema Zod (CONTRIBUTING 9.8).
  const resolved = await searchParams;
  const tabParsed = skemaTabEvent.parse({ tab: resolved.tab });
  const tab = tabParsed.tab;

  // 3. Ambil daftar event; query sudah memastikan pemanggil adalah admin.
  const daftarEvent = await getDaftarEventAdmin();

  // 4. Tandai setiap event apakah sudah lewat tanggal pelaksanaannya menurut WIB,
  //    lalu saring sesuai tab yang dipilih.
  // Tab "lalu" (ARSIP) menampilkan event yang diarsipkan admin (status "lalu") atau
  // event yang tanggal pelaksanaannya sudah lewat menurut WIB (issue #193, kode tugas 3.3).
  const dataEvents = daftarEvent
    .map((event) => ({ event, sudahLewat: eventSudahLewat(event) }))
    .filter(({ event, sudahLewat }) => {
      if (tab === "draft") return event.statusEvent === "draft";
      if (tab === "lalu") {
        return event.statusEvent === "lalu" || sudahLewat;
      }
      return event.statusEvent === "aktif" && !sudahLewat;
    });

  // Label tampilan tab; nilai URL tetap "lalu", hanya teks yang berubah menjadi "ARSIP".
  const labelTab = (namaTab: string) =>
    namaTab === "lalu" ? "ARSIP" : namaTab.toUpperCase();

  return (
    <div className="mx-auto max-w-7xl p-6 font-(family-name:--font-plus-jakarta-sans)">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Event Saya</h1>

      {/* Tab Navigasi */}
      <div className="mb-6 flex border-b border-gray-200">
        {(["aktif", "draft", "lalu"] as const).map((namaTab) => (
          <Link
            key={namaTab}
            href={`?tab=${namaTab}`}
            aria-current={tab === namaTab ? "page" : undefined}
            className={`px-6 py-4 text-sm font-medium ${
              tab === namaTab
                ? "border-b-2 border-action text-action"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {labelTab(namaTab)}
          </Link>
        ))}
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Tombol Buat Event Baru (Disembunyikan di tab "lalu") */}
        {tab !== "lalu" && (
          <Link
            href={`/admin/events/tambah`}
            className="group flex min-h-87.5 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-(--hx-accent)/50 bg-white transition-colors hover:border-(--hx-accent) hover:bg-[var(--hx-accent)]/5"
          >
            <span className="mb-4 text-5xl font-light text-(--hx-accent) transition-transform group-hover:scale-110">
              +
            </span>
            <span className="text-sm font-semibold text-(--hx-accent)">
              Buat Event Baru
            </span>
          </Link>
        )}

        {/* Pesan Kosong */}
        {dataEvents.length === 0 && (
          <div className="col-span-1 flex min-h-87.5 items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 md:col-span-1 lg:col-span-3">
            <p className="text-center font-medium text-gray-500">
              Saat ini belum ada event pada Event{" "}
              {labelTab(tab)},
              silakan buat event baru!
            </p>
          </div>
        )}

        {/* Render Kartu Event */}
        {dataEvents.map(({ event, sudahLewat }) => (
          <KartuEvent key={event.idEvent} event={event} fromTab={tab} sudahLewat={sudahLewat} />
        ))}
      </div>
    </div>
  );
}

/** Kerangka dengan tinggi yang sama dengan isi asli, supaya tidak ada yang bergeser. */
function KerangkaDaftarEvent() {
  return (
    <div className="mx-auto max-w-7xl p-6">
      <div className="mb-8 h-8 w-40 animate-pulse rounded bg-gray-200" />
      <div className="mb-6 h-12 border-b border-gray-200" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-87.5 animate-pulse rounded-xl border border-gray-200 bg-gray-100"
          />
        ))}
      </div>
    </div>
  );
}
