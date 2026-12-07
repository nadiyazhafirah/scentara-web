// Uji penyesuaian formula ("lebih manis", dst.) dan varian paket sampel.
import { describe, expect, it } from "vitest";
import { ARAH, sesuaikanFormula, varianSampel } from "./racik-pintar";
import type { Formula } from "./types";

const formula = {
  nama_saran: "Uji",
  top_notes: [{ bahan: "Bergamot", persen: 20, alasan: "" }],
  heart_notes: [{ bahan: "Mawar", persen: 50, alasan: "" }],
  base_notes: [{ bahan: "Musk Putih", persen: 30, alasan: "" }],
} as unknown as Formula;

const semua = (f: Formula) => [...f.top_notes, ...f.heart_notes, ...f.base_notes];
const total = (f: Formula) => Math.round(semua(f).reduce((t, n) => t + n.persen, 0) * 10) / 10;

describe("sesuaikanFormula", () => {
  it.each(ARAH.map((a) => a.id))("arah %s: total tetap 100 persen, tidak ada bahan di atas 45 persen", (id) => {
    const f = sesuaikanFormula(formula, id);
    expect(total(f)).toBe(100);
    for (const n of semua(f)) expect(n.persen).toBeLessThanOrEqual(45);
  });

  it("formula dengan bahan dominan tetap dibatasi 45 persen", () => {
    const dominan = { ...formula, heart_notes: [{ bahan: "Mawar", persen: 90, alasan: "" }], top_notes: [{ bahan: "Bergamot", persen: 5, alasan: "" }], base_notes: [{ bahan: "Musk Putih", persen: 5, alasan: "" }] } as Formula;
    const f = sesuaikanFormula(dominan, "bunga");
    expect(total(f)).toBe(100);
    expect(Math.max(...semua(f).map((n) => n.persen))).toBe(45);
  });

  it("dua bahan saja: batas tidak dipakai karena 2 × 45 < 100", () => {
    const dua = { ...formula, top_notes: [], heart_notes: [{ bahan: "Mawar", persen: 70, alasan: "" }], base_notes: [{ bahan: "Oud", persen: 30, alasan: "" }] } as unknown as Formula;
    expect(total(sesuaikanFormula(dua, "awet"))).toBe(100);
  });

  it("lebih manis menambahkan Vanila bila karakter manis masih tipis", () => {
    const f = sesuaikanFormula(formula, "manis");
    expect(f.base_notes.some((n) => n.bahan === "Vanila")).toBe(true);
    expect(f.penyesuaian).toEqual(["Lebih manis"]);
  });

  it("lebih tahan lama memperbesar porsi base", () => {
    const base = (f: Formula) => f.base_notes.reduce((t, n) => t + n.persen, 0);
    expect(base(sesuaikanFormula(formula, "awet"))).toBeGreaterThan(base(formula));
  });

  it("riwayat penyesuaian bertambah dan formula asal tidak berubah", () => {
    const f = sesuaikanFormula(sesuaikanFormula(formula, "manis"), "segar");
    expect(f.penyesuaian).toEqual(["Lebih manis", "Lebih segar"]);
    expect(formula.penyesuaian).toBeUndefined();
    expect(total(formula)).toBe(100);
  });

  it("arah tidak dikenal mengembalikan formula yang sama", () => {
    expect(sesuaikanFormula(formula, "lebih-asin")).toBe(formula);
  });
});

describe("varianSampel", () => {
  it("berisi versi utama + dua arah pilihan", () => {
    const v = varianSampel(formula, ["manis", "awet"]);
    expect(v.map((x) => x.label)).toEqual(["Versi utama", "Lebih manis", "Lebih tahan lama"]);
    expect(v[0].formula).toBe(formula);
    for (const x of v) expect(total(x.formula)).toBe(100);
  });
});
