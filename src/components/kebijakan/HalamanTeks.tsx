// Kerangka halaman teks panjang (kebijakan privasi, syarat & ketentuan).
import Link from "next/link";
import type { ReactNode } from "react";

interface Props {
  judul: string;
  diperbarui: string;
  pengantar: ReactNode;
  bagian: { judul: string; isi: ReactNode }[];
}

export function HalamanTeks({ judul, diperbarui, pengantar, bagian }: Props) {
  return (
    <main className="wrap pt-7 pb-14">
      <div className="grid items-start gap-6 lg:grid-cols-[260px_1fr]">
        {/* Daftar isi (layar lebar) */}
        <nav aria-label="Daftar isi" className="panel hidden text-sm lg:sticky lg:top-24 lg:block">
          <b className="mb-2 block">Daftar isi</b>
          <ol className="m-0 grid list-decimal gap-1.5 pl-5 text-redup">
            {bagian.map((b, i) => <li key={b.judul}><a href={`#bagian-${i + 1}`} className="text-redup hover:text-tinta">{b.judul}</a></li>)}
          </ol>
          <div className="mt-4 border-t border-garis pt-3">
            <Link href="/kebijakan-privasi" className="block py-1">Kebijakan Privasi</Link>
            <Link href="/ketentuan-pemesanan" className="block py-1">Ketentuan Pemesanan</Link>
            <Link href="/syarat-ketentuan" className="block py-1">Syarat & Ketentuan</Link>
          </div>
        </nav>
        <article className="panel leading-relaxed md:p-9 [&_li]:mb-1.5 [&_p]:max-w-[900px] [&_p]:text-[0.95rem] [&_ul]:max-w-[900px] [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:text-[0.95rem]">
          <h1 className="mb-1">{judul}</h1>
          <p className="hint mt-0">Terakhir diperbarui: {diperbarui}</p>
          <div className="mt-4">{pengantar}</div>
          {bagian.map((b, i) => (
            <section key={b.judul} id={`bagian-${i + 1}`} className="scroll-mt-24">
              <h2 className="mt-7 mb-2 text-xl">{i + 1}. {b.judul}</h2>
              {b.isi}
            </section>
          ))}
        </article>
      </div>
    </main>
  );
}
