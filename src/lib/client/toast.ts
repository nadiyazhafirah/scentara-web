"use client";
// Pesan singkat di bawah layar. Panggil toast("...") dari mana saja; <Toaster /> yang menampilkannya.
type Pendengar = (pesan: string) => void;
const pendengar = new Set<Pendengar>();

export function toast(pesan: string) {
  pendengar.forEach((fn) => fn(pesan));
}

export function dengarkanToast(fn: Pendengar) {
  pendengar.add(fn);
  return () => {
    pendengar.delete(fn);
  };
}
