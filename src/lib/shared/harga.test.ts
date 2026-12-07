// Uji perhitungan harga racikan custom (aturan yang sama dipakai browser dan server).
import { describe, expect, it } from "vitest";
import { JENIS_BAWAAN, hitungHarga } from "./opsi";
import type { HargaRacik } from "./types";

const nilai = (h: ReturnType<typeof hitungHarga>, awalan: string) => h.rincian.find((r) => r.label.startsWith(awalan))?.harga;

describe("hitungHarga", () => {
  it("EDP 50 ml, botol Oval Kristal, dengan label = Rp202.500 (contoh di laporan)", () => {
    const h = hitungHarga({ konsentrasi: "edp", ukuran: 50, bentuk: "oval-kristal", namaParfum: "Senja" }, JENIS_BAWAAN);
    expect(nilai(h, "Bibit parfum")).toBe(72000); // 9 ml × Rp8.000
    expect(nilai(h, "Alkohol")).toBe(20500); // 41 ml × Rp500
    expect(nilai(h, "Jasa racik")).toBe(70000);
    expect(nilai(h, "Botol")).toBe(25000);
    expect(nilai(h, "Label")).toBe(15000);
    expect(h.total).toBe(202500);
  });

  it("tanpa nama parfum tidak dikenai biaya label", () => {
    const h = hitungHarga({ konsentrasi: "edp", ukuran: 50, bentuk: "kotak-lebar", namaParfum: "   " }, JENIS_BAWAAN);
    expect(nilai(h, "Label")).toBe(0);
    expect(h.total).toBe(162500);
  });

  it("total selalu sama dengan jumlah rincian", () => {
    for (const j of JENIS_BAWAAN)
      for (const ukuran of [10, 30, 50, 100]) {
        const h = hitungHarga({ konsentrasi: j.id, ukuran, bentuk: "bulat-pipih", namaParfum: "A" }, JENIS_BAWAAN);
        expect(h.total).toBe(h.rincian.reduce((t, r) => t + r.harga, 0));
      }
  });

  it("jenis lebih pekat dan ukuran lebih besar membuat harga naik", () => {
    const total = (konsentrasi: string, ukuran: number) => hitungHarga({ konsentrasi, ukuran }, JENIS_BAWAAN).total;
    expect(total("extrait", 50)).toBeGreaterThan(total("edp", 50));
    expect(total("edp", 100)).toBeGreaterThan(total("edp", 50));
  });

  it("pilihan tidak dikenal kembali ke bawaan (EDP, 50 ml, Kotak Lebar)", () => {
    const aneh = hitungHarga({ konsentrasi: "xyz", ukuran: 77, bentuk: "segitiga" }, JENIS_BAWAAN);
    const bawaan = hitungHarga({ konsentrasi: "edp", ukuran: 50, bentuk: "kotak-lebar" }, JENIS_BAWAAN);
    expect(aneh.total).toBe(bawaan.total);
  });

  it("harga minimal (tanpa label) ditutup lewat jasa racik", () => {
    const murah: HargaRacik = { bibitPerMl: 1000, alkoholPerMl: 100, jasaRacik: 10000, labelNama: 15000, hargaMinimal: 80000 };
    expect(hitungHarga({ konsentrasi: "edc", ukuran: 10 }, JENIS_BAWAAN, murah).total).toBe(80000);
    // biaya label tetap ditambahkan di atas harga minimal
    expect(hitungHarga({ konsentrasi: "edc", ukuran: 10, namaParfum: "A" }, JENIS_BAWAAN, murah).total).toBe(95000);
  });
});
