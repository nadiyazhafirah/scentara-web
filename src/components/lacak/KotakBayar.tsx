"use client";
// Pembayaran pesanan: hitung mundur batas bayar 24 jam, rekening + tombol salin, dan unggah bukti transfer.
// Dipakai di rincian setelah memesan, Pesanan saya, dan Lacak.
import { useEffect, useRef, useState } from "react";
import { api, pesanGalat } from "@/lib/client/api";
import { kecilkanFoto } from "@/lib/client/gambar";
import { toast } from "@/lib/client/toast";
import { rupiah } from "@/lib/shared/format";
import { batasBayar, bayarPenuh, teksStatusBayar } from "@/lib/shared/pembayaran";
import { ongkirMenyusul } from "@/lib/shared/pengiriman";
import type { HasilLacak, Opsi } from "@/lib/shared/types";
import { Ikon } from "@/components/umum/Ikon";
import { StatusLabel } from "@/components/umum/StatusLabel";
import { waktuWib } from "./Linimasa";

interface Props {
  o: HasilLacak;
  opsi: Opsi;
  telepon: string;
  onTerkirim: () => void;
}

function salin(teks: string, apa: string) {
  navigator.clipboard?.writeText(teks).then(() => toast(`${apa} disalin`), () => toast("Salin manual dari layar"));
}

function TombolSalin({ teks, apa }: { teks: string; apa: string }) {
  return (
    <button type="button" onClick={() => salin(teks, apa)} aria-label={`Salin ${apa.toLowerCase()}`}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-garis bg-white px-3.5 py-2 text-sm font-medium text-tinta transition hover:border-tinta">
      <Ikon nama="salin" ukuran={16} /> Salin
    </button>
  );
}

/** Sisa waktu bayar, diperbarui tiap 30 detik. */
function HitungMundur({ batas }: { batas: number }) {
  const [kini, setKini] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setKini(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);
  const sisa = Math.max(0, batas - kini);
  const jam = Math.floor(sisa / 3600_000), menit = Math.floor((sisa % 3600_000) / 60_000);
  const mepet = sisa < 3 * 3600_000;
  return (
    <div className={`rounded-2xl px-5 py-4 ${mepet ? "bg-[#fdecec] text-[#9b2c2c]" : "bg-[#fff4dc] text-[#7a5200]"}`} role="timer" aria-live="off">
      <small className="block text-sm">Selesaikan pembayaran dalam</small>
      <b className="block font-serif text-[2rem] leading-tight font-medium">
        {sisa <= 0 ? "Waktu habis" : `${jam > 0 ? `${jam} jam ` : ""}${menit} menit`}
      </b>
      <small className="block text-sm">Sebelum {waktuWib(batas)}. Pesanan batal otomatis kalau lewat.</small>
    </div>
  );
}

