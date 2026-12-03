// POST /api/akun/racikan — simpan racikan custom ke akun (harga tetap dihitung ulang saat memesan).
import type { ItemKeranjang, RacikanTersimpan } from "@/lib/shared/types";
import { perbarui } from "@/lib/server/db";
import { HttpError, bacaJson, idAcak, json, rute } from "@/lib/server/http";
import { wajibAkun } from "@/lib/server/sesi";

const MAKS_RACIKAN = 30;

export const POST = rute(async (req) => {
  const akun = await wajibAkun();
  const it = (await bacaJson(req)).item as ItemKeranjang | undefined;
  if (!it || it.tipe !== "custom" || !it.formula || JSON.stringify(it).length > 30_000)
    throw new HttpError(400, "Data racikan tidak valid.");
  if ((akun.racikan ?? []).length >= MAKS_RACIKAN)
    throw new HttpError(400, `Maksimal ${MAKS_RACIKAN} racikan tersimpan. Hapus yang lama dulu.`);
  const baru: RacikanTersimpan = { id: idAcak("RCK", 4), disimpan: new Date().toISOString(), item: { ...it, qty: 1, key: undefined } };
  await perbarui("users", akun.id, (x) => {
    x.racikan = [baru, ...(x.racikan ?? [])].slice(0, MAKS_RACIKAN);
  });
  return json(baru, 201);
});
