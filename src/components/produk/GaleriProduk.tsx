"use client";
// Foto produk dari admin + pilihan "3D". Tanpa foto, langsung tampil botol 3D yang bisa diputar.
import { useState } from "react";
import { toast } from "@/lib/client/toast";
import { fotoUrl } from "@/lib/shared/foto";
import type { StateBotol } from "@/lib/shared/types";
import { Botol3D } from "@/components/umum/Botol3D";
import { Ikon } from "@/components/umum/Ikon";
import Link from "next/link";

export function GaleriProduk({ nama, foto, botol }: { nama: string; foto: string[]; botol: StateBotol }) {
  const [n, setN] = useState(0);
  const is3d = n === foto.length;
  const salin = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      toast("Tautan disalin");
    } catch {
      toast("Salin tautan dari bilah alamat");
    }
  };
  const tombol = "inline-flex size-10 items-center justify-center rounded-xl bg-white/85 hover:bg-white";
  return (
    <div data-muncul className="relative h-[360px] overflow-hidden rounded-3xl bg-[linear-gradient(160deg,#fbf8fd,#efe5f8)] md:h-[440px]">
      <div className="absolute inset-x-3 top-3 z-[2] flex justify-between">
        <Link href="/koleksi" aria-label="Kembali ke koleksi" className={tombol}><Ikon nama="kembali" /></Link>
        <button type="button" aria-label="Salin tautan" className={tombol} onClick={salin}><Ikon nama="bagikan" /></button>
      </div>
      {is3d ? (
        <Botol3D botol={botol} className="h-full" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={fotoUrl(foto[n])} alt={`Foto ${nama} ${n + 1}`} className="size-full object-cover" />
      )}
      {foto.length > 0 && (
        <div role="group" aria-label="Pilih foto" className="absolute inset-x-3 bottom-3 z-[2] flex gap-2 overflow-x-auto">
          {foto.map((f, i) => (
            <button key={f} type="button" aria-label={`Foto ${i + 1}`} aria-pressed={i === n} onClick={() => setN(i)}
              className={`size-14 flex-none overflow-hidden rounded-xl border-2 bg-white ${i === n ? "border-tinta" : "border-white"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={fotoUrl(f)} alt="" loading="lazy" className="size-full object-cover" />
            </button>
          ))}
          <button type="button" aria-label="Lihat botol 3D" aria-pressed={is3d} onClick={() => setN(foto.length)}
            className={`size-14 flex-none rounded-xl border-2 bg-white text-sm font-semibold ${is3d ? "border-tinta" : "border-white"}`}>3D</button>
        </div>
      )}
    </div>
  );
}
