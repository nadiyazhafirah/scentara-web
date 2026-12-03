import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Gambar katalog disajikan dari Supabase Storage lewat /api/foto/...
  images: { unoptimized: true },
  // Header keamanan dasar untuk semua halaman
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
