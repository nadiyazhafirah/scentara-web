"use client";
// Pilih bahan aroma (maks. 8) lalu atur kadarnya; total semua bahan maksimal 100%.
import { useEffect, useRef, useState } from "react";
import { toast } from "@/lib/client/toast";
import { deskripsiBahan } from "@/lib/shared/kamus-bahan";
import { angkaMl, namaKadar } from "@/lib/shared/opsi";
import type { Bahan, BahanDipilih, Lapisan } from "@/lib/shared/types";
import { JUDUL_LAPISAN } from "./data-racik";

const AWAL = 6; // chip per lapisan sebelum "Tampilkan semua"

interface Props {
  daftar: Bahan[];
  batas: number;
  pilihan: BahanDipilih[];
  onUbah: (list: BahanDipilih[]) => void;
  /** Isi bibit parfum di botol yang dipilih (ukuran × kadar minyak jenis), untuk menampilkan ml tiap bahan. */
  bibit?: { ml: number; ukuran: number; jenis: string; persen: number };
}

export function PilihBahan({ daftar, batas, pilihan, onUbah, bibit }: Props) {
  const total = pilihan.reduce((t, b) => t + b.persen, 0);
  const info = (id: string) => daftar.find((x) => x.id === id);
  const sudahDiperingatkan = useRef(false);
  const [terbuka, setTerbuka] = useState<Partial<Record<Lapisan, boolean>>>({});
  // Tooltip keterangan aroma (mouse & keyboard). Posisinya fixed di layar dan dijaga tidak keluar tepi.
  const [sorot, setSorot] = useState<{ id: string; x: number; y: number; atas: boolean } | null>(null);
  // Layar sentuh tidak punya hover: keterangan bahan yang terakhir diketuk tampil di bawah daftar
  const [diketuk, setDiketuk] = useState<string | null>(null);

  const tampilkan = (id: string, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const tepi = Math.min(130, window.innerWidth / 2);
    const atas = r.top > 120;
    setSorot({ id, x: Math.min(Math.max(r.left + r.width / 2, tepi), window.innerWidth - tepi), y: atas ? r.top - 8 : r.bottom + 8, atas });
  };
  const sembunyikan = (id: string) => setSorot((s) => (s?.id === id ? null : s));

  // Tooltip fixed akan tertinggal saat halaman digulir, jadi tutup saja
  useEffect(() => {
    if (!sorot) return;
    const tutup = () => setSorot(null);
    window.addEventListener("scroll", tutup, { passive: true, capture: true });
    window.addEventListener("resize", tutup);
    return () => {
      window.removeEventListener("scroll", tutup, { capture: true });
      window.removeEventListener("resize", tutup);
    };
  }, [sorot]);

  const bahanSorot = sorot && info(sorot.id);
  const bahanDiketuk = diketuk ? info(diketuk) : undefined;

  const ketuk = (id: string) => {
    if (pilihan.some((b) => b.id === id)) return onUbah(pilihan.filter((b) => b.id !== id));
    if (pilihan.length >= 8) return toast("Maksimal 8 bahan");
    if (total >= batas) return toast("Total kadar sudah 100%. Kurangi bahan lain dulu.");
    onUbah([...pilihan, { id, persen: Math.min(10, batas - total) }]);
  };
  const geser = (id: string, nilai: number) => {
    const b = pilihan.find((x) => x.id === id)!;
    const maks = batas - (total - b.persen); // total semua bahan tidak boleh lebih dari 100%
    if (nilai > maks) {
      nilai = maks;
      if (!sudahDiperingatkan.current) toast("Total kadar maksimal 100%");
      sudahDiperingatkan.current = true;
    } else sudahDiperingatkan.current = false;
    onUbah(pilihan.map((x) => (x.id === id ? { ...x, persen: nilai } : x)));
  };

  return (
    <>
      <div className="mb-3.5 grid gap-3.5">
        {(Object.keys(JUDUL_LAPISAN) as Lapisan[]).map((lap) => (
          <div key={lap} className="flex flex-wrap items-center gap-1.5">
            <span className="mb-0.5 w-full text-[0.7rem] font-semibold tracking-[0.08em] text-redup uppercase">{JUDUL_LAPISAN[lap]}</span>
            {(() => {
              const semua = daftar.filter((b) => b.lapisan === lap);
              // Ringkas: bahan pertama tiap lapisan + bahan terpilih yang letaknya di bawah
              const tampil = terbuka[lap] ? semua : semua.filter((b, i) => i < AWAL || pilihan.some((x) => x.id === b.id));
              const sisa = semua.length - tampil.length;
              return <>{tampil.map((b) => {
              const on = pilihan.some((x) => x.id === b.id);
              return (
                <button key={b.id} type="button" aria-pressed={on}
                  aria-describedby={sorot?.id === b.id ? "tooltip-bahan" : undefined}
                  onClick={() => { setDiketuk(b.id); ketuk(b.id); }}
                  onPointerEnter={(e) => e.pointerType === "mouse" && tampilkan(b.id, e.currentTarget)}
                  onPointerLeave={(e) => e.pointerType === "mouse" && sembunyikan(b.id)}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && tampilkan(b.id, e.currentTarget)}
                  onBlur={() => sembunyikan(b.id)}
                  className="chip chip-tinta py-1.5 pr-3 pl-2 text-[0.82rem] hover:-translate-y-px">
                  <span className={`dot ${on ? "ring-[1.5px] ring-white" : ""}`} style={{ background: b.warna }} />
                  {b.nama}
                </button>
              );
            })}
              {(sisa > 0 || terbuka[lap]) && semua.length > AWAL && (
                <button type="button" aria-expanded={Boolean(terbuka[lap])} onClick={() => setTerbuka({ ...terbuka, [lap]: !terbuka[lap] })}
                  className="chip border-dashed bg-transparent py-1.5 text-[0.82rem] font-medium text-tinta hover:border-tinta">
                  {terbuka[lap] ? "Tampilkan sedikit ▴" : `Tampilkan semua (+${sisa}) ▾`}
                </button>
              )}
              </>;
            })()}
          </div>
        ))}
        <p className="info-bahan-sentuh" aria-hidden="true">
          {bahanDiketuk ? (
            <><b>{bahanDiketuk.nama}</b> · {deskripsiBahan(bahanDiketuk.nama) ?? JUDUL_LAPISAN[bahanDiketuk.lapisan]}</>
          ) : (
            <span className="hint">Ketuk bahan untuk melihat karakter aromanya</span>
          )}
        </p>
      </div>

      {sorot && bahanSorot && (
        <div id="tooltip-bahan" role="tooltip" className={`tooltip-bahan ${sorot.atas ? "di-atas" : ""}`}
          style={{ left: sorot.x, top: sorot.y, "--c": bahanSorot.warna } as React.CSSProperties}>
          <b>{bahanSorot.nama}</b>
          <small>{JUDUL_LAPISAN[bahanSorot.lapisan]}</small>
          {deskripsiBahan(bahanSorot.nama) && <span>{deskripsiBahan(bahanSorot.nama)}</span>}
        </div>
      )}

      {pilihan.length ? (
        <div className="grid gap-2">
          {pilihan.map((b) => {
            const x = info(b.id);
            if (!x) return null;
            return (
              <div key={b.id} style={{ "--warna": x.warna } as React.CSSProperties}
                className="relative grid grid-cols-[1fr_96px_24px] items-center gap-3 overflow-hidden rounded-xl bg-panel py-2.5 pr-3 pl-[18px] before:absolute before:inset-y-0 before:left-0 before:w-1.5 before:bg-(--warna) sm:grid-cols-[minmax(90px,1fr)_2fr_96px_28px]">
                <div><b>{x.nama}</b><small className="block text-xs text-redup">{x.lapisan} note</small></div>
                <input type="range" min={1} max={100} step={1} value={b.persen} aria-label={`Kadar ${x.nama} dalam persen`}
                  onChange={(e) => geser(b.id, Number(e.target.value))} className="rentang col-span-full row-start-2 sm:col-span-1 sm:row-start-auto" />
                <div className="text-right text-sm"><b>{b.persen}%</b>{bibit && <span className="text-xs text-redup"> · ±{angkaMl((bibit.ml * b.persen) / 100)} ml</span>}<small className="block text-xs text-redup">{namaKadar(b.persen)}</small></div>
                <button type="button" aria-label={`Hapus ${x.nama}`} onClick={() => ketuk(b.id)} className="text-xl leading-none text-redup hover:text-tinta">×</button>
              </div>
            );
          })}
          <div className="grid gap-1.5 rounded-xl bg-white px-3 py-2.5 shadow-[inset_0_0_0_1px_var(--color-garis)]">
            <div className="flex justify-between gap-2 text-sm">
              <b>Total kadar</b>
              <span className={total >= batas ? "text-[#c0392b]" : ""}><b>{total}%</b> dari {batas}%</span>
            </div>
            <div className="flex h-2.5 overflow-hidden rounded-full bg-garis">
              {pilihan.map((b) => <i key={b.id} className="block h-full transition-[width]" style={{ width: `${b.persen}%`, background: info(b.id)?.warna }} title={`${info(b.id)?.nama} ${b.persen}%`} />)}
            </div>
            <small className="hint">{total >= batas ? "Sudah 100%. Kurangi kadar bahan lain jika ingin menambah." : `Sisa ${batas - total}% akan dilengkapi AI agar aroma seimbang.`}</small>
            {bibit && (
              <small className="hint border-t border-dashed border-garis pt-1.5">
                Persen = porsi tiap bahan di dalam bibit parfum. Untuk botol {bibit.ukuran} ml {bibit.jenis} ({bibit.persen}%): <b>{angkaMl(bibit.ml)} ml bibit</b> + {angkaMl(bibit.ukuran - bibit.ml)} ml alkohol.
              </small>
            )}
          </div>
        </div>
      ) : (
        <p className="hint m-0 rounded-xl bg-panel px-4 py-3.5 text-center">Belum ada bahan dipilih. Pilih misalnya Vanila atau Oud di atas, atau cukup ceritakan suasananya.</p>
      )}
    </>
  );
}
