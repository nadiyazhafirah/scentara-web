"use client";
// Halaman admin: login, lalu tab Pesanan / Laporan / Produk / Ulasan / Bahan / Ongkir & Rekening.
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { pesanGalat } from "@/lib/client/api";
import { toast } from "@/lib/client/toast";
import type { Bahan, Jenis, Opsi, PengaturanToko, Pesanan, Produk } from "@/lib/shared/types";
import { Logo } from "@/components/umum/Logo";
import { EVENT_SESI_HABIS, apiAdmin } from "./api-admin";
import { LoginAdmin } from "./LoginAdmin";
import { TabBahan } from "./TabBahan";
import { TabLaporan } from "./TabLaporan";
import { TabPesanan } from "./TabPesanan";
import { TabProduk } from "./TabProduk";
import { TabToko } from "./TabToko";
import { TabUlasan, type UlasanAdmin } from "./TabUlasan";

const TAB = [
  ["pesanan", "Pesanan"],
  ["laporan", "Laporan"],
  ["produk", "Produk"],
  ["ulasan", "Ulasan"],
  ["bahan", "Bahan"],
  ["toko", "Harga, Ongkir & Rekening"],
] as const;
type Tab = (typeof TAB)[number][0];

export function Admin({ opsi, sudahMasuk }: { opsi: Opsi; sudahMasuk: boolean }) {
  const [masuk, setMasuk] = useState(sudahMasuk);
  const [tab, setTab] = useState<Tab>("pesanan");
  const [orders, setOrders] = useState<Pesanan[]>([]);
  const [products, setProducts] = useState<Produk[]>([]);
  const [ulasan, setUlasan] = useState<UlasanAdmin[]>([]);
  const [bahan, setBahan] = useState<Bahan[]>(opsi.bahan);
  const [jenis, setJenis] = useState<Jenis[]>(opsi.concentrations);
  const [toko, setToko] = useState<PengaturanToko>({ tarif: opsi.tarif, rekening: opsi.rekening, hargaRacik: opsi.hargaRacik });

  const muat = useCallback(async () => {
    try {
      const [o, p, u] = await Promise.all([
        apiAdmin<Pesanan[]>("/api/admin/orders"),
        apiAdmin<Produk[]>("/api/products"),
        apiAdmin<UlasanAdmin[]>("/api/admin/ulasan"),
      ]);
      setOrders(o);
      setProducts(p);
      setUlasan(u);
    } catch (e) {
      toast(pesanGalat(e, "Gagal memuat data"));
    }
  }, []);

  useEffect(() => {
    const h = location.hash.slice(1);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data khusus browser, baru bisa dibaca setelah hydration
    if (TAB.some(([k]) => k === h)) setTab(h as Tab);
    const habis = () => setMasuk(false);
    window.addEventListener(EVENT_SESI_HABIS, habis);
    return () => window.removeEventListener(EVENT_SESI_HABIS, habis);
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- memuat data dari API saat komponen tampil
    if (masuk) muat();
  }, [masuk, muat]);

  function pilih(t: Tab) {
    setTab(t);
    history.replaceState(null, "", "#" + t);
  }
  async function keluar() {
    await apiAdmin("/api/admin/logout", "POST").catch(() => {});
    setMasuk(false);
  }

  return (
    <>
      <header className="sticky top-0 z-20 print:hidden border-b border-white/60 bg-[rgba(250,246,253,0.8)] backdrop-blur-md">
        <div className="wrap flex h-[62px] items-center justify-between gap-3 md:h-[72px]">
          <Link href="/admin" className="flex items-center gap-2 font-semibold no-underline">
            <Logo /> <span className="hidden sm:inline">Scentara</span>
            <small className="rounded-full bg-tinta px-2 py-0.5 text-[0.65rem] font-medium text-white">Admin</small>
          </Link>
          <div className="flex items-center gap-2">
            <a className="btn btn-ghost btn-kecil whitespace-nowrap" href="/" target="_blank" rel="noopener">Lihat toko</a>
            {masuk && <button type="button" className="btn btn-kecil" onClick={keluar}>Keluar</button>}
          </div>
        </div>
        {masuk && (
          <nav className="wrap hscroll flex gap-1 pb-2.5" aria-label="Tab admin">
            {TAB.map(([k, label]) => (
              <button key={k} type="button" aria-current={tab === k ? "page" : undefined} onClick={() => pilih(k)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${tab === k ? "bg-tinta text-white" : "hover:bg-black/5"}`}>
                {label}
              </button>
            ))}
          </nav>
        )}
      </header>

      <main className="wrap pt-6 pb-14">
        {!masuk ? (
          <LoginAdmin onMasuk={() => setMasuk(true)} />
        ) : tab === "pesanan" ? (
          <TabPesanan orders={orders} opsi={{ ...opsi, concentrations: jenis, ...toko }} onUbah={(o) => setOrders((l) => l.map((x) => (x.id === o.id ? o : x)))} />
        ) : tab === "laporan" ? (
          <TabLaporan orders={orders} />
        ) : tab === "produk" ? (
          <TabProduk products={products} setProducts={setProducts} opsi={opsi} jenis={jenis} />
        ) : tab === "ulasan" ? (
          <TabUlasan ulasan={ulasan} setUlasan={setUlasan} />
        ) : tab === "toko" ? (
          <TabToko awal={toko} jenis={jenis} onSimpan={setToko} />
        ) : (
          <TabBahan bahan={bahan} setBahan={setBahan} jenis={jenis} setJenis={setJenis} hargaRacik={toko.hargaRacik} />
        )}
      </main>
    </>
  );
}
