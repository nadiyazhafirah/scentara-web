// GET /api/akun/google — Client ID untuk tombol Google (kosong = fitur belum diaktifkan).
// POST /api/akun/google — masuk/daftar dengan ID token Google. Akun dicari dari Google ID, lalu email;
// bila belum ada, akun baru dibuat (nomor WhatsApp dilengkapi sesudahnya).
import type { Pengguna } from "@/lib/shared/types";
import { batasLoginAkun } from "@/lib/server/batas-percobaan";
import { perbarui, semua, tambah } from "@/lib/server/db";
import { env } from "@/lib/server/env";
import { verifikasiGoogle } from "@/lib/server/google";
import { HttpError, bacaJson, daftarId, idAcak, ipDari, json, rute } from "@/lib/server/http";
import { profilPublik, setSesiAkun } from "@/lib/server/sesi";

export const GET = rute(async () => json({ clientId: env.googleClientId }));

export const POST = rute(async (req) => {
  const ip = ipDari(req);
  if (batasLoginAkun.terblokir(ip)) throw new HttpError(429, "Terlalu banyak percobaan. Coba lagi 10 menit lagi.");
  const b = await bacaJson(req);
  let g;
  try {
    g = await verifikasiGoogle(b.credential);
  } catch (e) {
    batasLoginAkun.catatGagal(ip);
    throw e;
  }
  batasLoginAkun.bersihkan(ip);

  let u: Pengguna | null = (await semua("users", { googleId: g.sub }))[0] ?? null;
  let baru = false;
  if (!u) {
    const lama = (await semua("users", { email: g.email }))[0];
    if (lama) {
      // Email Google sudah terverifikasi: hubungkan ke akun yang memakai email yang sama
      u = await perbarui("users", lama.id, (x) => { x.googleId = g.sub; });
    } else {
      const akun: Pengguna = {
        id: idAcak("USR", 5), nama: g.nama || g.email.split("@")[0], telepon: "", username: "", email: g.email, googleId: g.sub,
        password: "", alamat: "", favorit: daftarId(b.favorit), racikan: [], versiSesi: 0, dibuat: new Date().toISOString(),
      };
      u = await tambah("users", akun);
      baru = true;
    }
  }
  if (!u) throw new HttpError(500, "Gagal masuk dengan Google. Coba lagi.");
  await setSesiAkun(u);
  return json({ ...profilPublik(u), baru }, baru ? 201 : 200);
});
