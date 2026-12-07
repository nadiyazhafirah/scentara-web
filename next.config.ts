import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Gambar katalog disajikan dari Supabase Storage lewat /api/foto/...
  images: { unoptimized: true },
  // Jangan beri tahu penyerang framework yang dipakai (header X-Powered-By: Next.js)
  poweredByHeader: false,
  // Header keamanan dasar untuk semua halaman
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // Peramban wajib memakai HTTPS selama 1 tahun (diabaikan peramban saat diakses lewat http://localhost)
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
        ],
      },
    ];
  },
};

export default nextConfig;
