// Uji berat paket dan ongkos kirim per kg.
import { describe, expect, it } from "vitest";
import { TARIF_BAWAAN, beratPaket, opsiOngkir } from "./pengiriman";

describe("beratPaket", () => {
  it("menjumlahkan berat botol × qty ditambah kemasan 0,2 kg", () => {
    expect(beratPaket([{ ukuran: 50, qty: 2 }])).toBe(0.9);
    expect(beratPaket([{ ukuran: 100, qty: 3 }])).toBe(1.7);
    expect(beratPaket([{ ukuran: 2, qty: 1 }])).toBe(0.25); // paket sampel
  });
  it("ukuran tidak dikenal dianggap 0,35 kg dan qty minimal 1", () => {
    expect(beratPaket([{ ukuran: 77, qty: 0 }])).toBe(0.55);
  });
});

describe("opsiOngkir", () => {
  it("wilayah tidak dikenal menghasilkan null", () => {
    expect(opsiOngkir([{ ukuran: 50, qty: 1 }], "luar-negeri")).toBeNull();
  });

  it("dibulatkan ke atas per kg dengan toleransi 0,3 kg, minimal 1 kg", () => {
    const satu = opsiOngkir([{ ukuran: 50, qty: 2 }], "sumbar")!; // 0,9 kg → 1 kg
    expect(satu.kgTagih).toBe(1);
    expect(satu.pilihan.find((k) => k.id === "reguler")?.ongkir).toBe(11000);

    const dua = opsiOngkir([{ ukuran: 100, qty: 3 }], "maluku-papua")!; // 1,7 kg → 2 kg
    expect(dua.kgTagih).toBe(2);
    expect(dua.pilihan.find((k) => k.id === "ekspres")?.ongkir).toBe(170000);
  });

  it("layanan bertarif 0 tidak ditawarkan ke wilayah itu", () => {
    const tarif = { ...TARIF_BAWAAN, kurir: TARIF_BAWAAN.kurir.map((k) => (k.id === "ekspres" ? { ...k, tarif: k.tarif.map(() => 0) } : k)) };
    const ids = opsiOngkir([{ ukuran: 50, qty: 1 }], "sumbar", tarif)!.pilihan.map((k) => k.id);
    expect(ids).toEqual(["hemat", "reguler"]);
  });
});
