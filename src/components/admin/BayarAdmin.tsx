"use client";
// Pembayaran di detail pesanan admin: lihat bukti transfer, terima / tolak, atau tandai lunas.
import { rupiah } from "@/lib/shared/format";
import { bayarPenuh, teksStatusBayar, type AksiBayar } from "@/lib/shared/pembayaran";
import type { Pesanan } from "@/lib/shared/types";
import { LAMA_RACIK } from "@/lib/shared/info-toko";
import { tautanWa, teksKonfirmasiBayar } from "@/lib/shared/pesan-wa";
import { Ikon } from "@/components/umum/Ikon";
import { StatusLabel } from "@/components/umum/StatusLabel";

interface Props {
  o: Pesanan;
  sibuk: boolean;
  onAksi: (aksi: AksiBayar) => void;
}

const urlBukti = (f: string) => `/api/admin/bukti/${encodeURIComponent(f)}`;

function Bukti({ file, label, id }: { file?: string; label: string; id: string }) {
  if (!file) return null;
  return (
    <div className="mb-2">
      <small className="hint">{label}</small>
      <a href={urlBukti(file)} target="_blank" rel="noopener" className="mt-1 block w-fit">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={urlBukti(file)} alt={`${label} ${id}`} className="max-h-48 rounded-xl border border-garis bg-white object-contain" />
      </a>
    </div>
  );
}

export function BayarAdmin({ o, sibuk, onAksi }: Props) {
  const b = o.pembayaran;
  if (!b) return null;
  const cek = b.status === "Verifikasi DP" || b.status === "Verifikasi pelunasan";
  return (
    <>
      <h3>Pembayaran</h3>
      <p className="mt-0 mb-1.5">{b.nama} <StatusLabel status={b.status} teks={teksStatusBayar(b)} bayar /></p>
      <p className="hint mt-0">
        {bayarPenuh(b) ? <>Total <b>{rupiah(o.total)}</b>, dibayar penuh di muka</>
          : <>Total <b>{rupiah(o.total)}</b> = dibayar di awal {rupiah(b.dp)} + sisa {rupiah(b.sisa)}{b.metode === "cod" ? " (tunai ke kurir)" : ""}</>}
      </p>
      <Bukti file={b.buktiDp} label={bayarPenuh(b) ? "Bukti pembayaran" : "Bukti DP"} id={o.id} />
      <Bukti file={b.buktiPelunasan} label="Bukti pelunasan" id={o.id} />
      {b.alasanTolak && !cek && b.status !== "Lunas" && <p className="hint">Bukti terakhir ditolak: {b.alasanTolak}</p>}
      {b.status !== "Lunas" && (
        <div className="my-2.5 flex flex-wrap gap-2">
          {cek ? (
            <>
              <button type="button" className="btn btn-kecil" disabled={sibuk} onClick={() => onAksi("terima")}>
                {b.status === "Verifikasi DP" ? (bayarPenuh(b) ? "Terima pembayaran" : "Terima DP") : "Terima pelunasan"}
              </button>
              <button type="button" className="btn btn-ghost btn-kecil btn-bahaya" disabled={sibuk} onClick={() => onAksi("tolak")}>Tolak bukti</button>
            </>
          ) : (
            <button type="button" className="btn btn-ghost btn-kecil" disabled={sibuk} onClick={() => onAksi("lunas")}>Tandai lunas</button>
          )}
        </div>
      )}
      {(b.status === "DP diterima" || b.status === "Lunas") && <KonfirmasiWa o={o} />}
      {o.invoice && (
        <a href={o.invoice} className="inline-flex items-center gap-1.5 text-sm font-medium">
          <Ikon nama="dokumen" ukuran={16} /> Lihat invoice
        </a>
      )}
      {cek && <p className="hint mt-0">Saat menolak, isi alasannya di Catatan internal agar terlihat oleh pelanggan.</p>}
    </>
  );
}

/** Admin mengirim konfirmasi pembayaran ke WhatsApp pembeli (pesan sudah terisi, tinggal tekan kirim). */
function KonfirmasiWa({ o }: { o: Pesanan }) {
  const asal = typeof window === "undefined" ? "" : window.location.origin;
  const teks = teksKonfirmasiBayar(o, {
    urlInvoice: o.invoice ? asal + o.invoice : "",
    urlPesanan: `${asal}/lacak?id=${encodeURIComponent(o.id)}`,
    lamaRacik: LAMA_RACIK,
  });
  return (
    <div className="my-2.5 rounded-xl bg-[#e3f5ea] px-3 py-2.5">
      <small className="block text-[#1f6b3a]">
        {o.pembayaran?.status === "Lunas" ? "Pembayaran lunas." : "DP diterima."} Kabari pembeli lewat WhatsApp:
      </small>
      <a className="btn btn-kecil mt-1.5" href={tautanWa(o.pelanggan.telepon, teks)} target="_blank" rel="noopener">
        <Ikon nama="telepon" ukuran={16} /> Kirim konfirmasi ke WA pembeli
      </a>
    </div>
  );
}
