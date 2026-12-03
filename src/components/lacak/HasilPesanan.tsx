"use client";
// Hasil lacak: kepala pesanan, garis waktu, pembayaran, isi pesanan, dan rincian biaya.
import { tanggalJam } from "@/lib/shared/format";
import { tautanWa } from "@/lib/shared/pesan-wa";
import type { HasilLacak, Opsi } from "@/lib/shared/types";
import { StatusLabel } from "@/components/umum/StatusLabel";
import { IsiPesanan } from "./IsiPesanan";
import { KotakBayar } from "./KotakBayar";
import { Linimasa } from "./Linimasa";

interface Props {
  o: HasilLacak;
  opsi: Opsi;
  telepon: string;
  onSegarkan: () => void;
}

export function HasilPesanan({ o, opsi, telepon, onSegarkan }: Props) {
  return (
    <>
      <div className="grid grid-cols-2 items-center gap-x-6 gap-y-2 border-b border-garis pb-4 md:grid-cols-[repeat(3,auto)_1fr]">
        {[["Nomor pesanan", o.id], ["Atas nama", o.nama], ["Dipesan", tanggalJam(o.dibuat)]].map(([k, v]) => (
          <div key={k}><small className="block text-xs text-redup">{k}</small><b>{v}</b></div>
        ))}
        <span className="md:justify-self-end"><StatusLabel status={o.status} /></span>
      </div>

      <h3 className="mb-0">Status pesanan</h3>
      <Linimasa o={o} />
      <KotakBayar o={o} opsi={opsi} telepon={telepon} onTerkirim={onSegarkan} />

      <p>
        <a className="btn btn-wa btn-kecil" target="_blank" rel="noopener"
          href={tautanWa(opsi.waAdmin, `Halo Scentara, saya mau tanya tentang pesanan ${o.id}`)}>
          Chat admin via WhatsApp
        </a>
      </p>

      <h3>Isi pesanan</h3>
      <IsiPesanan o={o} telepon={telepon} />
    </>
  );
}
