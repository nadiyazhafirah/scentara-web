"use client";
// Foto katalog di form produk. Produk lama: foto langsung diunggah.
// Produk baru: foto ditampung dulu (antrean), diunggah setelah produk disimpan.
import { pesanGalat } from "@/lib/client/api";
import { kecilkanFoto } from "@/lib/client/gambar";
import { toast } from "@/lib/client/toast";
import { fotoUrl } from "@/lib/shared/foto";
import type { Produk } from "@/lib/shared/types";
import { apiAdmin } from "./api-admin";

export const MAKS_FOTO = 6;
export const kecilkanFotoKatalog = (f: File) => kecilkanFoto(f, 1400, 0.86);

interface Props {
  produk: Produk | null;
  antrean: string[];
  setAntrean: (a: string[]) => void;
  onProduk: (p: Produk) => void;
}

export function FotoProduk({ produk, antrean, setAntrean, onProduk }: Props) {
  const daftar = produk ? produk.foto.map((f) => ({ kunci: f, src: fotoUrl(f) })) : antrean.map((src, i) => ({ kunci: `antre-${i}`, src }));

  async function tambah(files: File[]) {
    const sisa = MAKS_FOTO - daftar.length;
    if (files.length > sisa) toast(`Maksimal ${MAKS_FOTO} foto per produk`);
    let antre = [...antrean], p = produk;
    for (const file of files.slice(0, sisa)) {
      try {
        const gambar = await kecilkanFotoKatalog(file);
        if (!p) {
          antre = [...antre, gambar];
          setAntrean(antre);
          continue;
        }
        p = await apiAdmin<Produk>(`/api/admin/products/${encodeURIComponent(p.id)}/foto`, "POST", { gambar });
        onProduk(p);
      } catch (e) {
        toast(pesanGalat(e, "Foto tidak bisa dibaca"));
      }
    }
    if (produk && files.length) toast("Foto tersimpan");
  }

  async function aksi(i: number, kunci: string, jenis: "utama" | "hapus") {
    if (!produk) {
      const a = [...antrean];
      const [x] = a.splice(i, 1);
      if (jenis === "utama") a.unshift(x);
      return setAntrean(a);
    }
    try {
      const url = `/api/admin/products/${encodeURIComponent(produk.id)}/foto/${encodeURIComponent(kunci)}`;
      onProduk(await apiAdmin<Produk>(url, jenis === "hapus" ? "DELETE" : "PATCH"));
      toast(jenis === "hapus" ? "Foto dihapus" : "Foto utama diganti");
    } catch (e) {
      toast(pesanGalat(e));
    }
  }

  return (
    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
      {daftar.map(({ kunci, src }, i) => (
        <figure key={kunci} className="group relative m-0 aspect-square overflow-hidden rounded-xl bg-panel">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={`Foto ${i + 1}`} className="size-full object-cover" />
          {i === 0 && <span className="absolute top-1.5 left-1.5 rounded-full bg-tinta px-2 py-0.5 text-[0.65rem] text-white">Utama</span>}
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap justify-center gap-1 bg-gradient-to-t from-black/60 p-1.5 [&_button]:rounded-full [&_button]:bg-white/90 [&_button]:px-2 [&_button]:py-0.5 [&_button]:text-[0.68rem]">
            {i > 0 && <button type="button" onClick={() => aksi(i, kunci, "utama")}>Jadikan utama</button>}
            <button type="button" className="text-bahaya" aria-label={`Hapus foto ${i + 1}`} onClick={() => aksi(i, kunci, "hapus")}>Hapus</button>
          </div>
        </figure>
      ))}
      {daftar.length < MAKS_FOTO && (
        <label className="m-0 flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-garis text-xs font-normal text-redup hover:bg-panel">
          <span className="text-2xl">+</span>Tambah foto
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only"
            onChange={(e) => { tambah([...(e.target.files ?? [])]); e.target.value = ""; }} />
        </label>
      )}
    </div>
  );
}
