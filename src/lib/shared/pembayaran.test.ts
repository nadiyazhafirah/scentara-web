// Uji pembagian DP/lunas dan alur status pembayaran (unggah bukti → verifikasi admin).
import { describe, expect, it } from "vitest";
import { STATUS_BAYAR, aksiAdmin, bagiSubtotal, buatPembayaran, hitungTagihan, lewatBatasBayar, tahapUnggah, terimaBukti } from "./pembayaran";

const TRANSFER = { id: "transfer", nama: "Transfer bank", ket: "" };

describe("hitungTagihan", () => {
  it("parfum katalog saja dibayar penuh", () => {
    expect(hitungTagihan(200000, 0, 20000)).toEqual({ dp: 220000, sisa: 0 });
  });
  it("racikan custom: DP 50% dibulatkan ke atas ke ratusan rupiah", () => {
    // (162.500 + ongkir 11.000) × 50% = 86.750 → 86.800
    expect(hitungTagihan(0, 162500, 11000)).toEqual({ dp: 86800, sisa: 86700 });
  });
  it("pesanan campuran: katalog penuh, custom + ongkir DP 50%", () => {
    expect(hitungTagihan(100000, 162500, 11000)).toEqual({ dp: 186800, sisa: 86700 });
  });
  it("potongan kode sampel mengurangi tagihan", () => {
    expect(hitungTagihan(0, 202500, 11000 - 35000)).toEqual({ dp: 89300, sisa: 89200 });
  });
  it("DP + sisa selalu sama dengan total", () => {
    for (const [k, c, l] of [[0, 80250, 8000], [45000, 99999, 52000], [0, 1, 0]]) {
      const t = hitungTagihan(k, c, l);
      expect(t.dp + t.sisa).toBe(k + c + l);
    }
  });
});

describe("bagiSubtotal", () => {
  it("memisahkan subtotal katalog dan custom", () => {
    expect(bagiSubtotal([
      { tipe: "katalog", harga: 150000, qty: 2 },
      { tipe: "custom", harga: 162500, qty: 1 },
      { tipe: "custom", harga: 35000, qty: 1, subtotal: 35000 },
    ])).toEqual({ katalog: 300000, custom: 197500 });
  });
});

describe("alur status pembayaran", () => {
  it("DP → verifikasi → DP diterima → pelunasan ditolak → diunggah ulang → lunas", () => {
    const pb = buatPembayaran(TRANSFER, { dp: 86800, sisa: 86700 });
    expect(pb.status).toBe(STATUS_BAYAR.MENUNGGU_DP);
    expect(tahapUnggah(pb)).toBe("dp");

    expect(terimaBukti(pb, "dp.jpg", "t1")).toBeNull();
    expect(pb.status).toBe(STATUS_BAYAR.CEK_DP);
    expect(aksiAdmin(pb, "terima", "", "t2")).toEqual({ konfirmasi: true });
    expect(pb.status).toBe(STATUS_BAYAR.DP_DITERIMA);

    expect(tahapUnggah(pb)).toBe("pelunasan");
    terimaBukti(pb, "lunas.jpg", "t3");
    expect(pb.status).toBe(STATUS_BAYAR.CEK_PELUNASAN);
    aksiAdmin(pb, "tolak", "Nominal kurang", "t4");
    expect(pb.status).toBe(STATUS_BAYAR.DP_DITERIMA);
    expect(pb.alasanTolak).toBe("Nominal kurang");

    terimaBukti(pb, "lunas2.jpg", "t5");
    aksiAdmin(pb, "terima", "", "t6");
    expect(pb.status).toBe(STATUS_BAYAR.LUNAS);
    expect(terimaBukti(pb, "x.jpg", "t7")).toBe("Pembayaran pesanan ini sudah lunas.");
  });

  it("pesanan bayar penuh langsung lunas saat buktinya diterima", () => {
    const pb = buatPembayaran(TRANSFER, { dp: 220000, sisa: 0 });
    terimaBukti(pb, "bukti.jpg", "t1");
    aksiAdmin(pb, "terima", "", "t2");
    expect(pb.status).toBe(STATUS_BAYAR.LUNAS);
  });

  it("admin tidak bisa menerima bukti yang belum diunggah", () => {
    const pb = buatPembayaran(TRANSFER, { dp: 1000, sisa: 1000 });
    expect(aksiAdmin(pb, "terima", "", "t").error).toBeTruthy();
    expect(aksiAdmin(pb, "hapus", "", "t").error).toBe("Aksi tidak dikenal.");
  });
});

describe("lewatBatasBayar", () => {
  const dibuat = "2026-12-01T10:00:00Z";
  const o = { status: "Menunggu konfirmasi", dibuat, pembayaran: { status: STATUS_BAYAR.MENUNGGU_DP } };
  const jam = (n: number) => new Date(dibuat).getTime() + n * 3600_000;
  it("batal otomatis hanya bila lewat 24 jam dan belum ada bukti", () => {
    expect(lewatBatasBayar(o, jam(23))).toBe(false);
    expect(lewatBatasBayar(o, jam(25))).toBe(true);
    expect(lewatBatasBayar({ ...o, pembayaran: { status: STATUS_BAYAR.CEK_DP } }, jam(25))).toBe(false);
  });
});
