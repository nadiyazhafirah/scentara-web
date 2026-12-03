// Aturan username/email akun pelanggan dan pencarian akun dari isian login
// (username, email, atau nomor WhatsApp dalam satu kolom).
import "server-only";
import { normTel } from "@/lib/shared/format";
import type { Pengguna } from "@/lib/shared/types";
import { semua } from "./db";
import { HttpError } from "./http";

export const POLA_USERNAME = /^[a-z0-9](?:[a-z0-9._]{1,18}[a-z0-9])$/;
const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DIPESAN = new Set(["admin", "administrator", "scentara", "aromakita", "support", "cs", "toko"]);

export const normUsername = (v: unknown) => String(v ?? "").trim().replace(/^@/, "").toLowerCase();
export const normEmail = (v: unknown) => String(v ?? "").trim().toLowerCase();

/** Periksa username (wajib atau opsional). Mengembalikan "" bila kosong dan tidak wajib. */
export function cekUsername(v: unknown, wajib = true) {
  const u = normUsername(v);
  if (!u && !wajib) return "";
  if (!POLA_USERNAME.test(u)) throw new HttpError(400, "Username 3-20 karakter: huruf, angka, titik, atau garis bawah (tidak boleh diawali/diakhiri titik).");
  if (DIPESAN.has(u)) throw new HttpError(400, "Username ini tidak bisa dipakai. Coba yang lain.");
  return u;
}
export function cekEmail(v: unknown, wajib = true) {
  const e = normEmail(v);
  if (!e && !wajib) return "";
  if (e.length > 120 || !POLA_EMAIL.test(e)) throw new HttpError(400, "Alamat email tidak valid. Contoh: nama@gmail.com");
  return e;
}

/** Pastikan username/email/telepon belum dipakai akun lain. */
export async function pastikanBelumDipakai(x: { username?: string; email?: string; telepon?: string }, kecualiId = "") {
  const cek = async (kunci: "username" | "email" | "telepon", nilai: string | undefined, pesan: string) => {
    if (!nilai) return;
    const ada = (await semua("users", { [kunci]: nilai })).some((u) => u.id !== kecualiId);
    if (ada) throw new HttpError(409, pesan);
  };
  await cek("telepon", x.telepon, "Nomor WhatsApp ini sudah terdaftar. Silakan masuk.");
  await cek("username", x.username, "Username sudah dipakai. Coba yang lain.");
  await cek("email", x.email, "Email ini sudah terdaftar. Silakan masuk.");
}

/** Cari akun dari isian login: email (ada @), nomor WhatsApp (angka), atau username. */
export async function cariAkun(identitas: unknown): Promise<Pengguna | null> {
  const v = String(identitas ?? "").trim();
  if (!v) return null;
  if (v.includes("@") && !v.startsWith("@")) return (await semua("users", { email: normEmail(v) }))[0] ?? null;
  if (/^[+\d][\d\s-]{6,}$/.test(v)) {
    const telepon = normTel(v);
    if (telepon) {
      const [u] = await semua("users", { telepon });
      if (u) return u;
    }
  }
  const username = normUsername(v);
  return username ? ((await semua("users", { username }))[0] ?? null) : null;
}
