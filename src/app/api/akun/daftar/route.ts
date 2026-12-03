// POST /api/akun/daftar — buat akun pelanggan (nama, username, email, nomor WhatsApp, password).
import { normTel } from "@/lib/shared/format";
import type { Pengguna } from "@/lib/shared/types";
import { cekEmail, cekUsername, pastikanBelumDipakai } from "@/lib/server/akun-identitas";
import { tambah } from "@/lib/server/db";
import { HttpError, bacaJson, daftarId, idAcak, json, rute, teks } from "@/lib/server/http";
import { hashPassword, profilPublik, setSesiAkun } from "@/lib/server/sesi";

export const POST = rute(async (req) => {
  const b = await bacaJson(req);
  const nama = teks(b.nama, 60);
  const telepon = normTel(b.telepon);
  const password = String(b.password ?? "");
  if (nama.length < 2) throw new HttpError(400, "Isi nama kamu.");
  const username = cekUsername(b.username);
  const email = cekEmail(b.email);
  if (!/^0\d{8,13}$/.test(telepon)) throw new HttpError(400, "Nomor WhatsApp tidak valid. Contoh: 081234567890");
  if (password.length < 8) throw new HttpError(400, "Password minimal 8 karakter.");
  await pastikanBelumDipakai({ telepon, username, email });

  const u: Pengguna = {
    id: idAcak("USR", 5), nama, telepon, username, email, googleId: "", password: await hashPassword(password),
    alamat: "", favorit: daftarId(b.favorit), racikan: [], versiSesi: 0, dibuat: new Date().toISOString(),
  };
  // Kolom unik di database: bila dua pendaftaran bersamaan, yang kedua mendapat 409
  await tambah("users", u).catch((e) => {
    throw e instanceof HttpError && e.status === 409 ? new HttpError(409, "Username, email, atau nomor ini sudah terdaftar. Silakan masuk.") : e;
  });
  await setSesiAkun(u);
  return json(profilPublik(u), 201);
});
