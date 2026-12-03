"use client";
// Semua parfum: pencarian + filter (Favorit, Terlaris, Baru, gender).
import { useEffect, useMemo, useState } from "react";
import { useFavorit } from "@/lib/client/favorit";
import type { ProdukPublik } from "@/lib/shared/types";
import { Ikon } from "@/components/umum/Ikon";
import { KartuProduk } from "@/components/umum/KartuProduk";

export const FILTER = ["Semua", "Favorit", "Terlaris", "Baru", "Unisex", "Wanita", "Pria"] as const;
export type Filter = (typeof FILTER)[number];

/** Pilih filter dari luar komponen (tombol "lihat semua" di baris Terlaris/Baru). */
export const pilihFilter = (f: Filter) => window.dispatchEvent(new CustomEvent("aromakita-filter", { detail: f }));

export function Katalog({ produk, awal = "Semua" }: { produk: ProdukPublik[]; awal?: Filter }) {
  const fav = useFavorit();
  const [aktif, setAktif] = useState<Filter>(awal);
  const [kata, setKata] = useState("");

  useEffect(() => {
    const dariHash = () => {
      if (location.hash !== "#favorit") return;
      setAktif("Favorit");
      document.getElementById("katalog")?.scrollIntoView();
    };
    const dariTombol = (e: Event) => setAktif((e as CustomEvent<Filter>).detail);
    dariHash();
    window.addEventListener("hashchange", dariHash);
    window.addEventListener("aromakita-filter", dariTombol);
    return () => {
      window.removeEventListener("hashchange", dariHash);
      window.removeEventListener("aromakita-filter", dariTombol);
    };
  }, []);

  const list = useMemo(() => {
    const q = kata.toLowerCase();
    return produk.filter((p) => {
      const ok = aktif === "Semua" ? true : aktif === "Favorit" ? fav.includes(p.id) : aktif === "Terlaris" ? p.terlaris : aktif === "Baru" ? p.baru : p.gender === aktif.toLowerCase();
      const teks = [p.nama, p.keluarga, p.deskripsi, ...p.notes.top, ...p.notes.heart, ...p.notes.base].join(" ").toLowerCase();
      return ok && (!q || teks.includes(q));
    });
  }, [produk, aktif, kata, fav]);

  return (
    <section className="scroll-mt-20" id="katalog">
      <p className="mt-0 mb-3 text-sm text-redup">{list.length} parfum</p>
      <label htmlFor="cari" className="relative mb-3 block max-w-[420px] font-normal">
        <span className="sr-only">Cari parfum</span>
        <Ikon nama="cari" ukuran={18} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-redup" />
        <input id="cari" type="search" value={kata} onChange={(e) => setKata(e.target.value)} placeholder="Cari nama atau aroma, mis. vanila" className="rounded-full! pl-[42px]!" />
      </label>
      <div className="mb-[18px] flex flex-wrap gap-2">
        {FILTER.map((f) => (
          <button key={f} type="button" className="chip" aria-pressed={f === aktif} onClick={() => setAktif(f)}>{f}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))] sm:gap-4">
        {list.length ? list.map((p) => <KartuProduk key={p.id} p={p} />) : (
          <div className="empty">{aktif === "Favorit" ? "Belum ada favorit. Ketuk ikon hati pada parfum untuk menyimpannya." : "Parfum tidak ditemukan."}</div>
        )}
      </div>
    </section>
  );
}
