// POST /api/orders — buat pesanan dari keranjang, lalu kembalikan tautan WhatsApp ke admin.
import { asalDari, bacaJson, json, rute } from "@/lib/server/http";
import { buatPesanan } from "@/lib/server/pesanan";

export const POST = rute(async (req) => json(await buatPesanan(await bacaJson(req), asalDari(req)), 201));
