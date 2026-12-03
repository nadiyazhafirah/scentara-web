// Verifikasi ID token "Masuk dengan Google" (Google Identity Services) tanpa pustaka tambahan:
// tanda tangan RS256 dicek dengan kunci publik Google (JWKS), lalu aud/iss/exp/email.
import "server-only";
import crypto from "node:crypto";
import { env } from "./env";
import { HttpError } from "./http";

export interface ProfilGoogle {
  sub: string;
  email: string;
  nama: string;
}

type Jwk = JsonWebKey & { kid: string };
let cache: { kunci: Jwk[]; sampai: number } | null = null;

async function kunciGoogle(paksa = false): Promise<Jwk[]> {
  if (!paksa && cache && cache.sampai > Date.now()) return cache.kunci;
  const r = await fetch("https://www.googleapis.com/oauth2/v3/certs", {
    cache: "no-store",
  });
  if (!r.ok)
    throw new HttpError(502, "Tidak bisa menghubungi Google. Coba lagi.");
  const umur = Number(
    /max-age=(\d+)/.exec(r.headers.get("cache-control") ?? "")?.[1] ?? 3600,
  );
  const { keys } = (await r.json()) as { keys: Jwk[] };
  cache = { kunci: keys, sampai: Date.now() + umur * 1000 };
  return keys;
}

const b64 = (s: string) =>
  Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64");

export async function verifikasiGoogle(token: unknown): Promise<ProfilGoogle> {
  if (!env.googleClientId)
    throw new HttpError(
      400,
      "Masuk dengan Google belum diaktifkan di toko ini.",
    );
  const bagian = String(token ?? "").split(".");
  if (bagian.length !== 3)
    throw new HttpError(400, "Token Google tidak valid.");
  const [h, p, sig] = bagian;
  let kepala: { alg?: string; kid?: string }, isi: Record<string, unknown>;
  try {
    kepala = JSON.parse(b64(h).toString("utf8"));
    isi = JSON.parse(b64(p).toString("utf8"));
  } catch {
    throw new HttpError(400, "Token Google tidak valid.");
  }
  if (kepala.alg !== "RS256" || !kepala.kid)
    throw new HttpError(400, "Token Google tidak valid.");
  let jwk = (await kunciGoogle()).find((k) => k.kid === kepala.kid);
  if (!jwk) jwk = (await kunciGoogle(true)).find((k) => k.kid === kepala.kid); // kunci Google baru dirotasi
  if (!jwk) throw new HttpError(401, "Token Google tidak dikenali.");
  const sah = crypto.verify(
    "RSA-SHA256",
    Buffer.from(`${h}.${p}`),
    crypto.createPublicKey({ key: jwk, format: "jwk" }),
    b64(sig),
  );
  if (!sah) throw new HttpError(401, "Token Google tidak sah.");

  const sekarang = Math.floor(Date.now() / 1000);
  if (isi.aud !== env.googleClientId)
    throw new HttpError(401, "Token Google bukan untuk toko ini.");
  if (
    isi.iss !== "accounts.google.com" &&
    isi.iss !== "https://accounts.google.com"
  )
    throw new HttpError(401, "Token Google tidak sah.");
  if (typeof isi.exp !== "number" || isi.exp < sekarang - 60)
    throw new HttpError(401, "Sesi Google kedaluwarsa. Coba lagi.");
  if (!isi.email || isi.email_verified !== true)
    throw new HttpError(401, "Email Google belum terverifikasi.");
  return {
    sub: String(isi.sub),
    email: String(isi.email).toLowerCase(),
    nama: String(isi.name || isi.given_name || "").slice(0, 60),
  };
}
