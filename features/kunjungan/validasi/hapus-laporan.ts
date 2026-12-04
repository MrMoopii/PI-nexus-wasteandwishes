import { z } from "zod";

/** ID laporan yang boleh diminta pelanggan untuk dihapus. */
export const skemaHapusLaporan = z.object({
  idLaporan: z.coerce.number({ error: "Laporan tidak valid." })
    .int({ error: "Laporan tidak valid." })
    .positive({ error: "Laporan tidak valid." }),
});
