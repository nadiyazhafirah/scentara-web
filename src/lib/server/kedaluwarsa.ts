// Pesanan yang belum dibayar dalam 24 jam dibatalkan otomatis (dicek saat pesanan dibaca, tanpa cron).
import "server-only";
import { BATAS_BAYAR_JAM, batasBayar, lewatBatasBayar } from "@/lib/shared/pembayaran";
import type { Pesanan } from "@/lib/shared/types";
import { perbarui } from "./db";

export async function rapikanPesanan(o: Pesanan): Promise<Pesanan> {
  if (!lewatBatasBayar(o)) return o;
  const baru = await perbarui("orders", o.id, (x) => {
    if (!lewatBatasBayar(x)) return;
    x.riwayat = [...(x.riwayat?.length ? x.riwayat : [{ status: x.status, waktu: x.dibuat }]),
      { status: "Dibatalkan", waktu: new Date(batasBayar(x.dibuat)).toISOString(), ket: `Otomatis: belum dibayar dalam ${BATAS_BAYAR_JAM} jam` }];
    x.status = "Dibatalkan";
  }).catch(() => null);
  return baru ?? o;
}

export const rapikanSemua = (list: Pesanan[]) => Promise.all(list.map(rapikanPesanan));
