// Pilihan tetap & fungsi bantu untuk halaman Racik.
import { warnaAroma } from "@/lib/shared/warna";
import type { Bahan, BahanDipilih, Formula, Gender, LapisanCairan, Lapisan } from "@/lib/shared/types";

export const WARNA_KACA = ["#f3e6c4", "#e8a15c", "#f2a7b8", "#b9a7d9", "#8fb8c9", "#9fc7a3", "#2b2420", "#e9eef2"];
export const WARNA_TUTUP = ["#b8925a", "#c0c0c0", "#2b2420", "#9c5b3b", "#f5f1ea", "#dfe7ec"];
export const NAMA_WARNA: Record<string, string> = {
  "#f3e6c4": "Krem", "#e8a15c": "Amber", "#f2a7b8": "Merah muda", "#b9a7d9": "Lavender", "#8fb8c9": "Biru laut", "#9fc7a3": "Hijau mint",
  "#2b2420": "Hitam", "#e9eef2": "Bening", "#b8925a": "Emas", "#c0c0c0": "Perak", "#9c5b3b": "Tembaga", "#f5f1ea": "Gading", "#dfe7ec": "Kaca bening",
};
export const GENDER: [Gender, string][] = [["unisex", "Unisex"], ["wanita", "Wanita"], ["pria", "Pria"]];
export const JUDUL_LAPISAN: Record<Lapisan, string> = { top: "Top · kesan pertama", heart: "Heart · inti aroma", base: "Base · jejak akhir" };
const URUT: Record<Lapisan, number> = { base: 0, heart: 1, top: 2 };

export interface BotolRacik {
  bentuk: string;
  ukuran: number;
  warna: string;
  tutup: string;
  namaParfum: string;
}

/** Lapisan cairan di botol: dari formula (setelah diracik) atau dari bahan pilihan. Base di bawah, top di atas. */
export function lapisanCairan(formula: Formula | null, dariFormula: boolean, pilihan: BahanDipilih[], daftar: Bahan[]): LapisanCairan[] {
  if (formula && dariFormula) {
    return ([["base", formula.base_notes], ["heart", formula.heart_notes], ["top", formula.top_notes]] as const).flatMap(([lap, list]) =>
      list.map((n) => ({ key: `${lap}:${n.bahan}`, nama: n.bahan, color: warnaAroma(n.bahan, lap), porsi: Number(n.persen) || 1 })),
    );
  }
  return pilihan
    .map((b) => ({ ...b, info: daftar.find((x) => x.id === b.id) }))
    .filter((b): b is BahanDipilih & { info: Bahan } => Boolean(b.info))
    .sort((a, b) => URUT[a.info.lapisan] - URUT[b.info.lapisan])
    .map((b) => ({ key: `${b.info.lapisan}:${b.info.nama}`, nama: b.info.nama, color: b.info.warna, porsi: b.persen }));
}
