"use client";
// Isi pesanan (botol, jumlah, ulasan) dan rincian biaya. Dipakai di Lacak dan halaman setelah memesan.
import { ongkirMenyusul } from "@/lib/shared/pengiriman";
import { rupiah } from "@/lib/shared/format";
import type { HasilLacak } from "@/lib/shared/types";
import { BotolGambar } from "@/components/umum/BotolGambar";
import { FormUlasan } from "./FormUlasan";

export function IsiPesanan({ o, telepon }: { o: HasilLacak; telepon: string }) {
  return (
    <>
      {o.items.map((it, i) => (
        <div key={i} className="grid grid-cols-[72px_1fr_auto] items-center gap-4 border-b border-garis py-3.5 last:border-0">
          <div className="h-24 overflow-hidden rounded-xl bg-panel">
            <BotolGambar botol={{ ...it.botol, nama: it.botol?.nama || it.botol?.namaParfum || "" }} w={150} h={200} />
          </div>
          <div>
            <b>{it.nama}</b> <span className="tag">{it.paket === "sampel" ? "Sampel" : it.tipe === "custom" ? "Custom" : "Katalog"}</span>
            <br />
            <span className="hint">{it.ukuran} ml · {it.qty} botol</span>
          </div>
          <div className="text-right">{rupiah(it.subtotal)}</div>
          {o.bisaDiulas && it.tipe === "katalog" && it.productId && (
            <div className="col-span-full">
              <FormUlasan orderId={o.id} telepon={telepon} productId={it.productId} sudah={it.sudahDiulas} />
            </div>
          )}
        </div>
      ))}

      <table className="mt-3 w-full text-sm">
        <tbody className="[&_td]:py-1.5 [&_td:last-child]:text-right">
          <tr><td>Subtotal</td><td>{rupiah(o.subtotal)}</td></tr>
          {o.pembayaran?.potongan && <tr><td>Potongan paket sampel ({o.pembayaran.potongan.kode})</td><td>-{rupiah(o.pembayaran.potongan.nilai)}</td></tr>}
          {o.pengiriman && ongkirMenyusul(o.pengiriman) && (
            <tr><td>Ongkir {o.pengiriman.kurir}</td><td className="text-redup">dikonfirmasi admin</td></tr>
          )}
          {o.pengiriman && !ongkirMenyusul(o.pengiriman) && (
            <tr>
              <td>Ongkir {o.pengiriman.kurir} ke {o.pengiriman.wilayah} (estimasi {o.pengiriman.estimasi})</td>
              <td>{rupiah(o.pengiriman.ongkir)}</td>
            </tr>
          )}
          {!!o.pembayaran?.biaya && <tr><td>Biaya COD</td><td>{rupiah(o.pembayaran.biaya)}</td></tr>}
          <tr className="border-t border-garis text-base font-semibold"><td className="pt-2.5">Total{ongkirMenyusul(o.pengiriman) && <small className="block text-xs font-normal text-redup">belum termasuk ongkir</small>}</td><td className="pt-2.5">{rupiah(o.total)}</td></tr>
        </tbody>
      </table>
    </>
  );
}
