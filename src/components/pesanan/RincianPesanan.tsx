"use client";
// Rincian satu pesanan: pembayaran + upload bukti, isi pesanan, status bertahap, dan alamat kirim.
// Dipakai setelah memesan dan di halaman Pesanan saya.
import type { ReactNode } from "react";
import { tautanWa } from "@/lib/shared/pesan-wa";
import type { HasilLacak, Opsi, Pelanggan } from "@/lib/shared/types";
import { IsiPesanan } from "@/components/lacak/IsiPesanan";
import { KotakBayar } from "@/components/lacak/KotakBayar";
import { Linimasa } from "@/components/lacak/Linimasa";

export function RincianPesanan({ o, opsi, penerima, onSegarkan, tautan }: {
  o: HasilLacak; opsi: Opsi; penerima: Pelanggan; onSegarkan: () => void; tautan?: ReactNode;
}) {
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="grid gap-5">
        <section className="panel">
          <KotakBayar o={o} opsi={opsi} telepon={penerima.telepon} onTerkirim={onSegarkan} />
        </section>
        <section className="panel">
          <h3 className="mt-0">Rincian pesanan</h3>
          <IsiPesanan o={o} telepon={penerima.telepon} />
        </section>
      </div>

      <div className="grid gap-5 lg:sticky lg:top-24">
        <section className="panel">
          <h3 className="m-0">Status pesanan</h3>
          <Linimasa o={o} />
        </section>
        <section className="panel text-sm">
          <h3 className="mt-0 mb-2 text-base">Dikirim ke</h3>
          <p className="m-0"><b>{penerima.nama}</b> · {penerima.telepon}</p>
          <p className="mt-1 mb-0 text-redup">{penerima.alamat}</p>
          {o.pengiriman?.kurir && <p className="mt-2 mb-0">{o.pengiriman.kurir}{o.pengiriman.wilayah ? ` · ${o.pengiriman.wilayah}` : ""}</p>}
          {penerima.catatan && <p className="mt-2 mb-0 text-redup">Catatan: {penerima.catatan}</p>}
        </section>
        <div className="flex flex-wrap gap-2.5">
          {tautan}
          <a className="btn btn-ghost btn-kecil" target="_blank" rel="noopener"
            href={tautanWa(opsi.waAdmin, `Halo Scentara, saya mau tanya tentang pesanan ${o.id}`)}>Tanya admin</a>
        </div>
      </div>
    </div>
  );
}
