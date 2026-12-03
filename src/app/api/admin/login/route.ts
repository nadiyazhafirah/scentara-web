// POST /api/admin/login — masuk admin dengan username atau email admin + password dari .env.
import { batasLoginAdmin } from "@/lib/server/batas-percobaan";
import { env } from "@/lib/server/env";
import { HttpError, bacaJson, ipDari, json, rute } from "@/lib/server/http";
import { samaAman, setSesiAdmin } from "@/lib/server/sesi";

export const POST = rute(async (req) => {
  const ip = ipDari(req);
  if (batasLoginAdmin.terblokir(ip)) throw new HttpError(429, "Terlalu banyak percobaan. Coba lagi 10 menit lagi.");
  // Di server produksi, password bawaan tidak boleh dipakai
  if (process.env.NODE_ENV === "production" && !process.env.ADMIN_PASSWORD)
    throw new HttpError(500, "ADMIN_PASSWORD belum diisi di pengaturan server.");
  const b = await bacaJson(req);
  const id = String(b.username ?? "").trim();
  // Semua perbandingan selalu dijalankan supaya waktu respons sama
  const userOk = samaAman(id, env.adminUsername);
  const emailOk = env.adminEmail.map((e) => samaAman(id.toLowerCase(), e)).includes(true);
  const passOk = samaAman(String(b.password ?? ""), env.adminPassword);
  if (!((userOk || emailOk) && passOk)) {
    batasLoginAdmin.catatGagal(ip);
    throw new HttpError(401, "Username/email atau password salah.");
  }
  batasLoginAdmin.bersihkan(ip);
  await setSesiAdmin();
  return json({ ok: true, username: env.adminUsername });
});
