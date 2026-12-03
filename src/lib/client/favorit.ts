"use client";
// Parfum favorit: disimpan di browser, dan ikut disimpan ke akun bila sudah masuk.
import { setAkun, sudahMasuk } from "./akun";
import { bacaLokal, tulisLokal, useNilaiLokal } from "./simpan-lokal";
import { toast } from "./toast";

const KUNCI = "aromakita-fav";
const KOSONG: string[] = [];

export const ambilFavorit = () => bacaLokal<string[]>(KUNCI, KOSONG);
export const useFavorit = () => useNilaiLokal<string[]>(KUNCI, KOSONG);

function simpanKeAkun(list: string[]) {
  fetch("/api/akun", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ favorit: list }) })
    .then((r) => {
      if (r.status === 401) setAkun(null);
    })
    .catch(() => {});
}

export function ubahFavorit(id: string) {
  const fav = ambilFavorit();
  const baru = fav.includes(id) ? fav.filter((x) => x !== id) : [...fav, id];
  tulisLokal(KUNCI, baru);
  toast(baru.includes(id) ? "Disimpan ke favorit" : "Dihapus dari favorit");
  if (sudahMasuk()) simpanKeAkun(baru);
  return baru.includes(id);
}

/** Gabungkan favorit di perangkat ini dengan favorit di akun (dipanggil setelah masuk). */
export function gabungFavorit(dariAkun: string[] = []) {
  const gabung = [...new Set([...ambilFavorit(), ...dariAkun])];
  tulisLokal(KUNCI, gabung);
  if (gabung.length !== dariAkun.length) simpanKeAkun(gabung);
  return gabung;
}
