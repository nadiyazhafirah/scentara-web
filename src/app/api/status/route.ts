// GET /api/status — cek cepat: penyimpanan & AI mana yang aktif, dan apakah database tersambung.
import { cekKoneksi } from "@/lib/server/db";
import { penyediaAI, pakaiSupabase } from "@/lib/server/env";
import { json, rute } from "@/lib/server/http";

export const GET = rute(async () => {
  let database = "ok";
  try {
    await cekKoneksi();
  } catch (e) {
    database = e instanceof Error ? e.message : "gagal";
  }
  return json({ penyimpanan: pakaiSupabase ? "supabase" : "file-json", ai: penyediaAI ?? "lokal", database });
});
