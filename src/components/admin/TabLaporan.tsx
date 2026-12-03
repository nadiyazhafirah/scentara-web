"use client";
// Tab Laporan: penjualan per periode, grafik omzet, parfum terlaris, detail transaksi, dan unduh CSV/cetak PDF.
import { useEffect, useMemo, useRef, useState } from "react";
import { rupiah, tanggal } from "@/lib/shared/format";
import { buatLaporan, csvLaporan, daftarMetode, isoTanggal, rentangPeriode, type JenisPeriode, type Laporan, type Periode } from "@/lib/shared/laporan";
import { METODE_BAYAR } from "@/lib/shared/pengiriman";
import { Ikon } from "../umum/Ikon";
import type { Pesanan } from "@/lib/shared/types";
import { DetailTransaksi } from "./DetailTransaksi";

const PILIHAN: [JenisPeriode, string][] = [
  ["hari", "Hari ini"],
  ["7", "7 hari"],
  ["30", "30 hari"],
  ["bulan", "Bulan ini"],
  ["semua", "Semua"],
];

/** Rupiah ringkas untuk sumbu grafik, mis. 1,2 jt. */
const singkat = (n: number) =>
  n >= 1e6 ? `${(n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt` : n >= 1e3 ? `${Math.round(n / 1e3)} rb` : String(n);

