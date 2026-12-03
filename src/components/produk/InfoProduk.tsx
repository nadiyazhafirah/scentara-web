"use client";
// Nama, rating, notes, pilihan ukuran, harga, favorit, tombol tambah ke keranjang, dan beli sekarang.
import { Piramida } from "@/components/umum/Piramida";
import Link from "next/link";
import { useCallback, useState } from "react";
import { sudahMasuk } from "@/lib/client/akun";
import { ModalMasuk } from "@/components/akun/ModalMasuk";
import { ubahFavorit, useFavorit } from "@/lib/client/favorit";
import { beliSekarang, tambahKeKeranjang } from "@/lib/client/keranjang";
import { rupiah } from "@/lib/shared/format";
import type { ProdukPublik } from "@/lib/shared/types";
import { Bintang } from "@/components/umum/Bintang";
import { Ikon } from "@/components/umum/Ikon";
import { GaleriProduk } from "./GaleriProduk";

export function DetailProduk({ p }: { p: ProdukPublik }) {
  const [ukuran, setUkuran] = useState((p.varian[1] ?? p.varian[0]).ukuran);
  const fav = useFavorit().includes(p.id);
  const v = p.varian.find((x) => x.ukuran === ukuran) ?? p.varian[0];
  const [mintaMasuk, setMintaMasuk] = useState(false);
  const tutupMasuk = useCallback(() => setMintaMasuk(false), []);
  const item = () => ({ tipe: "katalog" as const, productId: p.id, nama: p.nama, ukuran, harga: v.harga, botol: { ...p.botol, ukuran, nama: p.nama.split(" ")[0] } });

  return (
    <div className="grid items-start gap-8 pt-6 md:grid-cols-[1.1fr_1fr]">
      <GaleriProduk nama={p.nama} foto={p.foto ?? []} botol={{ ...p.botol, ukuran, nama: p.nama }} />
      <div data-muncul>
        <div className="meta">{p.keluarga} · {p.gender}</div>
        <h1 className="mb-1.5 text-[clamp(1.4rem,3vw,2rem)]">{p.nama}</h1>
        <div className="flex items-center gap-2 text-sm text-redup">
          <Bintang nilai={p.rating} />
          {p.ulasan ? (<><b className="font-semibold text-tinta">{p.rating.toFixed(1)}</b><a href="#ulasan">({p.ulasan} ulasan)</a></>) : <a href="#ulasan">Belum ada ulasan</a>}
        </div>
        <p className="text-[#5a5a60]">{p.deskripsi}</p>
        <div className="pir-judul">Piramida aroma</div>
        <Piramida notes={p.notes} />
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4 border-t border-garis py-4">
          <div>
            <small className="mb-1 block text-xs text-redup">Harga</small>
            <div className="text-2xl font-semibold tabular-nums">{rupiah(v.harga)}</div>
          </div>
          <div>
            <small className="mb-1 block text-xs text-redup">Ukuran tersedia</small>
            <div className="flex gap-2">
              {p.varian.map((x) => (
                <button key={x.ukuran} type="button" className="chip chip-tinta" aria-pressed={x.ukuran === ukuran} onClick={() => setUkuran(x.ukuran)}>{x.ukuran}ml</button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Simpan ke favorit" aria-pressed={fav} onClick={() => ubahFavorit(p.id)}
            className={`inline-flex size-[52px] flex-none items-center justify-center rounded-2xl border-[1.5px] border-garis bg-white ${fav ? "text-[#e0506f] [&_path]:fill-current" : ""}`}>
            <Ikon nama="hati" />
          </button>
          <button type="button" className="btn btn-ghost flex-1 px-3" onClick={() => tambahKeKeranjang(item())}>
            <Ikon nama="keranjang" ukuran={18} /> <span className="sm:hidden">Keranjang</span><span className="hidden sm:inline">Tambah ke Keranjang</span>
          </button>
          <button type="button" className="btn flex-1 px-3" onClick={() => (sudahMasuk() ? beliSekarang(item()) : setMintaMasuk(true))}>Beli Sekarang</button>
        </div>
        {mintaMasuk && <ModalMasuk onTutup={tutupMasuk} onBerhasil={() => beliSekarang(item())} />}
        <p className="hint mt-3.5">Ingin versi sendiri? <Link href="/racik">Racik parfum dengan aroma pilihanmu</Link>.</p>
      </div>
    </div>
  );
}
