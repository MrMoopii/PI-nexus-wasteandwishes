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
