// Penyimpanan file: foto katalog (publik) dan bukti transfer (privat).
// Supabase Storage bila Supabase aktif; selain itu folder data/berkas/ di laptop.
import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { env, pakaiSupabase } from "./env";
import { HttpError } from "./http";
import { mimeDari } from "./gambar";
import { BUCKET, supabase } from "./supabase";

type Jenis = keyof typeof BUCKET;
const folderLokal = (jenis: Jenis) => path.join(process.cwd(), "data", "berkas", BUCKET[jenis]);

export async function simpanBerkas(jenis: Jenis, nama: string, data: Buffer, mime: string) {
  if (!pakaiSupabase) {
    await fs.mkdir(folderLokal(jenis), { recursive: true });
    await fs.writeFile(path.join(folderLokal(jenis), path.basename(nama)), data);
    return;
  }
  const { error } = await supabase().storage.from(BUCKET[jenis]).upload(nama, data, { contentType: mime, upsert: false });
  if (error) {
    console.error("Storage:", error.message);
    throw new HttpError(500, "Gagal menyimpan file. Pastikan bucket Supabase Storage sudah dibuat (supabase/schema.sql).");
  }
}

export async function ambilBerkas(jenis: Jenis, nama: string): Promise<{ data: Buffer; mime: string } | null> {
  const mime = mimeDari(nama.split(".").pop() ?? "jpg");
  if (!pakaiSupabase) {
    try {
      return { data: await fs.readFile(path.join(folderLokal(jenis), path.basename(nama))), mime };
    } catch {
      return null;
    }
  }
  const { data, error } = await supabase().storage.from(BUCKET[jenis]).download(nama);
  if (error || !data) return null;
  return { data: Buffer.from(await data.arrayBuffer()), mime };
}

export async function hapusBerkas(jenis: Jenis, nama: string) {
  if (!pakaiSupabase) {
    await fs.rm(path.join(folderLokal(jenis), path.basename(nama)), { force: true });
    return;
  }
  await supabase().storage.from(BUCKET[jenis]).remove([nama]);
}

/** Alamat publik foto katalog di Supabase Storage (null pada mode file lokal). */
export const urlPublikFoto = (nama: string) =>
  pakaiSupabase ? `${env.supabaseUrl}/storage/v1/object/public/${BUCKET.foto}/${encodeURIComponent(nama)}` : null;
