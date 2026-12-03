# hooks

Hook React untuk Client Component yang dipakai **lebih dari satu fitur**. Hook yang hanya dipakai satu fitur ditaruh di folder fitur itu.

## Kapan membuat hook

- Ada logika stateful di Client Component (state, efek, API browser) yang dipakai di beberapa tempat. Contoh: membaca lokasi browser untuk toko terdekat, atau mendeteksi sesi idle.
- **Bukan** untuk mengambil data dari database. Data diambil di Server Component lewat `features/<fitur>/queries/` (`CONTRIBUTING.md` bagian 4.2).
- **Bukan** untuk membungkus satu `useState`. Duplikasi kecil tidak apa-apa.
- Fungsi yang tidak memanggil hook bukan hook. Taruh di `lib/` atau `aturan.ts`, dan jangan beri awalan `use`.

Panduan resmi: [React, Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks).

## Aturan penulisan

- Nama fungsi diawali `use` (`useLokasiBrowser`), nama file huruf kecil dengan tanda hubung (`use-lokasi-browser.ts`).
- Baris pertama `"use client";`.
- Tulis tipe kembalian secara eksplisit.
- Setiap efek membersihkan dirinya (hapus listener, batalkan request) di fungsi cleanup.
- Maksimal 300 baris per file.
- Beri komentar `/** … */` singkat di atas hook: apa yang dikembalikan dan keadaan apa saja yang mungkin (`CONTRIBUTING.md` bagian 9.9).

## Kerangka

Versi ringkas `use-lokasi-browser.ts`. Izin lokasi diminta dari tombol, bukan saat halaman dibuka, supaya pengguna tahu kenapa browser meminta izin. Permintaan yang muncul tanpa tindakan pengguna sering langsung ditolak, dan setelah ditolak browser biasanya tidak bertanya lagi.

```ts
// hooks/use-lokasi-browser.ts (diringkas)
"use client";

import { useState } from "react";

type Lokasi =
  | { keadaan: "belum" }
  | { keadaan: "memuat" }
  | { keadaan: "ditolak" }
  | { keadaan: "ada"; latitude: number; longitude: number; akurasiM: number };

/** Lokasi browser untuk toko terdekat. mintaLokasi() dipanggil dari onClick tombol. */
export function useLokasiBrowser(): {
  lokasi: Lokasi;
  mintaLokasi: () => void;
} {
  const [lokasi, setLokasi] = useState<Lokasi>({ keadaan: "belum" });

  function mintaLokasi() {
    setLokasi({ keadaan: "memuat" });
    navigator.geolocation.getCurrentPosition(
      (posisi) => {
        setLokasi({
          keadaan: "ada",
          latitude: posisi.coords.latitude,
          longitude: posisi.coords.longitude,
          // Perkiraan meleset (meter); pemakai hook yang menilai.
          akurasiM: posisi.coords.accuracy,
        });
      },
      () => {
        setLokasi({ keadaan: "ditolak" });
      },
    );
  }

  return { lokasi, mintaLokasi };
}
```

Hook yang memasang efek (listener, timer, atau request di `useEffect`) tetap wajib membersihkannya di fungsi cleanup.

## Daftar hook

Tambahkan baris di sini setiap kali membuat hook baru (`CONTRIBUTING.md` bagian 4.6): nama, file, yang dikembalikan, dan siapa yang memakainya.

| Hook                 | File                    | Yang dikembalikan                                                                                                                                                                                                                                                 | Dipakai di                                                    |
| -------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `useLokasiBrowser()` | `use-lokasi-browser.ts` | `{ lokasi, mintaLokasi }`. `lokasi.keadaan`: `belum`, `memuat`, `ada` (dengan `latitude`, `longitude`, dan `akurasiM`, perkiraan meleset dalam meter; `daftar-toko-terdekat.tsx` tidak memakai lokasi yang melesetnya lebih dari 1 km), `ditolak`, `tidak_didukung`, `tidak_aman` (bukan HTTPS atau localhost), atau `gagal` (posisi tidak terbaca atau habis waktu). Lokasi tidak dikirim ke server | `app/toko-terdekat/_components/daftar-toko-terdekat.tsx` (3.5) |
