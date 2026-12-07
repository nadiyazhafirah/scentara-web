"use client";
// Halaman Pesanan saya (khusus akun yang sudah masuk): daftar pesanan dengan filter, atau rincian satu pesanan (?id=).
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { GalatApi, api, pesanGalat } from "@/lib/client/api";
import { rupiah, tanggal, tanggalJam } from "@/lib/shared/format";
import type { HasilLacak, Opsi, Pelanggan, PesananAkun } from "@/lib/shared/types";
import { ModalMasuk } from "@/components/akun/ModalMasuk";
import { BotolGambar } from "@/components/umum/BotolGambar";
import { Ikon } from "@/components/umum/Ikon";
import { StatusLabel } from "@/components/umum/StatusLabel";
import { RincianPesanan } from "./RincianPesanan";

const BELUM_BAYAR = ["Menunggu DP", "Verifikasi DP"];
const FILTER: { id: string; label: string; cocok: (o: PesananAkun) => boolean }[] = [
  { id: "semua", label: "Semua", cocok: () => true },
  { id: "bayar", label: "Belum bayar", cocok: (o) => o.status === "Menunggu konfirmasi" && BELUM_BAYAR.includes(o.pembayaran ?? "") },
  { id: "proses", label: "Diproses", cocok: (o) => o.status === "Dikonfirmasi" || o.status === "Sedang diracik" || (o.status === "Menunggu konfirmasi" && !BELUM_BAYAR.includes(o.pembayaran ?? "")) },
  { id: "kirim", label: "Dikirim", cocok: (o) => o.status === "Dikirim" },
  { id: "selesai", label: "Selesai", cocok: (o) => o.status === "Selesai" },
  { id: "batal", label: "Dibatalkan", cocok: (o) => o.status === "Dibatalkan" },
];

type Rincian = HasilLacak & { penerima: Pelanggan };

export function PesananSaya({ opsi, idPesanan }: { opsi: Opsi; idPesanan: string }) {
  const [keluar, setKeluar] = useState(false);
  const [galat, setGalat] = useState("");
  const [daftar, setDaftar] = useState<PesananAkun[] | null>(null);
  const [rinci, setRinci] = useState<Rincian | null>(null);
  const [filter, setFilter] = useState("semua");
  const [modal, setModal] = useState(true);

  const muat = useCallback(async () => {
    setGalat("");
    try {
      if (idPesanan) setRinci(await api<Rincian>(`/api/akun/pesanan/${encodeURIComponent(idPesanan)}`));
      else setDaftar((await api<{ pesanan: PesananAkun[] }>("/api/akun")).pesanan);
      setKeluar(false);
    } catch (e) {
      if (e instanceof GalatApi && e.status === 401) setKeluar(true);
      else setGalat(pesanGalat(e, "Pesanan belum bisa dimuat."));
    }
  }, [idPesanan]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- memuat data dari API saat komponen tampil
  useEffect(() => { muat(); }, [muat]);

  if (keluar)
    return (
      <main className="wrap pt-7 pb-14">
        <h1>Pesanan saya</h1>
        <section className="panel mx-auto max-w-[480px] text-center">
          <p className="mt-0">Masuk ke akunmu untuk melihat semua pesanan dan statusnya.</p>
          <button type="button" className="btn" onClick={() => setModal(true)}>Masuk atau daftar</button>
        </section>
        {modal && <ModalMasuk judul="Masuk untuk melihat pesanan" ket="Semua pesanan dari akunmu tersimpan di sini."
          onTutup={() => setModal(false)} onBerhasil={() => location.reload()} />}
      </main>
    );

  if (idPesanan)
    return (
      <main className="wrap pt-6 pb-14">
        <Link href="/pesanan" className="inline-flex items-center gap-1.5 text-sm text-redup no-underline hover:text-tinta">
          <Ikon nama="kembali" ukuran={16} /> Semua pesanan
        </Link>
        {galat && <p className="form-err mt-4" role="alert">{galat}</p>}
        {!rinci && !galat && <p className="hint mt-4"><span className="spinner" /> Memuat pesanan…</p>}
        {rinci && (
          <>
            <div className="mt-3 mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="m-0">Pesanan {rinci.id}</h1>
                <p className="hint m-0">Dipesan {tanggalJam(rinci.dibuat)}</p>
              </div>
              <StatusLabel status={rinci.status} />
            </div>
            <RincianPesanan o={rinci} opsi={opsi} penerima={rinci.penerima} onSegarkan={muat} />
          </>
        )}
      </main>
    );

  const tampil = (daftar ?? []).filter(FILTER.find((f) => f.id === filter)!.cocok);
  return (
    <main className="wrap pt-7 pb-14">
      <h1 className="mb-1">Pesanan saya</h1>
      <p className="hint mt-0 mb-5">Semua pesanan dari akunmu. Ketuk pesanan untuk melihat rincian, membayar, dan melacak statusnya.</p>
      {galat && <p className="form-err" role="alert">{galat}</p>}
      {!daftar && !galat && <p className="hint"><span className="spinner" /> Memuat pesanan…</p>}
      {daftar && (
        <>
          <div className="mb-4 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Saring pesanan">
            {FILTER.map((f) => {
              const n = daftar.filter(f.cocok).length;
              if (f.id !== "semua" && !n) return null;
              return (
                <button key={f.id} type="button" role="tab" aria-selected={filter === f.id} onClick={() => setFilter(f.id)}
                  data-on={filter === f.id} className="chip shrink-0">{f.label} <span className="opacity-60">{n}</span></button>
              );
            })}
          </div>
          {!tampil.length ? (
            <div className="empty">
              Belum ada pesanan{filter === "semua" ? "" : " di sini"}.
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <Link className="btn btn-kecil" href="/koleksi">Belanja koleksi</Link>
                <Link className="btn btn-ghost btn-kecil" href="/racik">Racik sendiri</Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-3">
              {tampil.map((o) => {
                const belumBayar = FILTER[1].cocok(o);
                return (
                  <Link key={o.id} href={`/pesanan?id=${encodeURIComponent(o.id)}`}
                    className="grid grid-cols-[auto_1fr] items-center gap-3.5 rounded-kartu bg-white p-3.5 text-tinta no-underline shadow-lembut transition hover:-translate-y-0.5 md:grid-cols-[auto_1fr_auto]">
                    <span className="flex -space-x-5">
                      {o.items.slice(0, 3).map((i, n) => (
                        <span key={n} className="h-16 w-12 overflow-hidden rounded-xl border-2 border-white bg-panel">
                          <BotolGambar botol={{ ...i.botol, nama: "" }} w={120} h={160} />
                        </span>
                      ))}
                    </span>
                    <span className="min-w-0">
                      <b>{o.id}</b>
                      <small className="block text-redup">{tanggal(o.dibuat)} · {o.jumlah} botol</small>
                      <small className="block truncate text-redup">{o.items.slice(0, 3).map((i) => i.nama).join(", ")}</small>
                    </span>
                    <span className="col-span-full flex items-center justify-between gap-2 md:col-span-1 md:flex-col md:items-end">
                      {belumBayar ? <span className="status st-wait">Belum bayar</span> : <StatusLabel status={o.status} />}
                      <b>{rupiah(o.total)}</b>
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}
    </main>
  );
}