export function TabLaporan({ orders }: { orders: Pesanan[] }) {
  const [periode, setPeriode] = useState<Periode>({ jenis: "30" });
  const l = useMemo(() => buatLaporan(orders, periode), [orders, periode]);
  // Isian filter (baru berlaku setelah "Terapkan filter")
  const awal = rentangPeriode({ jenis: "30" }, orders);
  const [isian, setIsian] = useState({ dari: isoTanggal(awal.mulai), sampai: isoTanggal(new Date(+awal.akhir - 1)), metode: "" });
  const metodeList = useMemo(() => daftarMetode(orders, METODE_BAYAR), [orders]);

  /** Tombol cepat (Hari ini, 7 hari, ...): isi tanggal sesuai rentangnya lalu langsung terapkan. */
  function pilihCepat(jenis: JenisPeriode) {
    const r = rentangPeriode({ jenis }, orders);
    setIsian((x) => ({ ...x, dari: isoTanggal(r.mulai), sampai: isoTanggal(new Date(+r.akhir - 1)) }));
    setPeriode({ jenis, metode: isian.metode || undefined });
  }
  function terapkan(e: React.FormEvent) {
    e.preventDefault();
    setPeriode({ jenis: "rentang", dari: isian.dari, sampai: isian.sampai, metode: isian.metode || undefined });
  }
  const namaMetode = metodeList.find((m) => m.id === periode.metode)?.nama;
  const akhirTampil = new Date(+l.akhir - 1);
  const judulPeriode = `${tanggal(l.mulai.toISOString())}${l.akhir.getTime() - l.mulai.getTime() > 864e5 ? ` – ${tanggal(akhirTampil.toISOString())}` : ""}`;

  function unduh() {
    const blob = new Blob([csvLaporan(l)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `laporan-scentara-${l.mulai.toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  return (
    <section className="laporan">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="hscroll flex gap-2" role="group" aria-label="Periode laporan">
          {PILIHAN.map(([k, label]) => (
            <button key={k} type="button" className="chip shrink-0" aria-pressed={periode.jenis === k} onClick={() => pilihCepat(k)}>
              {label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn btn-ghost btn-kecil" onClick={() => window.print()}>Cetak / PDF</button>
          <button type="button" className="btn btn-kecil" onClick={unduh} disabled={!l.pesanan.length}>Unduh Excel (CSV)</button>
        </div>
      </div>
      <form onSubmit={terapkan} className="panel mb-5 flex flex-wrap items-end gap-3 p-4 md:p-5 print:hidden">
        <label className="grid min-w-[150px] flex-1 gap-1.5 text-[0.7rem] font-semibold tracking-[0.06em] text-redup uppercase sm:flex-none">Dari tanggal
          <input type="date" required value={isian.dari} max={isian.sampai || undefined} onChange={(e) => setIsian({ ...isian, dari: e.target.value })} className="text-sm font-normal tracking-normal text-tinta normal-case" />
        </label>
        <label className="grid min-w-[150px] flex-1 gap-1.5 text-[0.7rem] font-semibold tracking-[0.06em] text-redup uppercase sm:flex-none">Sampai tanggal
          <input type="date" required value={isian.sampai} min={isian.dari || undefined} onChange={(e) => setIsian({ ...isian, sampai: e.target.value })} className="text-sm font-normal tracking-normal text-tinta normal-case" />
        </label>
        <label className="grid min-w-[180px] flex-1 gap-1.5 text-[0.7rem] font-semibold tracking-[0.06em] text-redup uppercase sm:flex-none">Metode pembayaran
          <select value={isian.metode} onChange={(e) => setIsian({ ...isian, metode: e.target.value })} className="text-sm font-normal tracking-normal text-tinta normal-case">
            <option value="">Semua metode</option>
            {metodeList.map((m) => <option key={m.id} value={m.id}>{m.nama}</option>)}
          </select>
        </label>
        <button type="submit" className="btn w-full gap-2 sm:w-auto"><Ikon nama="segarkan" ukuran={18} /> Terapkan filter</button>
      </form>

      <h2 className="mb-1 text-lg font-semibold">Laporan penjualan</h2>
      <p className="hint mb-4">{judulPeriode}{namaMetode ? ` · ${namaMetode}` : ""} · pesanan yang dibatalkan tidak dihitung</p>

      <div className="mb-5 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        <Angka label="Omzet" nilai={rupiah(l.omzet)} catatan={`${l.sah.length} pesanan`} />
        <Angka label="Uang masuk" nilai={rupiah(l.uangMasuk)} catatan="DP dan pelunasan yang sudah diterima" />
        <Angka label="Belum dibayar" nilai={rupiah(l.belumDibayar)} catatan="Sisa DP / pelunasan" />
        <Angka label="Rata-rata per pesanan" nilai={rupiah(l.rataRata)} catatan={`${l.botol} botol terjual · ${l.batal} batal`} />
      </div>

      {l.pesanan.length ? (
        <>
          <div className="panel mb-5 p-4 md:p-5">
            <h3 className="mb-3 text-sm font-semibold">Omzet per {l.perBulan ? "bulan" : "hari"}</h3>
            <Grafik l={l} />
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="panel p-4 md:p-5">
              <h3 className="mb-3 text-sm font-semibold">Parfum katalog terlaris</h3>
              {l.terlaris.length ? <Batang baris={l.terlaris.map((r) => ({ label: r.nama, qty: r.qty, ket: rupiah(r.omzet) }))} /> : <p className="hint">Belum ada parfum katalog yang terjual.</p>}
            </div>
            <div className="panel p-4 md:p-5">
              <h3 className="mb-3 text-sm font-semibold">Katalog dan racikan custom</h3>
              <Batang baris={[
                { label: "Parfum katalog", qty: l.katalog.qty, ket: rupiah(l.katalog.omzet) },
                { label: "Racikan custom", qty: l.custom.qty, ket: rupiah(l.custom.omzet) },
              ]} />
              <h3 className="mt-5 mb-3 text-sm font-semibold">Botol per ukuran</h3>
              <Batang baris={l.perUkuran.map((u) => ({ label: `${u.ukuran} ml`, qty: u.qty }))} />
            </div>
          </div>
          <DetailTransaksi pesanan={l.pesanan} />
        </>
      ) : (
        <p className="panel p-6 text-center text-redup">Belum ada pesanan pada periode ini.</p>
      )}
    </section>
  );
}

function Angka({ label, nilai, catatan }: { label: string; nilai: string; catatan: string }) {
  return (
    <div className="rounded-kartu bg-white px-4 py-3.5 shadow-lembut">
      <small className="block text-xs text-redup">{label}</small>
      <b className="block text-xl tabular-nums">{nilai}</b>
      <small className="mt-0.5 block text-[0.7rem] text-redup">{catatan}</small>
    </div>
  );
}

/** Batang mendatar dengan label dan angka langsung di sampingnya. */
function Batang({ baris }: { baris: { label: string; qty: number; ket?: string }[] }) {
  const maks = Math.max(1, ...baris.map((b) => b.qty));
  return (
    <ul className="grid gap-2.5">
      {baris.map((b) => (
        <li key={b.label} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 text-sm">
          <span className="truncate" title={b.label}>{b.label}</span>
          <span className="h-2.5 rounded-full bg-panel">
            <span className="block h-full rounded-full bg-ungu" style={{ width: `${(b.qty / maks) * 100}%` }} />
          </span>
          <span className="text-right tabular-nums">{b.qty} botol{b.ket && <small className="block text-[0.7rem] text-redup">{b.ket}</small>}</span>
        </li>
      ))}
    </ul>
  );
}

/** Grafik batang omzet. Arahkan kursor (atau ketuk) ke batang untuk melihat angkanya. */
function Grafik({ l }: { l: Laporan }) {
  const [aktif, setAktif] = useState<number | null>(null);
  // Lebar mengikuti wadah supaya teks sumbu tidak ikut membesar/mengecil
  const wadah = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(720);
  useEffect(() => {
    const el = wadah.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.max(260, el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = 220, kiri = 48, bawah = 26, atas = 10;
  const data = l.grafik;
  const maks = Math.max(1, ...data.map((d) => d.omzet));
  // Skala sumbu dibulatkan ke angka yang enak dibaca
  const langkah = Math.pow(10, Math.floor(Math.log10(maks)));
  const puncak = Math.ceil(maks / langkah) * langkah;
  const lebar = (W - kiri) / data.length;
  const tinggi = (v: number) => ((H - bawah - atas) * v) / puncak;
  const tiapLabel = Math.max(1, Math.ceil(data.length / Math.max(3, Math.floor(W / 90))));
  const t = aktif === null ? null : data[aktif];
  return (
    <div ref={wadah} className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block max-w-full" role="img" aria-label={`Grafik omzet per ${l.perBulan ? "bulan" : "hari"}, tertinggi ${rupiah(maks)}`} onMouseLeave={() => setAktif(null)}>
        {[0, 0.5, 1].map((f) => {
          const y = H - bawah - tinggi(puncak * f);
          return (
            <g key={f}>
              <line x1={kiri} x2={W} y1={y} y2={y} stroke="#ebe2f3" strokeWidth={1} />
              <text x={kiri - 8} y={y + 4} textAnchor="end" fontSize={11} fill="#887f93">{singkat(puncak * f)}</text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const x = kiri + i * lebar;
          const h = tinggi(d.omzet);
          const w = Math.max(2, Math.min(28, lebar - 2));
          const xb = x + (lebar - w) / 2 - 1;
          const y = H - bawah - h;
          const r = Math.min(4, w / 2, h);
          return (
            <g key={d.kunci} onMouseEnter={() => setAktif(i)} onClick={() => setAktif(i)}>
              <rect x={x} y={atas} width={lebar} height={H - bawah - atas} fill="transparent" />
              {h > 0 && (
                <path d={`M${xb + 1},${H - bawah} V${y + r} Q${xb + 1},${y} ${xb + 1 + r},${y} H${xb + 1 + w - r} Q${xb + 1 + w},${y} ${xb + 1 + w},${y + r} V${H - bawah} Z`}
                  fill="#9a6fc8" opacity={aktif === null || aktif === i ? 1 : 0.45} />
              )}
              {i % tiapLabel === 0 && <text x={x + lebar / 2} y={H - 8} textAnchor="middle" fontSize={11} fill="#887f93">{d.label}</text>}
            </g>
          );
        })}
        <line x1={kiri} x2={W} y1={H - bawah} y2={H - bawah} stroke="#d9cde6" strokeWidth={1} />
      </svg>
      {t && aktif !== null && (
        <div className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-xl bg-tinta px-3 py-2 text-xs whitespace-nowrap text-white shadow-angkat"
          style={{ left: `${Math.min(80, Math.max(20, ((kiri + (aktif + 0.5) * lebar) / W) * 100))}%` }}>
          <b className="block">{t.label}</b>
          {rupiah(t.omzet)} · {t.pesanan} pesanan
        </div>
      )}
      <table className="sr-only">
        <caption>Omzet per {l.perBulan ? "bulan" : "hari"}</caption>
        <tbody>{data.map((d) => <tr key={d.kunci}><td>{d.label}</td><td>{rupiah(d.omzet)}</td><td>{d.pesanan} pesanan</td></tr>)}</tbody>
      </table>
    </div>
  );
}
