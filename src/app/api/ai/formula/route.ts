// POST /api/ai/formula — cerita/suasana + bahan pilihan → formula parfum (Claude, atau lokal).
import { bersihkanBahan, jenisBawaan } from "@/lib/shared/opsi";
import { buatFormula } from "@/lib/server/ai";
import { HttpError, bacaJson, json, rute, teks } from "@/lib/server/http";
import { bahanDanJenis } from "@/lib/server/katalog";

export const maxDuration = 60;

export const POST = rute(async (req) => {
  const [b, daftar] = await Promise.all([bacaJson(req), bahanDanJenis()]);
  const cerita = teks(b.cerita, 2000);
  const bahan = bersihkanBahan(b.bahan, daftar.bahan);
  if (cerita.length < 5 && bahan.length === 0)
    throw new HttpError(400, "Pilih minimal satu bahan atau ceritakan suasana yang kamu inginkan.");
  const conc = daftar.jenis.find((c) => c.id === b.konsentrasi) ?? jenisBawaan(daftar.jenis);
  const gender = ["unisex", "wanita", "pria"].includes(String(b.gender)) ? String(b.gender) : "unisex";
  return json(await buatFormula({ cerita, conc, gender, hindari: teks(b.hindari, 200), bahan }));
});
