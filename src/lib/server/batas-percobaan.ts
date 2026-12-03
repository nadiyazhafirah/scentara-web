// Batasi percobaan login / lacak yang gagal per alamat IP (disimpan di memori server).
import "server-only";

const BUKA_LAGI_MS = 10 * 60 * 1000;

export function pembatas(maksGagal: number) {
  const gagal = new Map<string, { n: number; sampai: number }>();
  return {
    /** true bila IP ini sedang diblokir sementara. */
    terblokir(ip: string) {
      const g = gagal.get(ip);
      return Boolean(g && g.n >= maksGagal && g.sampai > Date.now());
    },
    catatGagal(ip: string) {
      const g = gagal.get(ip);
      gagal.set(ip, { n: g && g.sampai > Date.now() ? g.n + 1 : 1, sampai: Date.now() + BUKA_LAGI_MS });
      if (gagal.size > 5000) gagal.clear(); // jaga memori
    },
    bersihkan(ip: string) {
      gagal.delete(ip);
    },
  };
}

export const batasLoginAdmin = pembatas(5);
export const batasLoginAkun = pembatas(8);
export const batasLacak = pembatas(20);
