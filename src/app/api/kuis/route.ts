// GET /api/kuis — daftar pertanyaan. POST /api/kuis — rekomendasi parfum dari jawaban.
import { PERTANYAAN, bersihkanJawaban, hasilLokal } from "@/lib/shared/kuis";
import { perhalusKuis } from "@/lib/server/ai";
import { HttpError, bacaJson, json, rute } from "@/lib/server/http";
import { produkDenganRating } from "@/lib/server/katalog";

export const maxDuration = 60;

export const GET = rute(async () => json({ pertanyaan: PERTANYAAN }));

export const POST = rute(async (req) => {
  const jawaban = bersihkanJawaban((await bacaJson(req)).jawaban);
  if (Object.keys(jawaban).length < 3) throw new HttpError(400, "Jawab minimal 3 pertanyaan dulu.");
  const products = await produkDenganRating();
  const { sumber, hasil } = await perhalusKuis(products, jawaban, hasilLokal(products, jawaban));
  return json({
    sumber,
    ...hasil,
    rekomendasi: hasil.rekomendasi.map((r) => ({ ...r, produk: products.find((p) => p.id === r.id) })),
  });
});
