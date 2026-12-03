// GET /api/ulasan/terbaru — ulasan bintang 4-5 terbaru untuk testimoni di beranda.
import { json, rute } from "@/lib/server/http";
import { ulasanTerbaru } from "@/lib/server/katalog";

export const GET = rute(async () => json(await ulasanTerbaru()));
