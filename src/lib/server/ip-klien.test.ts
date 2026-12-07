// Uji pembacaan IP pengunjung: IP palsu dari pengirim tidak boleh dipakai untuk pembatasan login.
import { describe, expect, it } from "vitest";
import { ipDariHeader } from "./ip-klien";

const h = (isi: Record<string, string>) => new Headers(isi);

describe("ipDariHeader", () => {
  it("di belakang Nginx: memakai IP yang ditambahkan proxy, bukan IP palsu dari pengirim", () => {
    // Pengirim menulis "1.2.3.4" sendiri; Nginx menambahkan IP aslinya di akhir
    expect(ipDariHeader(h({ "x-forwarded-for": "1.2.3.4, 36.70.10.20" }))).toBe("36.70.10.20");
  });
  it("mengganti IP palsu di setiap percobaan tidak mengubah IP yang tercatat", () => {
    const a = ipDariHeader(h({ "x-forwarded-for": "9.9.9.1, 36.70.10.20" }));
    const b = ipDariHeader(h({ "x-forwarded-for": "9.9.9.2, 36.70.10.20" }));
    expect(a).toBe(b);
  });
  it("Vercel: header berisi satu IP", () => {
    expect(ipDariHeader(h({ "x-forwarded-for": "36.70.10.20" }))).toBe("36.70.10.20");
  });
  it("tanpa X-Forwarded-For memakai X-Real-IP, lalu 'lokal'", () => {
    expect(ipDariHeader(h({ "x-real-ip": "36.70.10.20" }))).toBe("36.70.10.20");
    expect(ipDariHeader(h({}))).toBe("lokal");
  });
});
