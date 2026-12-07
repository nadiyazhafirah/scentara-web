// Uji format rupiah, normalisasi nomor WhatsApp, deskripsi bahan, dan campuran warna.
import { describe, expect, it } from "vitest";
import { campurWarna } from "./campur-warna";
import { normTel, rupiah } from "./format";
import { deskripsiBahan } from "./kamus-bahan";

describe("rupiah", () => {
  it("memakai pemisah ribuan titik", () => {
    expect(rupiah(202500)).toBe("Rp202.500");
    expect(rupiah(null)).toBe("Rp0");
  });
});

describe("normTel", () => {
  it("menyamakan format +62 dan 08 supaya pelacakan pesanan cocok", () => {
    expect(normTel("+62 812-3456-7890")).toBe("081234567890");
    expect(normTel("0812 3456 7890")).toBe("081234567890");
    expect(normTel(undefined)).toBe("");
  });
});

describe("deskripsiBahan", () => {
  it("cocok persis dan cocok sebagian (Mawar Bulgaria → mawar)", () => {
    expect(deskripsiBahan("Mawar")).toContain("Mawar");
    expect(deskripsiBahan("Mawar Bulgaria")).toBe(deskripsiBahan("mawar"));
    expect(deskripsiBahan("Bahan Tak Dikenal Sama Sekali")).toBeNull();
  });
});

describe("campurWarna", () => {
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  it("menghasilkan kode warna hex yang valid", () => {
    expect(campurWarna(["#e0506f", "#a184d9", "#f0d48f"])).toMatch(/^#[0-9a-f]{6}$/);
  });
  it("campuran warna berbeda tetap cerah, tidak menjadi abu-abu", () => {
    const [r, g, b] = rgb(campurWarna(["#ff0000", "#0000ff"]));
    expect(Math.max(r, g, b) - Math.min(r, g, b)).toBeGreaterThan(60);
  });
});
