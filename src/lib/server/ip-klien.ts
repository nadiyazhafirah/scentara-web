// IP pengunjung untuk pembatasan percobaan login.
// Entri PERTAMA X-Forwarded-For bisa diisi bebas oleh pengirim request, jadi tidak boleh dipercaya.
// Entri TERAKHIR ditambahkan oleh proxy terdekat: Nginx ($proxy_add_x_forwarded_for) atau Vercel.
// Syarat di VPS: port aplikasi tidak boleh terbuka langsung ke internet (hanya lewat Nginx).
export function ipDariHeader(header: { get(nama: string): string | null }): string {
  const daftar = (header.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return daftar.at(-1) || header.get("x-real-ip")?.trim() || "lokal";
}
