import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Batas panjang file kode (CONTRIBUTING.md bagian 4.2 no. 9).
// Semua baris dihitung, termasuk baris kosong dan komentar.
const BATAS_BARIS = {
  max: 300,
  skipBlankLines: false,
  skipComments: false,
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{js,jsx,mjs,cjs,ts,tsx}"],
    rules: {
      "max-lines": ["error", BATAS_BARIS],
    },
  },
  // Larangan type assertion `as` (CONTRIBUTING.md bagian 9.1). `as const`
  // tetap boleh. Pakai pemeriksa `is…()` di types.ts atau skema Zod.
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/consistent-type-assertions": [
        "error",
        { assertionStyle: "never" },
      ],
    },
  },
  // Pengecualian sementara: hanya peringatan, bukan error.
  // Berisi file yang sudah melebihi 300 baris sebelum aturan ini dibuat
  // (23 Nov 2026). File di sini TIDAK boleh bertambah panjang.
  // Setelah sebuah file dipecah, hapus namanya dari daftar ini.
  // Jangan menambah file baru ke daftar ini.
  {
    files: [
      "components/admin/ImageKitUpload.tsx",
      "components/admin/ImageKitEventUpload.tsx",
      "app/admin/users/UsersManagementContent.tsx",
      "components/event-slider/EventSlider.tsx",
      "components/profile/ProfilContent.tsx",
      "components/admin/ProdukForm.tsx",
      "app/admin/jadwal-pengambilan/JadwalManagementContent.tsx",
      "app/admin/reports/page.tsx",
      "app/admin/produk/ProdukContent.tsx",
      "app/about/page.tsx",
    ],
    rules: {
      "max-lines": ["warn", BATAS_BARIS],
    },
  },
  // Pengecualian sementara untuk `as`: hanya peringatan, bukan error.
  // Berisi file yang sudah memakai `as` sebelum aturan ini dibuat (1 Des 2026).
  // Jangan menambah `as` baru di file ini. Setelah `as` di sebuah file dihapus,
  // hapus namanya dari daftar ini. Jangan menambah file baru ke daftar ini.
  {
    files: [
      "app/admin/produk/actions.ts",
      "auth.config.ts",
      "lib/auth.ts",
      "components/admin/ImageKitUpload.tsx",
      "components/admin/ImageKitEventUpload.tsx",
      "components/event-slider/EventSlider.tsx",
      "components/header/ProfileDropdown.tsx",
      "components/profile/ProfilContent.tsx",
    ],
    rules: {
      "@typescript-eslint/consistent-type-assertions": [
        "warn",
        { assertionStyle: "never" },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
