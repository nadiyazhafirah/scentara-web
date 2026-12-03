// Format angka, tanggal, dan teks untuk tampilan.

export const rupiah = (n: number | null | undefined) => "Rp" + Number(n || 0).toLocaleString("id-ID");

export const tanggal = (iso: string) => new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

export const tanggalPendek = (iso: string) => new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

export const tanggalJam = (iso: string) =>
  new Date(iso).toLocaleString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

export const tanggalJamPendek = (iso: string) =>
  new Date(iso).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

/** Kelas warna label status pesanan. */
export const kelasStatus = (s: string) =>
  ({
    "Menunggu konfirmasi": "st-wait",
    Dikonfirmasi: "st-ok",
    "Sedang diracik": "st-proc",
    Dikirim: "st-ship",
    Selesai: "st-done",
    Dibatalkan: "st-cancel",
  } as Record<string, string>)[s] ?? "";

/** Nomor telepon ke format 08xxxx. */
export const normTel = (t: unknown) => String(t ?? "").replace(/\D/g, "").replace(/^62/, "0");

/** Inisial nama, mis. "Nadia Z." → "NZ". */
export const inisial = (nama: string) =>
  nama
    .split(" ")
    .map((x) => x[0] ?? "")
    .join("")
    .slice(0, 2);
