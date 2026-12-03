// POST /api/akun/masuk — login pelanggan dengan username, email, atau nomor WhatsApp + password.
import { cariAkun } from "@/lib/server/akun-identitas";
import { batasLoginAkun } from "@/lib/server/batas-percobaan";
import { HttpError, bacaJson, ipDari, json, rute } from "@/lib/server/http";
import { cekPassword, hashPassword, profilPublik, setSesiAkun } from "@/lib/server/sesi";

export const POST = rute(async (req) => {
  const ip = ipDari(req);
  if (batasLoginAkun.terblokir(ip)) throw new HttpError(429, "Terlalu banyak percobaan. Coba lagi 10 menit lagi.");
  const b = await bacaJson(req);
  // "identitas" = username / email / nomor WA; "telepon" tetap diterima untuk aplikasi lama
  const u = await cariAkun(b.identitas ?? b.telepon);
  // Hash tetap dihitung walau akun tidak ada, supaya waktu respons tidak membocorkan akun terdaftar
  const ok = u?.password ? await cekPassword(String(b.password ?? ""), u.password) : (await hashPassword("x"), false);
  if (!ok || !u) {
    batasLoginAkun.catatGagal(ip);
    if (u && !u.password && u.googleId) throw new HttpError(401, "Akun ini dibuat dengan Google. Gunakan tombol Masuk dengan Google.");
    throw new HttpError(401, "Username/email/nomor WhatsApp atau kata sandi salah.");
  }
  batasLoginAkun.bersihkan(ip);
  await setSesiAkun(u);
  return json(profilPublik(u));
});
