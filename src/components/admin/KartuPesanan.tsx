"use client";
// Satu pesanan di tab admin: ringkasan yang bisa dibuka untuk melihat detail & mengubah status.
import { useState } from "react";
import { pesanGalat } from "@/lib/client/api";
import { toast } from "@/lib/client/toast";
import { rupiah, tanggalJamPendek } from "@/lib/shared/format";
import { teksStatusBayar, type AksiBayar } from "@/lib/shared/pembayaran";
import { ongkirMenyusul } from "@/lib/shared/pengiriman";
import { tautanWa } from "@/lib/shared/pesan-wa";
import { STATUS_PESANAN, type Opsi, type Pesanan, type StatusPesanan } from "@/lib/shared/types";
import { StatusLabel } from "@/components/umum/StatusLabel";
import { apiAdmin } from "./api-admin";
import { BayarAdmin } from "./BayarAdmin";
import { ItemPesananAdmin } from "./ItemPesananAdmin";

interface Props {
  o: Pesanan;
  opsi: Opsi;
  buka: boolean;
  onBuka: () => void;
  onUbah: (o: Pesanan) => void;
}

const PESAN_AKSI: Record<AksiBayar, string> = {
  terima: "Pembayaran diterima",
  lunas: "Pembayaran ditandai lunas",
  tolak: "Bukti ditolak, pelanggan diminta upload ulang",
};

export function KartuPesanan({ o, opsi, buka, onBuka, onUbah }: Props) {
  const [status, setStatus] = useState<StatusPesanan>(o.status);
  const [catatan, setCatatan] = useState(o.catatanAdmin ?? "");
  const [sibuk, setSibuk] = useState(false);
  const jumlah = o.items.reduce((s, i) => s + (i.qty || 1), 0);
  const adaCustom = o.items.some((i) => i.tipe === "custom");
  const url = `/api/admin/orders/${encodeURIComponent(o.id)}`;

  async function jalankan(fn: () => Promise<Pesanan>, pesan: string) {
    setSibuk(true);
    try {
      const baru = { ...(await fn()), invoice: o.invoice };
      onUbah(baru);
      setStatus(baru.status);
      toast(pesan);
    } catch (e) {
      toast(pesanGalat(e));
    } finally {
      setSibuk(false);
    }
  }

  const aksiBayar = (aksi: AksiBayar) =>
    // Alasan penolakan diambil dari catatan internal (bila diisi)
    jalankan(() => apiAdmin<Pesanan>(`${url}/pembayaran`, "PATCH", {
      aksi, alasan: aksi === "tolak" ? catatan.trim() || "Bukti transfer tidak sesuai, mohon upload ulang." : "",
    }), PESAN_AKSI[aksi]);

  const simpan = () => jalankan(() => apiAdmin<Pesanan>(url, "PATCH", { status, catatanAdmin: catatan }), "Pesanan diperbarui");

  return (
    <article className={`mb-2.5 overflow-hidden rounded-kartu bg-white shadow-lembut ${buka ? "ring-1 ring-garis" : ""}`}>
      <button type="button" aria-expanded={buka} onClick={onBuka}
        className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-3.5 text-left md:grid-cols-[170px_1fr_auto_auto]">
        <div><b>{o.id}</b><small className="block text-redup">{tanggalJamPendek(o.dibuat)}</small></div>
        <div className="col-span-full row-start-2 min-w-0 md:col-span-1 md:row-start-auto">
          <b>{o.pelanggan.nama}</b>
          <small className="block truncate text-redup">
            {jumlah} botol{adaCustom ? " · ada racikan custom" : ""}{o.pembayaran ? ` · ${o.pembayaran.nama}: ${teksStatusBayar(o.pembayaran)}` : ""}
          </small>
        </div>
        <div className="hidden font-semibold md:block">{rupiah(o.total)}</div>
        <StatusLabel status={o.status} />
      </button>

      {buka && (
        <div className="grid gap-5 border-t border-garis bg-panel/50 p-4 md:grid-cols-[1.5fr_1fr]">
          <div>{o.items.map((it, i) => <ItemPesananAdmin key={i} it={it} opsi={opsi} />)}</div>
          <aside className="text-sm [&_h3]:mt-4 [&_h3]:mb-1.5 [&_h3]:text-base [&>h3:first-child]:mt-0">
            <h3>Pelanggan</h3>
            <p className="my-0">
              <b>{o.pelanggan.nama}</b>
              <br />
              <a href={tautanWa(o.pelanggan.telepon)} target="_blank" rel="noopener">{o.pelanggan.telepon} · chat WhatsApp</a>
            </p>
            <p className="hint">{o.pelanggan.alamat}</p>
            {o.pelanggan.catatan && <p className="hint">Catatan: {o.pelanggan.catatan}</p>}
            {o.pengiriman && (
              <>
                <h3>Pengiriman</h3>
                {ongkirMenyusul(o.pengiriman) ? (
                  <p className="hint mt-0">Ekspedisi {o.pengiriman.kurir} · perkiraan berat {o.pengiriman.berat} kg · <b>ongkir belum dihitung</b>, kabari pelanggan lewat WhatsApp.</p>
                ) : <p className="hint mt-0">
                  {o.pengiriman.kurir} ke {o.pengiriman.wilayah} · {o.pengiriman.berat} kg (ditagih {o.pengiriman.kgTagih} kg) ·{" "}
                  {rupiah(o.pengiriman.ongkir)} · estimasi {o.pengiriman.estimasi}
                </p>}
              </>
            )}
            {o.pembayaran?.potongan && (
              <p className="hint">Potongan paket sampel {rupiah(o.pembayaran.potongan.nilai)} dari pesanan {o.pembayaran.potongan.kode}.</p>
            )}
            <BayarAdmin o={o} sibuk={sibuk} onAksi={aksiBayar} />

            <label htmlFor={`st-${o.id}`} className="mt-4">Status pesanan</label>
            <select id={`st-${o.id}`} className="w-full" value={status} onChange={(e) => setStatus(e.target.value as StatusPesanan)}>
              {STATUS_PESANAN.map((s) => <option key={s}>{s}</option>)}
            </select>
            <label htmlFor={`cat-${o.id}`} className="mt-3">Catatan internal</label>
            <textarea id={`cat-${o.id}`} className="min-h-20 w-full" placeholder="mis. sudah transfer, resi JNE ..." value={catatan} onChange={(e) => setCatatan(e.target.value)} />
            <button type="button" className="btn btn-kecil mt-2.5" disabled={sibuk} onClick={simpan}>Simpan</button>

            {o.riwayat?.length > 0 && (
              <>
                <h3>Riwayat</h3>
                <ol className="m-0 list-none p-0">
                  {[...o.riwayat].reverse().map((r, i) => (
                    <li key={i} className="flex justify-between gap-2 border-b border-garis py-1.5 last:border-0">
                      <b className="font-medium">{r.status}</b><small className="text-redup">{tanggalJamPendek(r.waktu)}</small>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </aside>
        </div>
      )}
    </article>
  );
}
