// Unggah gambar ke ImageKit langsung dari browser (komponen klien admin).
// Kunci privat tetap di server: tanda tangan upload diminta ke /api/admin/imagekit-auth.
// Berbeda dari lib/imagekit.ts yang memakai SDK server dan tidak boleh terimpor ke klien.

const TIPE_DIIZINKAN = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
const UKURAN_MAKS = 20 * 1024 * 1024; // 20 MB

type DataIzin = { signature: string; expire: number; token: string };

/** Hasil unggah satu file: URL dan fileId ImageKit, atau pesan kegagalan untuk ditampilkan. */
export type HasilUnggah =
  { ok: true; url: string; fileId: string } | { ok: false; pesan: string };

/**
 * Cek format dan ukuran file sebelum masuk staging.
 * Mengembalikan pesan error untuk ditampilkan, atau null jika file boleh dipakai.
 */
export function cekFileGambar(file: File): string | null {
  if (!TIPE_DIIZINKAN.includes(file.type)) {
    return `Format file "${file.name}" tidak didukung. Hanya file JPG, JPEG, PNG, dan WEBP yang diizinkan.`;
  }
  if (file.size > UKURAN_MAKS) {
    return `Ukuran file "${file.name}" melebihi batas maksimal 20 MB.`;
  }
  return null;
}

/**
 * Kecilkan gambar (lebar maks 1600px) dan ubah ke WebP di browser supaya upload ringan.
 * Jika browser tidak bisa membuat WebP, file asli dipakai. Gagal jika file rusak.
 */
async function kompresGambar(
  file: File,
  maxWidth = 1600,
  quality = 0.82,
): Promise<{ blob: Blob; fileName: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Gagal membaca file gambar."));
        return;
      }
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          return reject(new Error("Gagal memproses gambar di browser."));
        }

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              const baseName =
                file.name.substring(0, file.name.lastIndexOf(".")) || file.name;
              resolve({
                blob,
                fileName: `${baseName.replace(/\s+/g, "_")}.webp`,
              });
            } else {
              resolve({ blob: file, fileName: file.name });
            }
          },
          "image/webp",
          quality,
        );
      };
      img.onerror = () =>
        reject(new Error("File gambar rusak atau tidak dapat dibaca."));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });
}

/** Ambil `message` dari respons error ImageKit; undefined jika respons bukan JSON. */
function bacaPesanImageKit(teks: string): string | undefined {
  try {
    const isi = JSON.parse(teks);
    return typeof isi?.message === "string" ? isi.message : undefined;
  } catch {
    return undefined;
  }
}

/** Kirim blob ke API upload ImageKit lewat XHR supaya progres bisa dilaporkan. */
function kirimKeImageKit({
  blob,
  fileName,
  dataIzin,
  publicKey,
  folder,
  onProgres,
}: {
  blob: Blob;
  fileName: string;
  dataIzin: DataIzin;
  publicKey: string;
  folder: string;
  onProgres: (persen: number) => void;
}): Promise<{ url: string; fileId: string }> {
  return new Promise((resolve, reject) => {
    const uniqueFileName = `${Math.floor(Date.now() / 1000)}_${fileName}`;
    const formData = new FormData();
    formData.append("file", blob, fileName);
    formData.append("fileName", uniqueFileName);
    formData.append("publicKey", publicKey);
    formData.append("signature", dataIzin.signature);
    formData.append("expire", dataIzin.expire.toString());
    formData.append("token", dataIzin.token);
    formData.append("folder", folder);
    formData.append("useUniqueFileName", "true");

    const xhr = new XMLHttpRequest();

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgres(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const res = JSON.parse(xhr.responseText);
          resolve({ url: res.url, fileId: res.fileId });
        } catch {
          reject(new Error("Format respons ImageKit tidak dikenali."));
        }
      } else {
        reject(
          new Error(
            bacaPesanImageKit(xhr.responseText) ??
              `Upload gagal (${xhr.status})`,
          ),
        );
      }
    };

    xhr.onerror = () => {
      reject(new Error("Koneksi jaringan terputus saat mengunggah."));
    };

    xhr.open("POST", "https://upload.imagekit.io/api/v1/files/upload");
    xhr.send(formData);
  });
}

/**
 * Unggah satu file gambar ke folder ImageKit. Hanya untuk halaman admin, karena izin upload
 * dari /api/admin/imagekit-auth butuh sesi admin. `onProgres` dipanggil saat upload mulai (0)
 * dan selama berjalan. Kegagalan dikembalikan sebagai `{ ok: false, pesan }`, tidak dilempar.
 */
export async function unggahFileGambar(
  file: File,
  folder: string,
  onProgres: (persen: number) => void,
): Promise<HasilUnggah> {
  try {
    // 1. Kompres di browser.
    const { blob, fileName } = await kompresGambar(file);

    // 2. Minta tanda tangan upload ke server (butuh sesi admin).
    const authRes = await fetch("/api/admin/imagekit-auth");
    if (!authRes.ok) {
      const errorData = await authRes.json().catch(() => ({}));
      return {
        ok: false,
        pesan: errorData.error || "Gagal mendapatkan izin upload dari server.",
      };
    }
    const dataIzin = await authRes.json();

    // 3. Public key dari server, atau dari variabel lingkungan klien.
    const publicKey =
      dataIzin.publicKey ||
      process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY ||
      process.env.NEXT_PUBLIC_PUBLIC_KEY;
    if (!publicKey) {
      return {
        ok: false,
        pesan: "Public key ImageKit belum disetel di environment variables.",
      };
    }

    // 4. Unggah sambil melaporkan progres.
    onProgres(0);
    const hasil = await kirimKeImageKit({
      blob,
      fileName,
      dataIzin,
      publicKey,
      folder,
      onProgres,
    });
    return { ok: true, ...hasil };
  } catch (err: unknown) {
    return {
      ok: false,
      pesan:
        err instanceof Error ? err.message : "Terjadi kesalahan saat upload.",
    };
  }
}
