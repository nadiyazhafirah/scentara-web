// GET /api/options — semua pilihan untuk halaman Racik, Keranjang, dan Admin.
import { json, rute } from "@/lib/server/http";
import { ambilOpsi } from "@/lib/server/opsi-toko";

export const GET = rute(async () => json(await ambilOpsi()));
