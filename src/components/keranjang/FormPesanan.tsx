"use client";
// Data pengiriman, wilayah + layanan (ongkir dihitung dari tarif toko), ekspedisi, pembayaran, ringkasan biaya, lalu kirim pesanan.
import Link from "next/link";
import { useEffect, useState } from "react";
import { useInfoAkun } from "@/lib/client/akun";
import { rupiah } from "@/lib/shared/format";
import { bagiSubtotal, hitungTagihan } from "@/lib/shared/pembayaran";
import { opsiOngkir } from "@/lib/shared/pengiriman";
import { HARGA_SAMPEL } from "@/lib/shared/racik-pintar";
import type { ItemKeranjang, Opsi, Pelanggan } from "@/lib/shared/types";
import { PilihanKartu } from "./PilihanKartu";

export interface DataPesanan {
  pelanggan: Pelanggan;
  ekspedisi: string;
  wilayah: string;
  layanan: string;
  metodeBayar: string;
  kodeSampel?: string;
}

/** Judul bagian bernomor (dipakai di checkout "Beli sekarang"). */
function JudulBagian({ no, children }: { no: number; children: React.ReactNode }) {
  return (
    <h3 className="mt-0 mb-3 flex items-center gap-2.5 text-base">
      <span className="grid size-7 place-items-center rounded-full bg-tinta text-xs font-semibold text-white">{no}</span>{children}
    </h3>
  );
}

