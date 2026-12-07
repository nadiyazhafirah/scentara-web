"use client";
// Rincian pemesanan setelah menekan "Buat pesanan": nomor pesanan, status bertahap, pembayaran + upload bukti,
// alamat kirim, isi pesanan, dan rincian biaya. Semuanya di web, tanpa harus lewat WhatsApp.
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, pesanGalat } from "@/lib/client/api";
import { toast } from "@/lib/client/toast";
import { rupiah } from "@/lib/shared/format";
import type { HasilLacak, Opsi, Pelanggan, Pembayaran } from "@/lib/shared/types";
import { useInfoAkun } from "@/lib/client/akun";
import { BATAS_BAYAR_JAM } from "@/lib/shared/pembayaran";
import { RincianPesanan } from "@/components/pesanan/RincianPesanan";

export interface PesananBaru {
  id: string;
  total: number;
  pembayaran: Pembayaran;
  waUrl: string;
}

export function PesananBerhasil({ o: baru, opsi, penerima }: { o: PesananBaru; opsi: Opsi; penerima: Pelanggan }) {
  const [o, setO] = useState<HasilLacak | null>(null);
  const [galat, setGalat] = useState("");
  const masuk = Boolean(useInfoAkun());
  const muat = useCallback(async () => {
    try {
      setO(await api<HasilLacak>("/api/orders/lacak", "POST", { id: baru.id, telepon: penerima.telepon }));
    } catch (e) {
      setGalat(pesanGalat(e, "Rincian pesanan belum bisa dimuat."));
    }
  }, [baru.id, penerima.telepon]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- memuat data dari API saat komponen tampil
  useEffect(() => { muat(); }, [muat]);

  const salin = () => navigator.clipboard?.writeText(baru.id).then(() => toast("Nomor pesanan disalin"), () => null);
  const pb = baru.pembayaran;

  return (
    <div className="mx-auto max-w-[1040px]">
      <section className="panel mb-5 flex flex-wrap items-center gap-4">
        <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-[#e3f5ea] text-xl text-ok">✓</span>
        <div className="min-w-0 flex-1">
          <h2 className="m-0">Pesanan berhasil dibuat</h2>
          <p className="hint m-0">
            Transfer <b className="text-tinta">{rupiah(pb.dp)}</b>{pb.sisa > 0 ? ` (dari total ${rupiah(baru.total)})` : ""} dalam{" "}
            <b className="text-tinta">{BATAS_BAYAR_JAM} jam</b>, lalu unggah bukti transfernya di bawah.
          </p>
        </div>
        <button type="button" onClick={salin} className="rounded-xl border border-garis bg-white px-3.5 py-2 text-left">
          <small className="block text-xs text-redup">Nomor pesanan · salin</small>
          <b className="tracking-wide">{baru.id}</b>
        </button>
      </section>

      {galat && !o && <p className="form-err" role="alert">{galat} <button type="button" className="btn btn-ghost btn-kecil" onClick={muat}>Coba lagi</button></p>}
      {!o && !galat && <p className="hint"><span className="spinner" /> Memuat rincian pesanan…</p>}

      {o && (
        <RincianPesanan o={o} opsi={opsi} penerima={penerima} onSegarkan={muat}
          tautan={masuk
            ? <Link className="btn btn-ghost btn-kecil" href={`/pesanan?id=${encodeURIComponent(o.id)}`}>Lihat di Pesanan saya</Link>
            : <Link className="btn btn-ghost btn-kecil" href={`/lacak?id=${encodeURIComponent(o.id)}`}>Buka di Lacak Pesanan</Link>} />
      )}
    </div>
  );
}
