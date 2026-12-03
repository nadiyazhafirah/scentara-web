"use client";
// Penanda "sudah masuk" di browser (untuk tampilan saja).
// Sesi sebenarnya ada di cookie httpOnly yang diperiksa server.
import type { ProfilPublik } from "@/lib/shared/types";
import { bacaLokal, tulisLokal, useNilaiLokal } from "./simpan-lokal";

const KUNCI = "aromakita-akun";
export type InfoAkun = Pick<ProfilPublik, "nama" | "telepon" | "alamat">;

export const infoAkun = () => bacaLokal<InfoAkun | null>(KUNCI, null);
export const useInfoAkun = () => useNilaiLokal<InfoAkun | null>(KUNCI, null);
export const sudahMasuk = () => Boolean(infoAkun());

export function setAkun(u: InfoAkun | null) {
  tulisLokal(KUNCI, u ? { nama: u.nama, telepon: u.telepon, alamat: u.alamat } : null);
}
