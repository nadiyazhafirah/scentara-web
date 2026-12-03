// GET /api/akun — profil + riwayat pesanan. PATCH /api/akun — ubah profil (nama, username, email, nomor WA, alamat), favorit, atau password.
import { normTel } from "@/lib/shared/format";
import { cekEmail, cekUsername, pastikanBelumDipakai } from "@/lib/server/akun-identitas";
import { perbarui, semua } from "@/lib/server/db";
import { rapikanSemua } from "@/lib/server/kedaluwarsa";
import { HttpError, bacaJson, daftarId, json, rute, teks } from "@/lib/server/http";
import { cekPassword, hashPassword, profilPublik, setSesiAkun, wajibAkun } from "@/lib/server/sesi";

export const GET = rute(async () => {
  const akun = await wajibAkun();
  const pesanan = (await rapikanSemua(await semua("orders", { userId: akun.id })))
    .sort((a, b) => b.dibuat.localeCompare(a.dibuat))
    .map((o) => ({
      id: o.id, dibuat: o.dibuat, status: o.status, total: o.total, pembayaran: o.pembayaran?.status,
      jumlah: o.items.reduce((s, i) => s + (i.qty || 1), 0),
      items: o.items.map((i) => ({ nama: i.nama, botol: i.botol, tipe: i.tipe })),
    }));
  return json({ ...profilPublik(akun), pesanan });
});

export const PATCH = rute(async (req) => {
  const akun = await wajibAkun();
  const b = await bacaJson(req);
  let hashBaru: string | null = null;
  if (b.passwordBaru !== undefined) {
    if (String(b.passwordBaru).length < 8) throw new HttpError(400, "Password baru minimal 8 karakter.");
    // Akun Google tanpa password boleh membuat password pertama tanpa password lama
    if (akun.password && !(await cekPassword(String(b.passwordLama ?? ""), akun.password))) throw new HttpError(400, "Password lama salah.");
    hashBaru = await hashPassword(String(b.passwordBaru));
  }
  const username = b.username !== undefined ? cekUsername(b.username, false) : undefined;
  const email = b.email !== undefined ? cekEmail(b.email, !akun.telepon && !username) : undefined;
  let telepon: string | undefined;
  if (b.telepon !== undefined) {
    telepon = normTel(b.telepon);
    if (!/^0\d{8,13}$/.test(telepon)) throw new HttpError(400, "Nomor WhatsApp tidak valid. Contoh: 081234567890");
  }
  if (akun.googleId && email !== undefined && email !== akun.email) throw new HttpError(400, "Email akun Google mengikuti akun Google-mu.");
  await pastikanBelumDipakai({ username: username || undefined, email: email || undefined, telepon }, akun.id);
  const u = await perbarui("users", akun.id, (x) => {
    if (username !== undefined) x.username = username;
    if (email !== undefined) x.email = email;
    if (telepon !== undefined) x.telepon = telepon;
    if (b.nama !== undefined && teks(b.nama, 60).length >= 2) x.nama = teks(b.nama, 60);
    if (b.alamat !== undefined) x.alamat = teks(b.alamat, 300);
    if (b.favorit !== undefined) x.favorit = daftarId(b.favorit);
    // Ganti password = keluarkan semua sesi lama
    if (hashBaru) {
      x.password = hashBaru;
      x.versiSesi = (x.versiSesi ?? 0) + 1;
    }
  });
  if (!u) throw new HttpError(401, "Silakan masuk ke akunmu dulu.");
  if (hashBaru) await setSesiAkun(u);
  return json(profilPublik(u));
});
