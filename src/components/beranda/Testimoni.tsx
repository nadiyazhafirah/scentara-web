"use client";
// Kartu testimoni dari ulasan asli pembeli; bila belum ada, tampilkan cara kerja racik.
import Link from "next/link";
import { useState } from "react";
import { inisial } from "@/lib/shared/format";
import type { UlasanSingkat } from "@/lib/shared/types";
import { Ikon } from "@/components/umum/Ikon";

const Kutip = () => (
  <svg width="34" height="28" viewBox="0 0 34 28" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M3 26V15C3 8 6 4 13 2M20 26V15c0-7 3-11 10-13" /><path d="M3 15h10v11H3zM20 15h10v11H20z" />
  </svg>
);
const Avatar = ({ teks }: { teks: string }) => (
  <span className="grid size-[42px] place-items-center rounded-full border-2 border-white bg-gradient-to-br from-[#f1d3e4] to-[#cdb8ee] text-sm font-semibold">{teks}</span>
);

export function Testimoni({ ulasan }: { ulasan: UlasanSingkat[] }) {
  const [i, setI] = useState(0);
  const u = ulasan[i];
  return (
    <div className="kaca relative z-[2] self-end rounded-[26px] xl:self-stretch p-[18px] [grid-area:testi] md:px-[26px] md:py-[22px]" data-muncul>
      <Kutip />
      <p className="mt-2.5 mb-[18px] line-clamp-4 text-base leading-normal md:text-lg">
        {u ? u.teks : "Ceritakan suasana yang kamu inginkan, AI menyusun formulanya, lalu botolmu diracik khusus dengan nama pilihanmu."}
      </p>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2.5">
          <Avatar teks={u ? inisial(u.nama) : "SC"} />
          <span>
            <b className="block font-medium">{u ? u.nama : "Racik dengan AI"}</b>
            <small className="text-xs text-redup">{u ? `${"★".repeat(u.rating)} · ${u.produk}` : "Cara kerja Scentara"}</small>
          </span>
        </span>
        {!u ? (
          <Link href="/racik" aria-label="Mulai racik" className="bulat-hitam size-11 hover:rotate-45"><Ikon nama="panah" ukuran={14} tebal={2.2} /></Link>
        ) : ulasan.length > 1 ? (
          <span className="inline-flex gap-1.5">
            <button type="button" aria-label="Ulasan sebelumnya" className="size-10 rounded-full bg-white" onClick={() => setI((i - 1 + ulasan.length) % ulasan.length)}>←</button>
            <button type="button" aria-label="Ulasan berikutnya" className="size-10 rounded-full bg-tinta text-white" onClick={() => setI((i + 1) % ulasan.length)}>→</button>
          </span>
        ) : null}
      </div>
    </div>
  );
}