export function KotakBayar({ o, opsi, telepon, onTerkirim }: Props) {
  const b = o.pembayaran;
  const [file, setFile] = useState<File | null>(null);
  const [pratinjau, setPratinjau] = useState("");
  const [kirim, setKirim] = useState(false);
  const isian = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (pratinjau) URL.revokeObjectURL(pratinjau); }, [pratinjau]);
  if (!b) return null;

  function pilih(f: File | null) {
    if (f && !/^image\/(jpeg|png|webp)$/.test(f.type)) return toast("Gunakan foto JPG, PNG, atau WebP");
    setFile(f);
    setPratinjau(f ? URL.createObjectURL(f) : "");
  }

  async function unggah() {
    if (!file) return toast("Pilih foto bukti transfer dulu");
    setKirim(true);
    try {
      const gambar = await kecilkanFoto(file);
      await api("/api/orders/bukti", "POST", { id: o.id, telepon, gambar });
      toast("Bukti pembayaran terkirim");
      pilih(null);
      onTerkirim();
    } catch (e) {
      toast(pesanGalat(e, "Gagal mengirim bukti"));
    } finally {
      setKirim(false);
    }
  }

  const batal = o.status === "Dibatalkan";
  const tahap = batal ? null : b.tahap;
  const jumlah = tahap === "pelunasan" ? b.sisa : b.dp;
  const judulBayar = tahap === "pelunasan" ? "Pelunasan" : bayarPenuh(b) ? "Pembayaran" : `DP ${opsi.persenDp}%`;
  const dpLunas = !["Menunggu DP", "Verifikasi DP"].includes(b.status);

  // Belum ada yang perlu dibayar: tampilkan status saja
  if (!tahap) {
    let ket: React.ReactNode = null;
    if (batal) ket = <>Pesanan dibatalkan, jadi tidak ada pembayaran yang perlu dilakukan.</>;
    else if (b.status === "Verifikasi DP") ket = <>Bukti {bayarPenuh(b) ? "pembayaran" : "DP"} sudah kami terima dan sedang dicek admin. Kami kabari lewat WhatsApp setelah pembayaran dikonfirmasi.</>;
    else if (b.status === "Verifikasi pelunasan") ket = <>Bukti pelunasan sudah kami terima dan sedang dicek admin. Kami kabari lewat WhatsApp setelah dikonfirmasi.</>;
    else if (b.status === "DP diterima" && b.metode === "cod") ket = <>DP sudah diterima. Siapkan uang tunai <b>{rupiah(b.sisa)}</b> untuk dibayar ke kurir.</>;
    else if (b.status === "Lunas") ket = <>Pembayaran sudah lunas. Terima kasih!</>;
    else if (b.status === "DP diterima") ket = <>DP sudah kami terima. Pelunasan <b>{rupiah(b.sisa)}</b> diminta setelah parfummu selesai diracik.</>;
    return (
      <>
        <h3 className="mt-0">Pembayaran</h3>
        <div className="rounded-2xl bg-panel px-4 py-3.5 text-[.9rem]">
          <p className="mt-0 mb-2">{b.nama} <StatusLabel status={b.status} teks={teksStatusBayar(b)} bayar /></p>
          {b.dp > 0 && b.sisa > 0 && (
            <div className="mb-3 grid grid-cols-2 gap-2">
              {([[`DP ${opsi.persenDp}%`, b.dp, dpLunas], ["Sisa (pelunasan)", b.sisa, b.status === "Lunas"]] as const).map(([label, n, ok]) => (
                <div key={label} className={`rounded-xl bg-white px-3 py-2 ${ok ? "text-ok" : ""}`}>
                  <small className="block text-redup">{label}{ok ? " ✓" : ""}</small><b>{rupiah(n)}</b>
                </div>
              ))}
            </div>
          )}
          {ket && <p className="m-0">{ket}</p>}
        </div>
        {!batal && o.invoice && <InvoiceLink href={o.invoice} />}
      </>
    );
  }

  return (
    <div className="grid gap-4">
      {tahap === "dp" && <HitungMundur batas={batasBayar(o.dibuat)} />}
      {tahap === "pelunasan" && (
        <p className="m-0 rounded-2xl bg-blush px-4 py-3 text-sm">DP sudah kami terima dan parfummu siap. Lunasi sisanya supaya pesanan bisa segera dikirim.</p>
      )}

      <section>
        <h3 className="mt-0 mb-3">Transfer ke rekening ini</h3>
        <div className="divide-y divide-garis rounded-2xl border border-garis bg-white">
          <div className="px-4 py-3.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <small className="block text-redup">Jumlah transfer · {judulBayar}</small>
                <b className="text-2xl tabular-nums">{rupiah(jumlah)}</b>
              </div>
              <TombolSalin teks={String(jumlah)} apa="Jumlah transfer" />
            </div>
            <p className="mt-2 mb-0 text-sm text-redup">
              Transfer tepat sejumlah ini supaya pembayaranmu cepat kami kenali.
              {b.sisa > 0 && tahap === "dp" && <> Sisa {rupiah(b.sisa)} dilunasi sebelum dikirim.</>}
              {ongkirMenyusul(o.pengiriman) && <> Belum termasuk ongkir, admin akan mengabari.</>}
            </p>
          </div>
          {opsi.rekening.map((r) => (
            <div key={r.bank + r.nomor} className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div className="min-w-0">
                <small className="block text-redup">Rekening {r.bank}</small>
                <b className="block text-xl tracking-wide tabular-nums">{r.nomor}</b>
                <small className="block text-redup">a.n. {r.atasNama}</small>
              </div>
              <TombolSalin teks={r.nomor.replace(/\s/g, "")} apa={`Nomor ${r.bank}`} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mt-0 mb-3">Sudah transfer?</h3>
        {b.alasanTolak && <p className="mt-0 mb-2.5 rounded-xl bg-[#fdecec] px-3 py-2 text-sm text-[#9b2c2c]">Bukti sebelumnya ditolak: {b.alasanTolak}</p>}
        <input ref={isian} id={`bukti-${o.id}`} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only"
          onChange={(e) => pilih(e.target.files?.[0] ?? null)} />
        {!file ? (
          <label htmlFor={`bukti-${o.id}`}
            className="grid cursor-pointer place-items-center gap-1 rounded-2xl border-[1.5px] border-dashed border-redup/50 bg-white/60 px-4 py-7 text-center font-normal transition hover:border-tinta"
            onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pilih(e.dataTransfer.files?.[0] ?? null); }}>
            <Ikon nama="unggah" ukuran={26} />
            <b className="mt-1">Unggah bukti transfer</b>
            <small className="text-redup">Foto atau tangkapan layar, JPG atau PNG</small>
          </label>
        ) : (
          <div className="flex items-center gap-3 rounded-2xl border border-garis bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {pratinjau && <img src={pratinjau} alt="Pratinjau bukti transfer" className="size-16 rounded-xl object-cover" />}
            <div className="min-w-0 flex-1">
              <b className="block truncate text-sm">{file.name}</b>
              <button type="button" className="text-sm text-redup underline" onClick={() => isian.current?.click()}>Ganti foto</button>
            </div>
            <button type="button" className="btn btn-kecil" disabled={kirim} onClick={unggah}>{kirim ? "Mengirim…" : "Kirim bukti"}</button>
          </div>
        )}
        <p className="mt-3 mb-0 text-sm text-redup">Kami kabari lewat WhatsApp setelah pembayaran dikonfirmasi.</p>
      </section>
      {o.invoice && <InvoiceLink href={o.invoice} />}
    </div>
  );
}

function InvoiceLink({ href }: { href: string }) {
  return (
    <a href={href} className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium">
      <Ikon nama="dokumen" ukuran={16} /> Lihat invoice
    </a>
  );
}
