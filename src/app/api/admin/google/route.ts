// GET /api/admin/google — apakah tombol Google untuk admin aktif (GOOGLE_CLIENT_ID dan ADMIN_EMAIL terisi).
// POST /api/admin/google — masuk admin dengan ID token Google; email Google harus terdaftar di ADMIN_EMAIL.
import { batasLoginAdmin } from "@/lib/server/batas-percobaan";
import { env } from "@/lib/server/env";
import { verifikasiGoogle } from "@/lib/server/google";
import { HttpError, bacaJson, ipDari, json, rute } from "@/lib/server/http";
import { setSesiAdmin } from "@/lib/server/sesi";

const aktif = () => Boolean(env.googleClientId && env.adminEmail.length);

export const GET = rute(async () => json({ aktif: aktif() }));

export const POST = rute(async (req) => {
  if (!aktif()) throw new HttpError(404, "Masuk admin dengan Google belum diaktifkan.");
  const ip = ipDari(req);
  if (batasLoginAdmin.terblokir(ip)) throw new HttpError(429, "Terlalu banyak percobaan. Coba lagi 10 menit lagi.");
  const b = await bacaJson(req);
  let email = "";
  try {
    email = (await verifikasiGoogle(b.credential)).email.toLowerCase();
  } catch (e) {
    batasLoginAdmin.catatGagal(ip);
    throw e;
  }
  if (!env.adminEmail.includes(email)) {
    batasLoginAdmin.catatGagal(ip);
    throw new HttpError(403, `Akun Google ${email} bukan akun admin.`);
  }
  batasLoginAdmin.bersihkan(ip);
  await setSesiAdmin();
  return json({ ok: true, username: env.adminUsername });
});
