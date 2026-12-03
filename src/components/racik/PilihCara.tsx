"use client";
// Tiga cara meracik dalam kartu lengkung: kuis (terpandu), cerita (AI), atau pilih bahan sendiri.
// Setelah dipilih, kartu menyusut menjadi baris tab kecil supaya pelanggan tetap bisa berganti cara.
import Link from "next/link";
import { IKON_AROMA } from "@/components/beranda/ikon-aroma";

export type CaraRacik = "cerita" | "bahan";

const KARTU = [
  { no: "01", label: "Terpandu", judul: "Ikuti kuis aroma", ket: "Paling mudah untuk pemula. Jawab beberapa pertanyaan singkat, resep awalnya kami siapkan.", aksi: "Mulai kuis", cara: null },
  { no: "02", label: "Cerita", judul: "Ceritakan suasananya", ket: "Kamu tahu rasanya, tapi belum tahu nama bahannya? AI menerjemahkan ceritamu menjadi formula.", aksi: "Mulai bercerita", cara: "cerita" },
  { no: "03", label: "Racik bebas", judul: "Pilih bahan sendiri", ket: "Sudah tahu suka vanila, oud, mawar, atau jeruk? Pilih bahannya dan atur kadar tiap bahan.", aksi: "Mulai meracik", cara: "bahan" },
] as const;

const UBIN = [["mandarin", "#efe3cf"], ["lavender", "#e6e0ef"], ["vanila", "#eee6d6"], ["cendana", "#e7dccd"]] as const;

function Latar({ no }: { no: string }) {
  if (no === "01")
    // eslint-disable-next-line @next/next/no-img-element
    return <img src="/img/racik/kartu-kuis.webp" alt="" className="absolute inset-x-0 top-0 h-[72%] w-full object-cover" />;
  if (no === "02")
    return <span className="absolute inset-0 bg-[radial-gradient(120%_60%_at_50%_42%,#c8a6c9_0%,transparent_55%),linear-gradient(180deg,#7b8fb4_0%,#6b6c9a_32%,#40385a_58%,#1d1c31_100%)]" />;
  return (
    <span className="absolute inset-x-0 top-0 grid h-[72%] grid-cols-2 gap-[3px] bg-[#d9cdbb]">
      {UBIN.map(([id, warna]) => (
        <span key={id} className="grid place-items-center [&_svg]:size-[58%]" style={{ background: warna }} dangerouslySetInnerHTML={{ __html: IKON_AROMA[id] }} />
      ))}
    </span>
  );
}

/** Baris tab kecil 01/02/03. Di halaman Kuis (tanpa onPilih) tab 02/03 menjadi tautan ke /racik?cara=… */
export function TabCara({ aktif, onPilih }: { aktif: CaraRacik | "kuis"; onPilih?: (c: CaraRacik) => void }) {
  return (
    <nav aria-label="Cara meracik" className="mb-4 flex gap-2 overflow-x-auto [scrollbar-width:none]">
      {KARTU.map((k) => {
        const on = (k.cara ?? "kuis") === aktif;
        const isi = <><b className="font-serif text-[#d4af5f]">{k.no}</b> {k.judul}</>;
        const kelas = `flex flex-none items-center gap-2 rounded-full border px-3.5 py-2 text-sm no-underline transition ${on ? "border-[#c9a24a] bg-[#1c1b2e] text-white" : "border-garis bg-white text-tinta hover:border-[#c9a24a]"}`;
        if (k.cara && onPilih) return <button key={k.no} type="button" aria-pressed={on} onClick={() => onPilih(k.cara!)} className={kelas}>{isi}</button>;
        return <Link key={k.no} href={k.cara ? `/racik?cara=${k.cara}` : "/kuis"} aria-current={on ? "page" : undefined} className={kelas}>{isi}</Link>;
      })}
    </nav>
  );
}

export function PilihCara({ cara, onPilih }: { cara: CaraRacik | null; onPilih: (c: CaraRacik) => void }) {
  if (cara) return <TabCara aktif={cara} onPilih={onPilih} />;

  return (
    <section aria-labelledby="judulCara" className="mb-6" data-muncul>
      <h2 id="judulCara" className="sr-only">Pilih cara meracik</h2>
      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pt-2 pb-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
        {KARTU.map((k) => {
          const isi = (
            <>
              <Latar no={k.no} />
              <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(28,27,46,0)_0%,rgba(28,27,46,.25)_28%,rgba(24,23,40,.9)_56%,#171628_70%,#171628_100%)]" />
              <span className="relative mt-auto block px-6 pb-6 md:px-7">
                <span className="block font-serif text-[2.6rem] leading-none font-medium text-[#d4af5f]">{k.no}</span>
                <span className="mt-3 block text-[0.7rem] tracking-[0.24em] text-white/75 uppercase">{k.label}</span>
                <span className="mt-1 block font-serif text-[1.65rem] leading-tight text-white">{k.judul}</span>
                <span className="mt-3 block text-[0.92rem] leading-relaxed text-white/80">{k.ket}</span>
                <span className="mt-4 block text-xs tracking-[0.2em] text-[#d4af5f] uppercase transition-transform group-hover:translate-x-1">{k.aksi} →</span>
              </span>
            </>
          );
          const kelas = "group relative flex h-full min-h-[440px] flex-col overflow-hidden border border-transparent text-left no-underline shadow-[0_18px_40px_rgba(28,27,46,.22)] transition duration-300 hover:-translate-y-1 hover:border-[#c9a24a] focus-visible:border-[#c9a24a] focus-visible:outline-none [border-radius:50cqw_50cqw_6px_6px]";
          return (
            <div key={k.no} className="w-[78%] flex-none snap-center [container-type:inline-size] md:w-auto">
              {k.cara ? (
                <button type="button" className={`${kelas} w-full`} onClick={() => onPilih(k.cara!)}>{isi}</button>
              ) : (
                <Link href="/kuis" className={kelas}>{isi}</Link>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
