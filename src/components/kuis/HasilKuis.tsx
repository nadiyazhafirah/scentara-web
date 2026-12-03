"use client";
// Hasil kuis: profil aroma, 3 parfum paling cocok, dan resep awal untuk diracik sendiri.
import type { HasilKuis as Hasil } from "@/lib/shared/kuis";
import type { Bahan, ProdukPublik, SumberAI } from "@/lib/shared/types";
import { KartuProduk } from "@/components/umum/KartuProduk";
import { KepalaBagian } from "@/components/umum/KepalaBagian";

export type HasilDariServer = Omit<Hasil, "rekomendasi"> & {
  sumber: SumberAI;
  rekomendasi: (Hasil["rekomendasi"][number] & { produk?: ProdukPublik })[];
};

export function HasilKuis({ hasil, bahan, onRacik, onUlang }: { hasil: HasilDariServer; bahan: Bahan[]; onRacik: () => void; onUlang: () => void }) {
  const resep = hasil.racik.bahan.map((b) => ({ ...b, info: bahan.find((x) => x.id === b.id) })).filter((b) => b.info);
  return (
    <section>
      <div className="panel mx-auto max-w-[720px] text-center md:p-8" data-muncul>
        <span className="eyebrow">Profil aromamu</span>
        <h1 className="my-2"><em className="teks-kilau">{hasil.profil}</em></h1>
        <p>{hasil.ringkasan}</p>
        {hasil.sumber !== "lokal" && <span className="tag">Ditulis oleh AI</span>}
      </div>
      <KepalaBagian className="mt-7" judul="Paling cocok untukmu" ket="Diurutkan dari yang paling sesuai dengan jawabanmu" />
      <div className="grid gap-4 sm:grid-cols-3">
        {hasil.rekomendasi.filter((r) => r.produk).map((r, n) => (
          <div key={r.id} className="grid content-start gap-2">
            <span className="w-fit rounded-full bg-tinta px-3 py-0.5 text-xs text-white">{n === 0 ? "Paling cocok · " : ""}{r.persen}% cocok</span>
            <KartuProduk p={r.produk!} />
            <p className="m-0 text-sm text-[#5b5466]">{r.alasan}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 grid items-center gap-5 rounded-[32px] bg-[linear-gradient(120deg,#1c1c1e_0%,#3a2c4c_100%)] px-[clamp(20px,5vw,48px)] py-8 text-white md:grid-cols-[1fr_auto]" data-muncul>
        <div>
          <h2>Atau racik versi kamu sendiri</h2>
          <p className="m-0 flex flex-wrap items-center gap-1.5 text-[#c9c9ce]">
            Resep awal dari jawabanmu:
            {resep.map((b) => (
              <span key={b.id} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-white">
                <i className="size-2.5 rounded-full" style={{ background: b.info!.warna }} />{b.info!.nama} {b.persen}%
              </span>
            ))}
          </p>
          <p className="mt-3 mb-0 font-serif text-lg text-white/90 italic">“{hasil.racik.cerita}”</p>
        </div>
        <button type="button" className="btn border-white bg-white text-tinta" onClick={onRacik}>Racik versi kamu</button>
      </div>
      <p className="mt-5 text-center"><button type="button" className="btn btn-ghost btn-kecil" onClick={onUlang}>Ulangi kuis</button></p>
    </section>
  );
}
