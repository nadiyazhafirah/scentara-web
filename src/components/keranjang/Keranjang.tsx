"use client";
// Halaman keranjang: daftar item + form pesanan. Setelah berhasil, tampilkan rincian pesanan langsung di web.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, pesanGalat } from "@/lib/client/api";
import { simpanBeliSekarang, simpanKeranjang, useBeliSekarang, useKeranjang } from "@/lib/client/keranjang";
import { simpanPesananSaya } from "@/lib/client/pesanan-saya";
import { toast } from "@/lib/client/toast";
import type { Opsi } from "@/lib/shared/types";
import { Ikon } from "@/components/umum/Ikon";
import { DaftarItem } from "./DaftarItem";
import { RingkasBeli } from "./RingkasBeli";
import { FormPesanan, type DataPesanan } from "./FormPesanan";
import { PesananBerhasil, type PesananBaru } from "./PesananBerhasil";

const KUNCI_BARU = "aromakita-pesanan-baru";

export function Keranjang({ opsi }: { opsi: Opsi }) {
  const keranjang = useKeranjang();
  const beli = useBeliSekarang();
  // ?beli=1: checkout langsung satu produk ("Beli sekarang"); isi keranjang tidak ikut dan tidak dihapus
  const cari = useSearchParams();
  const modeBeli = cari.get("beli") === "1" && beli.length > 0;
  const idBaru = cari.get("pesanan");
  const items = modeBeli ? beli : keranjang;
  const simpan = modeBeli ? simpanBeliSekarang : simpanKeranjang;
  const [mengirim, setMengirim] = useState(false);
  const [berhasil, setBerhasil] = useState<{ o: PesananBaru; penerima: DataPesanan["pelanggan"] } | null>(null);

  // ?pesanan=ID: rincian pesanan yang baru dibuat tetap tampil setelah kembali dari invoice atau memuat ulang
  useEffect(() => {
    if (!idBaru) return;
    try {
      const simpanan = JSON.parse(sessionStorage.getItem(KUNCI_BARU) || "null");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- data khusus browser, baru bisa dibaca setelah hydration
      if (simpanan?.o?.id === idBaru) setBerhasil(simpanan);
    } catch { /* abaikan */ }
  }, [idBaru]);

  async function kirim(d: DataPesanan) {
    if (!items.length) return toast("Keranjang masih kosong");
    if (!d.wilayah) return toast("Pilih wilayah tujuan dulu");
    if (!d.ekspedisi) return toast("Pilih ekspedisi dulu");
    setMengirim(true);
    try {
      const o = await api<PesananBaru>("/api/orders", "POST", { ...d, items });
      simpan([]);
      simpanPesananSaya(o.id, d.pelanggan.telepon);
      setBerhasil({ o, penerima: d.pelanggan });
      try { sessionStorage.setItem(KUNCI_BARU, JSON.stringify({ o, penerima: d.pelanggan })); } catch { /* abaikan */ }
      window.history.replaceState(null, "", `/keranjang?pesanan=${encodeURIComponent(o.id)}`);
      window.scrollTo({ top: 0 });
    } catch (e) {
      toast(pesanGalat(e, "Gagal membuat pesanan"));
    } finally {
      setMengirim(false);
    }
  }

  if (modeBeli && !berhasil) {
    const it = items[0];
    const kembali = it.tipe === "custom" ? "/racik" : it.productId ? `/produk/${it.productId}` : "/koleksi";
    return (
      <main className="wrap pt-6 pb-14">
        <Link href={kembali} className="inline-flex items-center gap-1.5 text-sm text-redup no-underline hover:text-tinta">
          <Ikon nama="kembali" ukuran={16} /> Kembali
        </Link>
        <div className="mt-3 mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="m-0">Checkout</h1>
            <p className="hint m-0">Selesaikan pesananmu dalam satu langkah.</p>
          </div>
          <ol className="m-0 flex list-none items-center gap-2 p-0 text-xs text-redup sm:text-sm" aria-label="Tahapan pesanan">
            {["Produk", "Data & pembayaran", "Bayar & lacak"].map((t, i) => (
              <li key={t} className="flex items-center gap-2">
                {i > 0 && <span className="h-px w-4 bg-garis sm:w-6" aria-hidden />}
                <span className={`grid size-6 place-items-center rounded-full text-[11px] font-semibold ${i === 0 ? "bg-tinta text-white" : i === 1 ? "bg-white text-tinta shadow-[inset_0_0_0_1.5px_var(--color-tinta)]" : "bg-white shadow-[inset_0_0_0_1px_var(--color-garis)]"}`}>{i === 0 ? "✓" : i + 1}</span>
                <span className={i === 1 ? "font-medium text-tinta" : "hidden sm:inline"}>{t}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-8">
          <RingkasBeli item={it} opsi={opsi} jumlahKeranjang={keranjang.length}
            onQty={(qty) => simpan(items.map((x, i) => (i === 0 ? { ...x, qty } : x)))} />
          <section className="panel">
            <FormPesanan items={items} opsi={opsi} mengirim={mengirim} onKirim={kirim} bernomor />
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="wrap pt-7 pb-14">
      {!berhasil && <h1>Keranjang</h1>}
      {berhasil ? (
        <PesananBerhasil o={berhasil.o} penerima={berhasil.penerima} opsi={opsi} />
      ) : (
        <div className="grid items-start gap-6 md:grid-cols-[1.4fr_1fr]">
          <section className="panel"><DaftarItem items={items} opsi={opsi} simpan={simpan} /></section>
          <section className="panel">
            <h3 className="mt-0">Data pengiriman</h3>
            <FormPesanan items={items} opsi={opsi} mengirim={mengirim} onKirim={kirim} />
          </section>
        </div>
      )}
    </main>
  );
}
