"use client";
// Nomor pesanan yang pernah dibuat di perangkat ini, supaya mudah dilacak lagi tanpa mengetik.
import { bacaLokal, tulisLokal } from "./simpan-lokal";

const KUNCI = "aromakita-pesanan";
export interface PesananSaya {
  id: string;
  telepon: string;
  waktu: string;
}

export const ambilPesananSaya = () => bacaLokal<PesananSaya[]>(KUNCI, []);

export function simpanPesananSaya(id: string, telepon: string) {
  const list = [{ id, telepon, waktu: new Date().toISOString() }, ...ambilPesananSaya().filter((x) => x.id !== id)].slice(0, 10);
  tulisLokal(KUNCI, list);
}
