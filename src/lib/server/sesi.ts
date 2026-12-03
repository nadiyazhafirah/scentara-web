// Sesi login pelanggan & admin.
// - Password pelanggan disimpan sebagai hash scrypt (tidak bisa dibaca balik).
// - Sesi berupa cookie httpOnly bertanda tangan HMAC: tidak perlu tabel sesi.
import "server-only";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import type { Pengguna, ProfilPublik } from "@/lib/shared/types";
import { satu } from "./db";
import { env, pakaiSupabase } from "./env";
import { HttpError } from "./http";

// ---------- Kunci tanda tangan ----------
function ambilRahasia(): string {
  if (env.sessionSecret) return env.sessionSecret;
  // Tanpa SESSION_SECRET: turunkan dari service role key (tetap rahasia & stabil antar-deploy)
  if (pakaiSupabase) return crypto.createHmac("sha256", env.supabaseServiceKey).update("aromakita-sesi").digest("hex");
  // Mode lokal: buat sekali dan simpan di data/.rahasia-sesi
  const f = path.join(process.cwd(), "data", ".rahasia-sesi");
  try {
    return fs.readFileSync(f, "utf8").trim();
  } catch {
    const r = crypto.randomBytes(32).toString("hex");
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, r, { mode: 0o600 });
    return r;
  }
}
let rahasia: string | null = null;
const tandaTangan = (data: string) => crypto.createHmac("sha256", (rahasia ??= ambilRahasia())).update(data).digest("base64url");

function buatToken(isi: object, detik: number) {
  const data = Buffer.from(JSON.stringify({ ...isi, exp: Date.now() + detik * 1000 })).toString("base64url");
  return `${data}.${tandaTangan(data)}`;
}
function bacaToken<T>(t: string | undefined): (T & { exp: number }) | null {
  if (!t) return null;
  const [data, sig] = t.split(".");
  if (!data || !sig || sig.length !== 43) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(tandaTangan(data)))) return null;
  try {
    const isi = JSON.parse(Buffer.from(data, "base64url").toString());
    return isi.exp > Date.now() ? isi : null;
  } catch {
    return null;
  }
}

// ---------- Password ----------
/** Tanda tangan pendek untuk tautan invoice (pembeli tamu bisa membuka invoice tanpa login). */
export const tokenInvoice = (id: string) => tandaTangan(`invoice:${id}`).slice(0, 22);
export const tautanInvoice = (id: string) => `/invoice/${encodeURIComponent(id)}?t=${tokenInvoice(id)}`;

export const hashPassword = (pw: string, salt = crypto.randomBytes(16).toString("hex")) =>
  new Promise<string>((ok, gagal) => crypto.scrypt(pw, salt, 64, (e, k) => (e ? gagal(e) : ok(`${salt}:${k.toString("hex")}`))));

export async function cekPassword(pw: string, simpan: string) {
  const [salt, hash] = String(simpan).split(":");
  if (!salt || !hash) return false;
  const k = (await hashPassword(pw, salt)).split(":")[1];
  return crypto.timingSafeEqual(Buffer.from(k, "hex"), Buffer.from(hash, "hex"));
}

// ---------- Akun pelanggan ----------
const COOKIE_AKUN = "ak_akun";
const SESI_AKUN_DETIK = 30 * 24 * 60 * 60;

export async function setSesiAkun(u: Pick<Pengguna, "id" | "versiSesi">) {
  (await cookies()).set(COOKIE_AKUN, buatToken({ u: u.id, v: u.versiSesi }, SESI_AKUN_DETIK), {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: SESI_AKUN_DETIK, secure: process.env.NODE_ENV === "production",
  });
}
export async function hapusSesiAkun() {
  (await cookies()).delete(COOKIE_AKUN);
}

/** Pengguna yang sedang login, atau null. Sesi lama tidak berlaku setelah ganti password. */
export async function akunSaatIni(): Promise<Pengguna | null> {
  const isi = bacaToken<{ u: string; v: number }>((await cookies()).get(COOKIE_AKUN)?.value);
  if (!isi) return null;
  const u = await satu("users", isi.u);
  return u && (u.versiSesi ?? 0) === isi.v ? u : null;
}
export async function wajibAkun(): Promise<Pengguna> {
  const u = await akunSaatIni();
  if (!u) throw new HttpError(401, "Silakan masuk ke akunmu dulu.");
  return u;
}

export const profilPublik = (u: Pengguna): ProfilPublik => ({
  id: u.id, nama: u.nama, telepon: u.telepon ?? "", username: u.username ?? "", email: u.email ?? "",
  pakaiGoogle: Boolean(u.googleId), punyaPassword: Boolean(u.password),
  alamat: u.alamat ?? "", favorit: u.favorit ?? [], racikan: u.racikan ?? [], dibuat: u.dibuat,
});

// ---------- Admin ----------
const COOKIE_ADMIN = "ak_admin";
const SESI_ADMIN_DETIK = 8 * 60 * 60;
// Sidik password admin: sesi lama otomatis tidak berlaku bila ADMIN_PASSWORD diganti
const sidikAdmin = () => crypto.createHash("sha256").update(env.adminUsername + ":" + env.adminPassword).digest("hex").slice(0, 16);

export const samaAman = (a: string, b: string) =>
  crypto.timingSafeEqual(crypto.createHash("sha256").update(a).digest(), crypto.createHash("sha256").update(b).digest());

export async function setSesiAdmin() {
  (await cookies()).set(COOKIE_ADMIN, buatToken({ r: "admin", s: sidikAdmin() }, SESI_ADMIN_DETIK), {
    httpOnly: true, sameSite: "strict", path: "/", maxAge: SESI_ADMIN_DETIK, secure: process.env.NODE_ENV === "production",
  });
}
export async function hapusSesiAdmin() {
  (await cookies()).delete(COOKIE_ADMIN);
}
export async function wajibAdmin() {
  const isi = bacaToken<{ r: string; s: string }>((await cookies()).get(COOKIE_ADMIN)?.value);
  if (!isi || isi.r !== "admin" || isi.s !== sidikAdmin()) throw new HttpError(401, "Silakan login sebagai admin.");
}
