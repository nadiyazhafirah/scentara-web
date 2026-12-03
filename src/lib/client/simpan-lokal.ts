"use client";
// Data kecil yang disimpan di browser (localStorage): keranjang, favorit, penanda akun, nomor pesanan.
// Setiap kunci bisa "didengarkan" oleh komponen React lewat useNilaiLokal().
import { useSyncExternalStore } from "react";

const pendengar = new Map<string, Set<() => void>>();
const cacheMentah = new Map<string, string | null>();
const cacheNilai = new Map<string, unknown>();

function bacaMentah(kunci: string): string | null {
  try {
    return localStorage.getItem(kunci);
  } catch {
    return null;
  }
}

/** Baca nilai JSON. Hasil sama (referensi sama) selama isi tidak berubah, supaya React tidak render ulang terus. */
export function bacaLokal<T>(kunci: string, bawaan: T): T {
  if (typeof window === "undefined") return bawaan;
  const mentah = bacaMentah(kunci);
  if (cacheMentah.has(kunci) && cacheMentah.get(kunci) === mentah) return cacheNilai.get(kunci) as T;
  let nilai = bawaan;
  try {
    nilai = mentah ? (JSON.parse(mentah) as T) : bawaan;
  } catch {
    /* data rusak: pakai bawaan */
  }
  cacheMentah.set(kunci, mentah);
  cacheNilai.set(kunci, nilai);
  return nilai;
}

export function tulisLokal(kunci: string, nilai: unknown) {
  try {
    if (nilai === null || nilai === undefined) localStorage.removeItem(kunci);
    else localStorage.setItem(kunci, JSON.stringify(nilai));
  } catch {
    /* mode privat / penyimpanan penuh */
  }
  pendengar.get(kunci)?.forEach((fn) => fn());
}

function dengarkan(kunci: string, fn: () => void) {
  if (!pendengar.has(kunci)) pendengar.set(kunci, new Set());
  pendengar.get(kunci)!.add(fn);
  // Perubahan dari tab lain
  const dariTabLain = (e: StorageEvent) => e.key === kunci && fn();
  window.addEventListener("storage", dariTabLain);
  return () => {
    pendengar.get(kunci)?.delete(fn);
    window.removeEventListener("storage", dariTabLain);
  };
}

/** Hook: nilai terbaru dari localStorage. Saat render di server, nilainya `bawaan`. */
export function useNilaiLokal<T>(kunci: string, bawaan: T): T {
  return useSyncExternalStore(
    (fn) => dengarkan(kunci, fn),
    () => bacaLokal(kunci, bawaan),
    () => bawaan,
  );
}
