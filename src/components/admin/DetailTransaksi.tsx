"use client";
// Tabel detail transaksi di tab Laporan: satu baris per pesanan dalam periode, bisa dicari, difilter, dan dibuka rinciannya.
import { Fragment, useMemo, useState } from "react";
import { rupiah, tanggalJamPendek } from "@/lib/shared/format";
import { jenisPesanan, kelompokTransaksi, sisaTagihan, sudahDibayar, type KelompokTransaksi } from "@/lib/shared/laporan";
import { teksStatusBayar } from "@/lib/shared/pembayaran";
import { ongkirMenyusul } from "@/lib/shared/pengiriman";
import type { Pembayaran, Pesanan } from "@/lib/shared/types";
import { StatusLabel } from "../umum/StatusLabel";

const FILTER: [KelompokTransaksi | "semua", string][] = [
  ["semua", "Semua"],
  ["lunas", "Lunas"],
  ["belum", "Belum lunas"],
  ["batal", "Dibatalkan"],
];

export function DetailTransaksi({ pesanan }: { pesanan: Pesanan[] }) {
  const [cari, setCari] = useState("");
  const [filter, setFilter] = useState<KelompokTransaksi | "semua">("semua");
  const [buka, setBuka] = useState<string | null>(null);

  // Terbaru di atas
  const urut = useMemo(() => [...pesanan].sort((a, b) => +new Date(b.dibuat) - +new Date(a.dibuat)), [pesanan]);
  const jumlah = useMemo(() => {
    const j = { semua: urut.length, lunas: 0, belum: 0, batal: 0 };
    for (const o of urut) j[kelompokTransaksi(o)]++;
    return j;
  }, [urut]);
  const q = cari.trim().toLowerCase();
  const tampil = urut.filter((o) =>
    (filter === "semua" || kelompokTransaksi(o) === filter) &&
    (!q || [o.id, o.pelanggan.nama, o.pelanggan.telepon, ...o.items.map((i) => i.nama)].some((v) => String(v ?? "").toLowerCase().includes(q))),
  );
  const sah = tampil.filter((o) => o.status !== "Dibatalkan");
  const total = { total: sah.reduce((s, o) => s + o.total, 0), dibayar: sah.reduce((s, o) => s + sudahDibayar(o), 0), sisa: sah.reduce((s, o) => s + sisaTagihan(o), 0) };

  return (
    <div className="panel mt-5 p-4 md:p-5 print:break-before-page">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h3 className="m-0 text-sm font-semibold">Detail transaksi <span className="font-normal text-redup">({tampil.length})</span></h3>
        <input type="search" value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari no. pesanan, nama, WA, parfum"
          aria-label="Cari transaksi" className="w-full max-w-xs rounded-full px-4 py-2 text-sm print:hidden" />
      </div>
      <div className="hscroll mb-3 flex gap-2 print:hidden" role="group" aria-label="Filter transaksi">
        {FILTER.map(([k, label]) => (
          <button key={k} type="button" className="chip shrink-0 py-1.5 text-[0.82rem]" aria-pressed={filter === k} onClick={() => setFilter(k)}>
            {label} <span className="text-redup">{jumlah[k]}</span>
          </button>
        ))}
      </div>

      {tampil.length ? (
        <>
        <ul className="m-0 grid list-none gap-2 p-0 md:hidden print:hidden">
          {tampil.map((o) => {
            const terbuka = buka === o.id;
            const batal = o.status === "Dibatalkan";
            return (
              <li key={o.id} className={`rounded-xl bg-white shadow-[inset_0_0_0_1px_var(--color-garis)] ${batal ? "text-redup" : ""}`}>
                <button type="button" aria-expanded={terbuka} onClick={() => setBuka(terbuka ? null : o.id)} className="grid w-full gap-1.5 px-3.5 py-3 text-left text-sm">
                  <span className="flex justify-between gap-2">
                    <b className="text-tinta">{terbuka ? "▾" : "▸"} {o.id}</b>
                    <b className={`tabular-nums ${batal ? "line-through" : ""}`}>{rupiah(o.total)}</b>
                  </span>
                  <span className="flex justify-between gap-2 text-xs text-redup">
                    <span>{o.pelanggan.nama} · {tanggalJamPendek(o.dibuat)}</span>
                    {sisaTagihan(o) > 0 && <span className="font-semibold whitespace-nowrap text-[#8a5a00]">sisa {rupiah(sisaTagihan(o))}</span>}
                  </span>
                  <span className="truncate text-xs">{o.items.map((i) => `${i.nama} ×${i.qty || 1}`).join(", ")}</span>
                  <span className="flex flex-wrap gap-1.5">
                    {o.pembayaran && <StatusLabel bayar status={o.pembayaran.status} teks={teksStatusBayar(o.pembayaran)} />}
                    <StatusLabel status={o.status} />
                  </span>
                </button>
                {terbuka && <div className="px-2 pb-2"><IsiRincian o={o} /></div>}
              </li>
            );
          })}
          <li className="flex justify-between gap-2 px-1 pt-1 text-sm font-semibold">
            <span>Jumlah {sah.length} pesanan</span>
            <span className="text-right tabular-nums">{rupiah(total.total)}<small className="block text-xs font-normal text-redup">masuk {rupiah(total.dibayar)} · sisa {rupiah(total.sisa)}</small></span>
          </li>
        </ul>
        <div className="-mx-4 hidden overflow-x-auto md:-mx-5 md:block print:block">
          <table className="w-full min-w-[860px] border-collapse text-sm tabular-nums">
            <thead>
              <tr className="border-b border-garis text-left text-xs text-redup">
                <th className="py-2 pr-2 pl-4 font-medium md:pl-5">Tanggal</th>
                <th className="px-2 py-2 font-medium">No. pesanan</th>
                <th className="px-2 py-2 font-medium">Pelanggan</th>
                <th className="px-2 py-2 font-medium">Item</th>
                <th className="px-2 py-2 text-right font-medium">Total</th>
                <th className="px-2 py-2 text-right font-medium">Dibayar</th>
                <th className="px-2 py-2 text-right font-medium">Sisa</th>
                <th className="px-2 py-2 font-medium">Pembayaran</th>
                <th className="py-2 pr-4 pl-2 font-medium md:pr-5">Pesanan</th>
              </tr>
            </thead>
            <tbody>
              {tampil.map((o) => {
                const batal = o.status === "Dibatalkan";
                const botol = o.items.reduce((s, i) => s + (i.qty || 1), 0);
                const terbuka = buka === o.id;
                return (
                  <Fragment key={o.id}>
                    <tr className={`cursor-pointer border-b border-garis align-top hover:bg-panel ${batal ? "text-redup" : ""} ${terbuka ? "bg-panel" : ""}`}
                      onClick={() => setBuka(terbuka ? null : o.id)}>
                      <td className="py-2.5 pr-2 pl-4 whitespace-nowrap md:pl-5">{tanggalJamPendek(o.dibuat)}</td>
                      <td className="px-2 py-2.5">
                        <button type="button" aria-expanded={terbuka} className="font-semibold whitespace-nowrap text-tinta underline-offset-2 hover:underline">
                          {terbuka ? "▾" : "▸"} {o.id}
                        </button>
                      </td>
                      <td className="px-2 py-2.5">{o.pelanggan.nama}<small className="block text-xs text-redup">{o.pelanggan.telepon}</small></td>
                      <td className="max-w-[220px] px-2 py-2.5">
                        <span className="line-clamp-2">{o.items.map((i) => i.nama).join(", ")}</span>
                        <small className="block text-xs text-redup">{botol} botol · {jenisPesanan(o)}</small>
                      </td>
                      <td className={`px-2 py-2.5 text-right whitespace-nowrap ${batal ? "line-through" : ""}`}>{rupiah(o.total)}</td>
                      <td className="px-2 py-2.5 text-right whitespace-nowrap">{rupiah(sudahDibayar(o))}</td>
                      <td className={`px-2 py-2.5 text-right whitespace-nowrap ${sisaTagihan(o) ? "font-semibold text-[#8a5a00]" : ""}`}>{rupiah(sisaTagihan(o))}</td>
                      <td className="px-2 py-2.5">{o.pembayaran ? <StatusLabel bayar status={o.pembayaran.status} teks={teksStatusBayar(o.pembayaran)} /> : "-"}</td>
                      <td className="py-2.5 pr-4 pl-2 md:pr-5"><StatusLabel status={o.status} /></td>
                    </tr>
                    {terbuka && <Rincian o={o} />}
                  </Fragment>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="text-sm font-semibold">
                <td colSpan={4} className="py-2.5 pr-2 pl-4 md:pl-5">Jumlah {sah.length} pesanan{tampil.length > sah.length && <span className="font-normal text-redup"> (tanpa yang dibatalkan)</span>}</td>
                <td className="px-2 py-2.5 text-right whitespace-nowrap">{rupiah(total.total)}</td>
                <td className="px-2 py-2.5 text-right whitespace-nowrap">{rupiah(total.dibayar)}</td>
                <td className="px-2 py-2.5 text-right whitespace-nowrap">{rupiah(total.sisa)}</td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          </table>
        </div>
        </>
      ) : (
        <p className="hint m-0 py-4 text-center">Tidak ada transaksi yang cocok.</p>
      )}
    </div>
  );
}

/** Baris rincian di tabel (layar lebar). */
function Rincian({ o }: { o: Pesanan }) {
  return (
    <tr className="border-b border-garis bg-panel">
      <td colSpan={9} className="px-4 pt-1 pb-4 md:px-5"><IsiRincian o={o} /></td>
    </tr>
  );
}

/** Rincian satu pesanan: item, pengiriman, dan alur pembayaran. */
function IsiRincian({ o }: { o: Pesanan }) {
  const pb = o.pembayaran;
  const p = o.pengiriman;
  const potongan = pb?.potongan?.nilai ?? 0;
  const langkah = pb ? langkahBayar(pb) : [];
  return (
        <div className="grid gap-4 rounded-xl bg-white p-4 shadow-[inset_0_0_0_1px_var(--color-garis)] md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <h4 className="mb-2 text-xs font-semibold tracking-wide text-redup uppercase">Item</h4>
            <ul className="m-0 grid list-none gap-1.5 p-0">
              {o.items.map((i, n) => (
                <li key={n} className="flex justify-between gap-3">
                  <span>{i.nama} <small className="text-redup">{i.ukuran} ml{i.konsentrasi ? ` · ${i.konsentrasi}` : ""} · {i.tipe === "custom" ? "custom" : "katalog"} × {i.qty || 1}</small></span>
                  <span className="whitespace-nowrap">{rupiah(i.subtotal ?? i.harga * (i.qty || 1))}</span>
                </li>
              ))}
              <li className="mt-1 flex justify-between gap-3 border-t border-garis pt-1.5 text-redup"><span>Subtotal</span><span>{rupiah(o.subtotal)}</span></li>
              {potongan > 0 && <li className="flex justify-between gap-3 text-redup"><span>Potongan ({pb!.potongan!.kode})</span><span>−{rupiah(potongan)}</span></li>}
              {Boolean(pb?.biaya) && <li className="flex justify-between gap-3 text-redup"><span>Biaya {pb!.nama}</span><span>{rupiah(pb!.biaya)}</span></li>}
              <li className="flex justify-between gap-3 text-redup"><span>Ongkir</span><span>{ongkirMenyusul(p) ? "dikonfirmasi admin" : rupiah(p?.ongkir)}</span></li>
              <li className="flex justify-between gap-3 font-semibold"><span>Total</span><span>{rupiah(o.total)}</span></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-2 text-xs font-semibold tracking-wide text-redup uppercase">Pengiriman</h4>
            <p className="m-0">{p?.kurir || "-"}{p?.wilayah ? ` · ${p.wilayah}` : ""}</p>
            <p className="m-0 mt-1 text-redup">{o.pelanggan.alamat}</p>
            {o.pelanggan.catatan && <p className="m-0 mt-1 text-xs text-redup">Catatan: {o.pelanggan.catatan}</p>}
          </div>
          <div>
            <h4 className="mb-2 text-xs font-semibold tracking-wide text-redup uppercase">Pembayaran{pb ? ` · ${pb.nama}` : ""}</h4>
            {pb ? (
              <ol className="m-0 grid list-none gap-1 p-0 text-[0.82rem]">
                {langkah.map(({ teks, waktu, selesai }) => (
                  <li key={teks} className={selesai ? "" : "text-redup"}>
                    {selesai ? "✓" : "○"} {teks}{waktu && <small className="block pl-4 text-xs text-redup">{tanggalJamPendek(waktu)}</small>}
                  </li>
                ))}
              </ol>
            ) : <p className="m-0 text-redup">-</p>}
            {pb?.alasanTolak && <p className="m-0 mt-1 text-xs text-bahaya">Ditolak: {pb.alasanTolak}</p>}
          </div>
        </div>
  );
}

const URUTAN_BAYAR: Record<string, number> = { "Menunggu DP": 0, "Verifikasi DP": 1, "DP diterima": 2, "Verifikasi pelunasan": 3, Lunas: 4 };

/** Tahapan pembayaran; tahap dianggap selesai bila ada waktunya atau statusnya sudah melewatinya. */
function langkahBayar(pb: Pembayaran) {
  const maju = URUTAN_BAYAR[pb.status] ?? 0;
  if (pb.sisa <= 0) {
    return [
      { teks: `Bukti bayar ${rupiah(pb.dp)} diunggah`, waktu: pb.dpDiunggah, selesai: Boolean(pb.dpDiunggah) || maju >= 1 },
      { teks: "Pembayaran diterima (lunas)", waktu: pb.dpDiterima || pb.lunasPada, selesai: maju >= 2 },
    ];
  }
  const list = [
    { teks: `Bukti DP ${rupiah(pb.dp)} diunggah`, waktu: pb.dpDiunggah, selesai: Boolean(pb.dpDiunggah) || maju >= 1 },
    { teks: "DP diterima", waktu: pb.dpDiterima, selesai: maju >= 2 },
    { teks: `Bukti pelunasan ${rupiah(pb.sisa)} diunggah`, waktu: pb.pelunasanDiunggah, selesai: Boolean(pb.pelunasanDiunggah) || maju >= 3 },
    { teks: "Lunas", waktu: pb.lunasPada, selesai: maju >= 4 },
  ];
  // Dilunasi tanpa unggah bukti (mis. ditandai lunas oleh admin): lewati tahap unggah pelunasan
  return maju >= 4 && !pb.pelunasanDiunggah ? list.filter((_, i) => i !== 2) : list;
}
