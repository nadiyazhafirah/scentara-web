"use client";
// Racikan custom yang disimpan ke akun: pesan lagi (harga dihitung ulang) atau hapus.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, pesanGalat } from "@/lib/client/api";
import { tambahKeKeranjang } from "@/lib/client/keranjang";
import { toast } from "@/lib/client/toast";
import { tanggalPendek } from "@/lib/shared/format";
import { hitungHarga } from "@/lib/shared/opsi";
import type { HargaRacik, Jenis, RacikanTersimpan } from "@/lib/shared/types";
import { BotolGambar } from "@/components/umum/BotolGambar";
import { TombolYakin } from "@/components/umum/TombolYakin";

interface Props {
  racikan: RacikanTersimpan[];
  jenis: Jenis[];
  hargaRacik: HargaRacik;
  onHapus: (id: string) => void;
}

export function RacikanAkun({ racikan, jenis, hargaRacik, onHapus }: Props) {
  const router = useRouter();
  if (!racikan.length)
    return (
      <div className="empty">
        Belum ada racikan tersimpan. Racik parfum di halaman <Link href="/racik">Racik</Link>, lalu tekan &quot;Simpan ke akun&quot; di langkah terakhir.
      </div>
    );

  function pesanLagi(r: RacikanTersimpan) {
    // Pakai tarif terbaru; server tetap menghitung ulang saat pesanan dibuat
    const { total } = hitungHarga({ ...r.item.botol, konsentrasi: r.item.konsentrasi }, jenis, hargaRacik);
    const { key: _k, ...item } = r.item;
    tambahKeKeranjang({ ...item, harga: total, qty: 1 });
    setTimeout(() => router.push("/keranjang"), 500);
  }

  async function hapus(id: string) {
    try {
      await api(`/api/akun/racikan/${encodeURIComponent(id)}`, "DELETE");
      onHapus(id);
      toast("Racikan dihapus");
    } catch (e) {
      toast(pesanGalat(e));
    }
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {racikan.map((r) => {
        const it = r.item, f = it.formula;
        const notes = f ? [...f.top_notes, ...f.heart_notes, ...f.base_notes].slice(0, 5).map((n) => n.bahan).join(", ") : "";
        return (
          <div key={r.id} className="flex flex-col gap-1 rounded-kartu bg-white p-3 shadow-lembut">
            <div className="mb-1.5 aspect-[3/4] overflow-hidden rounded-2xl bg-panel">
              <BotolGambar botol={{ ...it.botol, nama: it.botol?.namaParfum ?? "" }} w={300} h={400} />
            </div>
            <b className="leading-snug">{it.nama}</b>
            <small className="text-redup">{f?.keluarga_aroma} · {it.ukuran} ml · disimpan {tanggalPendek(r.disimpan)}</small>
            <small className="line-clamp-2 text-redup">{notes}</small>
            <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
              <button type="button" className="btn btn-kecil" onClick={() => pesanLagi(r)}>Pesan lagi</button>
              <TombolYakin onYakin={() => hapus(r.id)} label={`Hapus ${it.nama}`} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
