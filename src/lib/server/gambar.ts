// Validasi gambar yang diunggah (foto katalog & bukti transfer).
// Jenis file dicek dari isi file (magic bytes), bukan dari nama atau label MIME kiriman browser.
import "server-only";
import { HttpError } from "./http";

export const MAKS_GAMBAR = 2.5 * 1024 * 1024;
export const BATAS_BODY_GAMBAR = 3.6 * 1024 * 1024; // data URL base64 ±33% lebih besar

export type JenisGambar = "jpg" | "png" | "webp";

function jenisGambar(buf: Buffer): JenisGambar | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return "webp";
  return null;
}

export const mimeDari = (ext: string) => (ext === "jpg" ? "image/jpeg" : `image/${ext}`);

/** Ubah data URL dari browser menjadi Buffer yang sudah diperiksa. */
export function bacaDataUrl(v: unknown): { buf: Buffer; ext: JenisGambar; mime: string } {
  const m = /^data:image\/[a-z]+;base64,([A-Za-z0-9+/=]+)$/.exec(String(v ?? ""));
  if (!m) throw new HttpError(400, "File harus berupa gambar.");
  const buf = Buffer.from(m[1], "base64");
  const ext = jenisGambar(buf);
  if (!ext || buf.length > MAKS_GAMBAR) throw new HttpError(400, "Gunakan foto JPG, PNG, atau WebP berukuran maksimal 2,5 MB.");
  return { buf, ext, mime: mimeDari(ext) };
}