export function FormPesanan({ items, opsi, mengirim, onKirim, bernomor = false }: { items: ItemKeranjang[]; opsi: Opsi; mengirim: boolean; onKirim: (d: DataPesanan) => void; bernomor?: boolean }) {
  const akun = useInfoAkun();
  const [p, setP] = useState<Pelanggan>({ nama: "", telepon: "", alamat: "", catatan: "" });
  const [ekspedisi, setEkspedisi] = useState("");
  const [wilayah, setWilayah] = useState("");
  const [layananPilih, setLayanan] = useState("reguler");
  const [metode, setMetode] = useState("transfer");
  const [kodeSampel, setKodeSampel] = useState("");

  // Isi otomatis dari akun (bila sudah masuk)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- isian tetap bisa diubah pembeli, jadi tidak bisa diturunkan langsung dari data akun
    if (akun) setP((x) => ({ ...x, nama: x.nama || akun.nama, telepon: x.telepon || akun.telepon, alamat: x.alamat || akun.alamat || "" }));
  }, [akun]);

  const bagian = bagiSubtotal(items);
  const adaCustom = bagian.custom > 0;
  // Kode sampel hanya berlaku untuk botol racikan penuh (bukan paket sampel lagi)
  const bisaKodeSampel = items.some((i) => i.tipe === "custom" && i.paket !== "sampel");
  // COD (bila diaktifkan lagi) hanya untuk pesanan dengan racikan custom
  const codMati = (id: string) => id === "cod" && !adaCustom;
  const metodeAktif = codMati(metode) ? "transfer" : metode;
  const biaya = opsi.metodeBayar.find((m) => m.id === metodeAktif)?.biaya ?? 0;
  const subtotal = items.reduce((s, i) => s + i.harga * i.qty, 0);
  // Ongkir dari tarif toko (server menghitung ulang saat pesanan dibuat)
  const ongkir = opsiOngkir(items, wilayah, opsi.tarif);
  const layanan = ongkir?.pilihan.find((k) => k.id === layananPilih) ?? ongkir?.pilihan[0];
  const nilaiOngkir = layanan?.ongkir ?? 0;
  const total = subtotal + nilaiOngkir + biaya;
  const { dp, sisa } = hitungTagihan(bagian.katalog, bagian.custom, total - subtotal);
  const labelBayar = sisa <= 0 ? "Dibayar sekarang (lunas)" : bagian.katalog > 0 ? "Dibayar sekarang" : `DP ${opsi.persenDp}% dibayar sekarang`;
  const isi = (kunci: keyof Pelanggan) => ({ value: p[kunci] ?? "", onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setP({ ...p, [kunci]: e.target.value }) });
  const baris = "border-b border-dashed border-garis";
  const pemisah = bernomor ? "mt-6 border-t border-garis pt-5" : "";

  return (
    <form onSubmit={(e) => { e.preventDefault(); onKirim({ pelanggan: p, ekspedisi, wilayah, layanan: layanan?.id ?? "", metodeBayar: metodeAktif, kodeSampel: bisaKodeSampel ? kodeSampel.trim() : "" }); }}>
      {bernomor && <JudulBagian no={1}>Data penerima</JudulBagian>}
      <p className="hint mt-0">
        {akun ? <>Masuk sebagai <b>{akun.nama}</b>. Pesanan ini akan tersimpan di <Link href="/akun">akunmu</Link>.</>
          : <>Punya akun? <Link href="/akun?lanjut=/keranjang">Masuk</Link> agar data terisi otomatis dan pesanan tersimpan.</>}
      </p>
      <div className="mb-[18px]"><label htmlFor="nama">Nama</label><input id="nama" required maxLength={60} autoComplete="name" {...isi("nama")} /></div>
      <div className="mb-[18px]"><label htmlFor="telepon">Nomor WhatsApp</label><input id="telepon" required inputMode="tel" autoComplete="tel" maxLength={20} {...isi("telepon")} /></div>
      <div className="mb-[18px]"><label htmlFor="alamat">Alamat lengkap</label><textarea id="alamat" required maxLength={300} className="min-h-[90px]!" {...isi("alamat")} /></div>
      <div className="mb-[18px]"><label htmlFor="catatan">Catatan <span className="hint">(opsional)</span></label><input id="catatan" maxLength={300} {...isi("catatan")} /></div>
      <fieldset className={`mb-4 min-w-0 border-0 p-0 ${pemisah}`}>
        {bernomor ? <JudulBagian no={2}>Pengiriman</JudulBagian> : <legend className="mb-2 p-0 text-[0.92rem] font-medium">Pengiriman</legend>}
        <div className="grid gap-x-3 sm:grid-cols-2">
          <div className="mb-3">
            <label htmlFor="wilayah">Wilayah tujuan</label>
            <select id="wilayah" required value={wilayah} onChange={(e) => setWilayah(e.target.value)}>
              <option value="" disabled>Pilih wilayah</option>
              {opsi.wilayah.map((w) => <option key={w.id} value={w.id}>{w.nama}</option>)}
            </select>
          </div>
          <div className="mb-3">
            <label htmlFor="ekspedisi">Ekspedisi</label>
            <select id="ekspedisi" required value={ekspedisi} onChange={(e) => setEkspedisi(e.target.value)}>
              <option value="" disabled>Pilih ekspedisi</option>
              {opsi.ekspedisi.map((x) => <option key={x.id} value={x.id}>{x.nama}</option>)}
            </select>
          </div>
        </div>
        {ongkir ? (
          <>
            <span className="mb-2 block text-[0.92rem] font-medium">Layanan</span>
            {ongkir.pilihan.map((k) => (
              <PilihanKartu key={k.id} nama="layanan" nilai={k.id} on={k.id === layanan?.id} onPilih={() => setLayanan(k.id)}
                judul={k.nama} ket={`Estimasi ${k.estimasi}`} kanan={rupiah(k.ongkir)} />
            ))}
            <span className="hint">Dikirim dari {opsi.asalKirim}. Berat paket ±{String(ongkir.berat).replace(".", ",")} kg, ditagih {ongkir.kgTagih} kg.</span>
          </>
        ) : (
          <p className="hint m-0 rounded-xl bg-panel px-3 py-2.5">Pilih wilayah tujuan untuk melihat ongkir dan estimasi pengiriman.</p>
        )}
      </fieldset>

      <fieldset className={`mb-4 min-w-0 border-0 p-0 ${pemisah}`}>
        {bernomor ? <JudulBagian no={3}>Pembayaran</JudulBagian> : <legend className="mb-2 p-0 text-[0.92rem] font-medium">Metode pembayaran</legend>}
        {opsi.metodeBayar.map((m) => {
          const mati = codMati(m.id);
          const ketMati = !adaCustom ? "Parfum koleksi dibayar penuh lewat transfer." : "Tidak tersedia untuk wilayah ini.";
          const ket = m.id !== "transfer" ? m.ket : !adaCustom ? "Bayar penuh sekarang, pesanan langsung diproses."
            : bagian.katalog > 0 ? "Koleksi dibayar penuh, racikan custom DP 50% lalu dilunasi sebelum dikirim." : m.ket;
          return (
            <PilihanKartu key={m.id} nama="metode" nilai={m.id} on={m.id === metodeAktif} mati={mati} onPilih={() => setMetode(m.id)}
              judul={m.nama} ket={mati ? ketMati : ket} kanan={m.biaya ? `+${rupiah(m.biaya)}` : undefined} />
          );
        })}
      </fieldset>

      {bisaKodeSampel && (
        <div className="mb-4">
          <label htmlFor="kodeSampel">Kode paket sampel <span className="hint">(opsional)</span></label>
          <input id="kodeSampel" maxLength={40} autoComplete="off" placeholder="Nomor pesanan sampel, mis. ORD-…"
            value={kodeSampel} onChange={(e) => setKodeSampel(e.target.value)} />
          <span className="hint">Sudah membayar paket sampel? Masukkan nomor pesanannya untuk potongan hingga {rupiah(HARGA_SAMPEL)}. Potongan dihitung saat pesanan dibuat.</span>
        </div>
      )}

      {bernomor && <h3 className={`mb-2 text-base ${pemisah}`}>Ringkasan pembayaran</h3>}
      <table className="w-full border-collapse text-sm tabular-nums">
        <tbody>
          <tr className={baris}><td className="py-2">Subtotal ({items.reduce((s, i) => s + i.qty, 0)} botol)</td><td className="text-right">{rupiah(subtotal)}</td></tr>
          <tr className={baris}><td className="py-2">Ongkir {layanan ? `${opsi.ekspedisi.find((x) => x.id === ekspedisi)?.nama ?? ""} ${layanan.nama}`.trim() : ""}</td><td className={`text-right ${layanan ? "" : "text-redup"}`}>{layanan ? rupiah(nilaiOngkir) : "pilih wilayah"}</td></tr>
          {biaya > 0 && <tr className={baris}><td className="py-2">Biaya COD</td><td className="text-right">{rupiah(biaya)}</td></tr>}
          <tr className="text-base font-semibold"><td className="py-2">Total{!layanan && <small className="block text-xs font-normal text-redup">belum termasuk ongkir</small>}</td><td className="text-right">{rupiah(total)}</td></tr>
          {items.length > 0 && (
            <>
              <tr className="bg-panel"><td className="py-2 pl-2">{labelBayar}</td><td className="pr-2 text-right font-semibold">{rupiah(dp)}{!layanan && <small className="font-normal text-redup"> + ongkir</small>}</td></tr>
              {sisa > 0 && <tr><td className="py-2">Sisa {metodeAktif === "cod" ? "(tunai ke kurir)" : "(sebelum dikirim)"}</td><td className="text-right">{rupiah(sisa)}</td></tr>}
            </>
          )}
        </tbody>
      </table>
      {adaCustom && bagian.katalog > 0 && (
        <p className="hint mt-2 mb-0">Parfum koleksi dibayar penuh, racikan custom cukup DP {opsi.persenDp}% .</p>
      )}
      <button className="btn mt-3 w-full" disabled={mengirim || !items.length}>{mengirim ? <><span className="spinner" /> Membuat pesanan…</> : "Buat pesanan"}</button>
      <p className="hint mt-2 mb-0 text-center">
        Dengan memesan, kamu menyetujui <Link href="/ketentuan-pemesanan" target="_blank">Ketentuan Pemesanan</Link>,{" "}
        <Link href="/syarat-ketentuan" target="_blank">Syarat & Ketentuan</Link>, dan{" "}
        <Link href="/kebijakan-privasi" target="_blank">Kebijakan Privasi</Link> Scentara.
      </p>
      <p className="hint mt-2 mb-0 text-center">Setelah memesan, rincian pesanan dan cara bayar langsung tampil di halaman ini.</p>
    </form>
  );
}
