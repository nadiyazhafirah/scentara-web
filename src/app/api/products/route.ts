// GET /api/products — katalog beserta rating dari ulasan pembeli.
import { json, rute } from "@/lib/server/http";
import { produkDenganRating } from "@/lib/server/katalog";

export const GET = rute(async () => json(await produkDenganRating()));
