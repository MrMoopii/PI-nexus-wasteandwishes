import "server-only";

/**
 * Titik waktu event berakhir pada hari|longgar yang sama.
 * Kalau waktu selesai tidak diisi, event dianggap berakhir sampai akhir hari.
 */
function waktuSelesaiEvent(
  tanggalPelaksanaan: string,
  waktuSelesai: string | null,
): Date {
  const eventDate = new Date(tanggalPelaksanaan + "T00:00:00Z"); // Ensure UTC interpretation for date string
  if (waktuSelesai) {
    const [hours, minutes] = waktuSelesai.split(":");
    // Set time to specified time on that date
    eventDate.setUTCHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
  } else {
    // End of day (23:59:59.999) in the date's timezone (Jakarta)
    // Since we use UTC for parsing, we set it to midnight of next day and subtract 1ms.
    eventDate.setUTCDate(eventDate.getUTCDate() + 1);
    eventDate.setUTCHours(0, 0, 0, 0);
    eventDate.setUTCDate(eventDate.getUTCDate() - 1);
    eventDate.setUTCHours(23, 59, 59, 999);
  }
  return eventDate;
}

/**
 * Status akhir event setelah memperhitungkan waktu sekarang (Jakarta).
 * Event yang waktunya sudah lewat menjadi "lalu", apa pun pilihan admin.
 */
export function statusAkhirEvent(
  statusInput: string,
  tanggalPelaksanaan: string,
  waktuSelesai: string | null,
): "draft" | "aktif" | "lalu" {
  const nowJakarta = new Date(new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }));
  const eventEnd = waktuSelesaiEvent(tanggalPelaksanaan, waktuSelesai);

  // Check if event end time (in WIB context) is before now in WIB context.
  // Direct Date comparison across timezones is tricky; comparing the resultant Date objects
  // after ensuring they represent the same time point in WIB is safer.
  if (eventEnd < nowJakarta) {
    return "lalu";
  }

  if (statusInput === "draft" || statusInput === "aktif" || statusInput === "lalu") {
    return statusInput;
  }
  return "draft";
}

/**
 * Event yang statusnya harus direstruktur karena waktu sudah lewat:
 * yang aktif jadi "lalu", dan yang draft yang waktunya sudahLewat juga jadi "lalu".
 * Event draft yang waktunya sudah tiba tapi belum selesai jadi "aktif".
 */
export function eventYangStatusnyaBerubah(
  daftarEvent: {
    idEvent: number;
    statusEvent: string; // Changed to string to match EventTampilan from DB
    tanggalPelaksanaan: string;
    waktuMulai: string | null;
    waktuSelesai: string | null;
  }[],
  sekarang: Date,
): { keLalu: number[]; keAktif: number[] } {
  const keLalu: number[] = [];
  const keAktif: number[] = [];

  for (const event of daftarEvent) {
    const eventEnd = waktuSelesaiEvent(event.tanggalPelaksanaan, event.waktuSelesai);

    const eventStart = new Date(event.tanggalPelaksanaan + "T00:00:00Z");
    if (event.waktuMulai) {
      const [hours, minutes] = event.waktuMulai.split(":");
      eventStart.setUTCHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
    } else {
      eventStart.setUTCHours(0, 0, 0, 0);
    }

    // Compare using Jakarta time representation for consistency
    const nowJakarta = new Date(sekarang.toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }));

    // Aktif yang sudah lewat menjadi "lalu".
    if (event.statusEvent === "aktif" && eventEnd < nowJakarta) {
      keLalu.push(event.idEvent);
      continue;
    }
    // Draft yang waktunya sudah lewat jauh juga menjadi "lalu".
    if (event.statusEvent === "draft" && eventEnd < nowJakarta) {
      keLalu.push(event.idEvent);
      continue;
    }
    // Draft yang sudah waktunya tayang dan belum selesai menjadi "aktif".
    if (event.statusEvent === "draft" && eventStart <= nowJakarta) {
      keAktif.push(event.idEvent);
    }
  }

  return { keLalu, keAktif };
}

/**
 * Apakah event sudah lewat waktu, dipakai untuk menyaring tab "lalu" di admin.
 * Event aktif yang waktunya lewat tetap tampil di tab "lalu".
 */
export function eventSudahLewat(event: {
  idEvent: number;
  statusEvent: string; // Changed to string to match EventTampilan from DB
  tanggalPelaksanaan: string;
  waktuMulai: string | null;
  waktuSelesai: string | null;
}, sekarang: Date): boolean {
  const nowJakarta = new Date(sekarang.toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }));
  return waktuSelesaiEvent(event.tanggalPelaksanaan, event.waktuSelesai) < nowJakarta;
}