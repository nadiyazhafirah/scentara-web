"use client";
// Kartu produk di katalog: foto utama (bila ada) atau botol 3D, nama, ukuran, harga, tombol favorit.
import Link from "next/link";
import { fotoUrl } from "@/lib/shared/foto";
import { ubahFavorit, useFavorit } from "@/lib/client/favorit";
import { rupiah } from "@/lib/shared/format";
import type { ProdukPublik } from "@/lib/shared/types";
import { BotolGambar } from "./BotolGambar";
import { Ikon } from "./Ikon";

export function KartuProduk({ p }: { p: ProdukPublik }) {
  const fav = useFavorit().includes(p.id);
  const v = p.varian[1] ?? p.varian[0];
  return (
    <Link href={`/produk/${p.id}`} data-muncul
      className="group relative flex min-w-0 flex-col gap-0.5 rounded-kartu bg-white p-3 text-tinta no-underline shadow-[0_6px_22px_rgba(90,60,130,0.07)] transition duration-300 hover:-translate-y-1.5 hover:shadow-angkat sm:p-4">
      <button type="button" aria-label={`Favorit ${p.nama}`} aria-pressed={fav}
        onClick={(e) => { e.preventDefault(); ubahFavorit(p.id); }}
        className={`absolute top-2.5 right-2.5 z-10 inline-flex size-8 items-center justify-center rounded-full bg-panel ${fav ? "text-[#e0506f] [&_path]:fill-current" : "text-redup"}`}>
        <Ikon nama="hati" ukuran={17} />
      </button>
      <span className="min-h-[2.7em] pr-7 text-[0.92rem] leading-snug font-medium">{p.nama}</span>
      <span className="truncate text-xs text-redup">{v?.ukuran} ml · {p.keluarga}</span>
      <span className="my-2 flex aspect-[3/4] items-center justify-center overflow-hidden rounded-2xl bg-panel [&_img]:transition-transform [&_img]:duration-500 group-hover:[&_img]:scale-105 group-hover:[&_img]:-rotate-1">
        {p.foto?.length ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="size-full object-cover" src={fotoUrl(p.foto[0])} alt={`Foto ${p.nama}`} loading="lazy" width={360} height={480} />
        ) : (
          <BotolGambar botol={{ ...p.botol, nama: p.nama.split(" ")[0] }} />
        )}
      </span>
      <span className="text-center text-[0.92rem] font-semibold">{rupiah(v?.harga)}</span>
    </Link>
  );
}
