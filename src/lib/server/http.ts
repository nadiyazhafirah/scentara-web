// Alat bantu untuk API route: error dengan kode HTTP, baca body JSON, dan penangkap error.
import "server-only";
import { NextResponse, type NextRequest } from "next/server";

/** Error yang pesannya aman ditampilkan ke pengguna. */
export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });

export type Body = Record<string, unknown>;

/** Baca body JSON dengan batas ukuran (bawaan 100 KB, foto 3 MB). */
export async function bacaJson(req: Request, batasByte = 100_000): Promise<Body> {
  const teks = await req.text();
  if (teks.length > batasByte) throw new HttpError(413, "Data yang dikirim terlalu besar.");
  if (!teks) return {};
  try {
    const isi = JSON.parse(teks);
    return isi && typeof isi === "object" && !Array.isArray(isi) ? isi : {};
  } catch {
    throw new HttpError(400, "Format data tidak valid.");
  }
}

type Konteks<P> = { params: Promise<P> };

/**
 * Bungkus handler API: HttpError dikirim sebagai { error } dengan kodenya,
 * error lain dicatat di log server dan pengguna hanya melihat pesan umum.
 */
export function rute<P = Record<string, string>>(fn: (req: NextRequest, params: P) => Promise<Response>) {
  return async (req: NextRequest, ctx: Konteks<P>) => {
    try {
      return await fn(req, (await ctx?.params) as P);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      console.error("API error:", e);
      return json({ error: "Terjadi kesalahan di server. Coba lagi." }, 500);
    }
  };
}

/** Alamat IP pengirim (untuk membatasi percobaan login). */
export const ipDari = (req: Request) =>
  req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "lokal";

// ---------- Pembersih input ----------
export const teks = (v: unknown, max = 200) => String(v ?? "").trim().slice(0, max);

export const slug = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

/** Daftar id produk yang valid (untuk favorit). */
export const daftarId = (v: unknown) =>
  (Array.isArray(v) ? v : [])
    .map((x) => String(x).slice(0, 80))
    .filter((x) => /^[a-z0-9-]+$/.test(x))
    .slice(0, 200);

/** Alamat situs (mis. https://scentara.vercel.app) untuk tautan di pesan WhatsApp. */
export function asalDari(req: Request) {
  const h = req.headers;
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return new URL(req.url).origin;
  return `${h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")}://${host}`;
}

/** Id acak huruf besar, mis. USR-3F9A0C12D4. */
export const idAcak = (awalan: string, byte: number) =>
  `${awalan}-${Array.from(crypto.getRandomValues(new Uint8Array(byte)), (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
