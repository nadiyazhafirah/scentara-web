// Pesan WhatsApp otomatis ke admin setelah pelanggan membuat pesanan.
import { rupiah } from "./format";
import { ongkirMenyusul } from "./pengiriman";
import type { Pesanan } from "./types";

/** Nomor jadi format internasional tanpa tanda +, mis. 081234567890 -> 6281234567890 */
export function nomorWa(n: unknown) {
  let d = String(n ?? "").replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  return d;
}

export const tautanWa = (nomor: string, teks = "") => `https://wa.me/${nomorWa(nomor)}${teks ? `?text=${encodeURIComponent(teks)}` : ""}`;

interface OpsiTeks {
  urlLacak?: string;
  namaJenis?: (id?: string) => string;
  namaBentuk?: (id?: string) => string;
}

export function teksPesananWa(o: Pesanan, { urlLacak = "", namaJenis = (x) => x ?? "", namaBentuk = (x) => x ?? "" }: OpsiTeks = {}) {
  const p = o.pelanggan;
  const baris = [
    "Halo Scentara, saya mau pesan 🙏",
    "",
    `*No. Pesanan:* ${o.id}`,
    `*Nama:* ${p.nama}`,
    `*No. WA:* ${p.telepon}`,
    `*Alamat:* ${p.alamat}`,
  ];
  if (p.catatan) baris.push(`*Catatan:* ${p.catatan}`);
  baris.push("", "*Pesanan:*");
  o.items.forEach((it, i) => {
    const qty = it.qty || 1;
    const n = (arr: { bahan: string; persen: number }[] = []) => arr.map((x) => `${x.bahan} ${x.persen}%`).join(", ");
    if (it.paket === "sampel") {
      baris.push(`${i + 1}. ${it.nama} (paket sampel ${it.varian?.length ?? 3} × ${it.ukuran} ml) × ${qty} = ${rupiah(it.subtotal)}`, `   Jenis: ${namaJenis(it.konsentrasi)}`);
      (it.varian ?? []).forEach((v, k) => {
        const f = v.formula;
        baris.push(`   Sampel ${k + 1} (${v.label}): ${n([...f.top_notes, ...f.heart_notes, ...f.base_notes])}`);
      });
    } else if (it.tipe === "custom") {
      baris.push(`${i + 1}. ${it.nama} (racikan custom) ${it.ukuran} ml × ${qty} = ${rupiah(it.subtotal)}`);
      const b = it.botol ?? {};
      baris.push(`   Jenis: ${namaJenis(it.konsentrasi)} · Botol: ${namaBentuk(b.bentuk)}${b.namaParfum ? ` · Label: "${b.namaParfum}"` : ""}`);
      const f = it.formula;
      if (f) baris.push(`   Top: ${n(f.top_notes)}`, `   Heart: ${n(f.heart_notes)}`, `   Base: ${n(f.base_notes)}`);
      if (f?.penyesuaian?.length) baris.push(`   Disesuaikan: ${f.penyesuaian.join(" → ")}`);
    } else {
      baris.push(`${i + 1}. ${it.nama} ${it.ukuran} ml × ${qty} = ${rupiah(it.subtotal)}`);
    }
  });
  baris.push("", `Subtotal: ${rupiah(o.subtotal)}`);
  if (o.pembayaran?.potongan) baris.push(`Potongan sampel (${o.pembayaran.potongan.kode}): -${rupiah(o.pembayaran.potongan.nilai)}`);
  if (o.pengiriman && ongkirMenyusul(o.pengiriman)) baris.push(`Ekspedisi: ${o.pengiriman.kurir} (ongkir mohon dikonfirmasi)`);
  else if (o.pengiriman) baris.push(`Ongkir (${o.pengiriman.kurir}, ${o.pengiriman.wilayah}): ${rupiah(o.pengiriman.ongkir)}`);
  if (o.pembayaran?.biaya) baris.push(`Biaya COD: ${rupiah(o.pembayaran.biaya)}`);
  baris.push(`*Total: ${rupiah(o.total)}*${ongkirMenyusul(o.pengiriman) ? " (belum termasuk ongkir)" : ""}`);
  if (o.pembayaran) {
    baris.push(`Pembayaran: ${o.pembayaran.nama}`);
    const plus = ongkirMenyusul(o.pengiriman) ? " + ongkir" : "";
    if (o.pembayaran.dp && o.pembayaran.sisa <= 0) baris.push(`*Dibayar penuh sekarang: ${rupiah(o.pembayaran.dp)}${plus}*`);
    else if (o.pembayaran.dp)
      baris.push(
        `*Dibayar sekarang (DP): ${rupiah(o.pembayaran.dp)}${plus}*`,
        `Sisa ${rupiah(o.pembayaran.sisa)} ${o.pembayaran.metode === "cod" ? "dibayar tunai ke kurir" : "dilunasi sebelum dikirim"}`,
      );
  }
  if (urlLacak) baris.push("", `Lacak pesanan: ${urlLacak}`);
  return baris.join("\n");
}

/** Pesan konfirmasi ke WhatsApp pembeli setelah admin menerima pembayarannya. */
export function teksKonfirmasiBayar(o: Pesanan, { urlInvoice = "", urlPesanan = "", lamaRacik = "" } = {}) {
  const pb = o.pembayaran;
  if (!pb) return "";
  const custom = o.items.some((i) => i.tipe === "custom");
  const nama = o.pelanggan.nama.split(/\s+/)[0];
  const baris = [`Halo Kak ${nama} 👋`, ""];
  if (pb.status === "DP diterima") {
    baris.push(
      `DP sebesar *${rupiah(pb.dp)}* untuk pesanan *${o.id}* sudah kami terima. Terima kasih!`,
      "",
      custom ? `Parfummu mulai kami racik${lamaRacik ? `, perkiraan selesai ${lamaRacik}` : ""}.` : "Pesananmu sedang kami siapkan.",
      `Sisa pembayaran *${rupiah(pb.sisa)}* dilunasi setelah parfum siap, sebelum dikirim. Kami kabari lagi nanti.`,
    );
  } else {
    const pelunasan = pb.sisa > 0 && Boolean(pb.dpDiterima) && pb.dpDiterima !== pb.lunasPada;
    baris.push(
      pelunasan
        ? `Pelunasan sebesar *${rupiah(pb.sisa)}* untuk pesanan *${o.id}* sudah kami terima. Pesananmu sekarang *lunas*. Terima kasih!`
        : `Pembayaran sebesar *${rupiah(o.total)}* untuk pesanan *${o.id}* sudah kami terima (lunas). Terima kasih!`,
      "",
      pelunasan || !custom ? "Pesananmu segera kami kemas dan kirim. Nomor resi kami kabarkan setelah paket dikirim."
        : `Parfummu mulai kami racik${lamaRacik ? `, perkiraan selesai ${lamaRacik}` : ""}, lalu langsung kami kirim.`,
    );
  }
  if (urlInvoice) baris.push("", `Invoice: ${urlInvoice}`);
  if (urlPesanan) baris.push(`Status pesanan: ${urlPesanan}`);
  baris.push("", "Salam hangat,", "Scentara");
  return baris.join("\n");
}
