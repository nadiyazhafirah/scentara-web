// GET /api/foto/:file — foto katalog. Di Supabase diarahkan ke URL publik Storage.
import { NextResponse } from "next/server";
import { ambilBerkas, urlPublikFoto } from "@/lib/server/berkas";
import { HttpError, rute } from "@/lib/server/http";

const FILE_FOTO = /^[a-z0-9-]+-[a-f0-9]{12}\.(jpg|png|webp)$/;

export const GET = rute<{ file: string }>(async (_req, { file }) => {
  if (!FILE_FOTO.test(file)) throw new HttpError(400, "Nama file tidak valid.");
  const url = urlPublikFoto(file);
  if (url) return NextResponse.redirect(url, 308);
  const f = await ambilBerkas("foto", file);
  if (!f) throw new HttpError(404, "Foto tidak ditemukan.");
  // Nama file selalu baru setiap upload, jadi aman disimpan lama di cache browser
  return new Response(new Uint8Array(f.data), {
    headers: { "Content-Type": f.mime, "Cache-Control": "public, max-age=31536000, immutable" },
  });
});
