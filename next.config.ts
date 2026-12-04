import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pengalihan URL alur lama yang dihapus di kode tugas 4.4, menggantikan
  // page.tsx yang sebelumnya mengalihkan. Tautan lama tetap sampai ke halaman baru.
  async redirects() {
    return [
      { source: "/event/checkout/:id", destination: "/event", permanent: true },
      { source: "/event/bukti/:id", destination: "/event", permanent: true },
      { source: "/admin/peserta-event", destination: "/admin/events", permanent: true },
      { source: "/admin/peserta-event/:id", destination: "/admin/events", permanent: true },
      { source: "/langganan/buat-jadwal-rutin", destination: "/langganan", permanent: true },
      { source: "/langganan/buat-jadwal-janjian", destination: "/langganan", permanent: true },
      { source: "/admin/reports", destination: "/admin/laporan-bulanan", permanent: true },
      { source: "/admin/jadwal-pengambilan", destination: "/admin/kunjungan", permanent: true },
      // Halaman "Buat kunjungan" diganti "Jadwal kunjungan" yang hanya menampilkan
      // data. Tautan lama diarahkan ke halaman baru.
      { source: "/admin/buat-kunjungan", destination: "/admin/jadwal-kunjungan", permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ik.imagekit.io",
      },
    ],
  },
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    agentFeedback: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
