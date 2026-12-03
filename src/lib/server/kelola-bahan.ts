// Ubah daftar bahan racik / jenis parfum milik admin.
// Bila tabel masih kosong, daftar bawaan disalin dulu supaya admin bisa langsung mengedit.
import "server-only";
import { BAHAN_BAWAAN, JENIS_BAWAAN } from "@/lib/shared/opsi";
import type { Bahan, Jenis } from "@/lib/shared/types";
import { gantiSemua, semua } from "./db";

async function ubahDaftar<T extends "ingredients" | "concentrations">(
  tabel: T, bawaan: (T extends "ingredients" ? Bahan : Jenis)[], fn: (list: (T extends "ingredients" ? Bahan : Jenis)[]) => void,
) {
  type Item = T extends "ingredients" ? Bahan : Jenis;
  const isi = (await semua(tabel)) as Item[];
  const list: Item[] = isi.length ? isi : bawaan.map((x) => ({ ...x }));
  fn(list); // boleh melempar HttpError → tidak ada yang disimpan
  await gantiSemua(tabel, list as never);
  return list;
}

export const simpanBahan = (fn: (list: Bahan[]) => void) => ubahDaftar("ingredients", BAHAN_BAWAAN, fn);
export const simpanJenis = (fn: (list: Jenis[]) => void) => ubahDaftar("concentrations", JENIS_BAWAAN, fn);
