"use client";
// Tab Ulasan: semua ulasan pembeli, bisa disembunyikan / ditampilkan lagi.
import { useState } from "react";
import { pesanGalat } from "@/lib/client/api";
import { toast } from "@/lib/client/toast";
import { tanggalPendek } from "@/lib/shared/format";
import type { Ulasan } from "@/lib/shared/types";
import { Bintang } from "@/components/umum/Bintang";
import { apiAdmin } from "./api-admin";

export type UlasanAdmin = Ulasan & { produk: string };

export function TabUlasan({ ulasan, setUlasan }: { ulasan: UlasanAdmin[]; setUlasan: (fn: (l: UlasanAdmin[]) => UlasanAdmin[]) => void }) {
  const [sibuk, setSibuk] = useState<string | null>(null);
  const tampil = ulasan.filter((r) => r.tampil !== false).length;

  async function ubah(r: UlasanAdmin) {
    setSibuk(r.id);
    try {
      const baru = await apiAdmin<Ulasan>(`/api/admin/ulasan/${encodeURIComponent(r.id)}`, "PATCH", { tampil: r.tampil === false });
      setUlasan((l) => l.map((x) => (x.id === r.id ? { ...x, tampil: baru.tampil } : x)));
      toast(baru.tampil ? "Ulasan ditampilkan" : "Ulasan disembunyikan");
    } catch (e) {
      toast(pesanGalat(e));
    } finally {
      setSibuk(null);
    }
  }

  return (
    <section>
      <h2 className="m-0">Ulasan pembeli</h2>
      <p className="hint mt-0 mb-4">{ulasan.length} ulasan, {tampil} ditampilkan di toko</p>
      {ulasan.length ? (
        <div className="grid gap-2.5">
          {ulasan.map((r) => (
            <article key={r.id} className={`grid gap-3 rounded-kartu bg-white p-4 shadow-lembut md:grid-cols-[1fr_auto] ${r.tampil === false ? "opacity-55" : ""}`}>
              <div>
                <b>{r.produk}</b> <Bintang nilai={r.rating} ukuran={14} />
                <p className="my-1.5">{r.teks}</p>
                <small className="text-redup">{r.nama} · {r.orderId} · {tanggalPendek(r.dibuat)}{r.tampil === false ? " · disembunyikan" : ""}</small>
              </div>
              <div>
                <button type="button" className="btn btn-ghost btn-kecil" disabled={sibuk === r.id} onClick={() => ubah(r)}>
                  {r.tampil === false ? "Tampilkan" : "Sembunyikan"}
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty">Belum ada ulasan. Pembeli bisa menulis ulasan dari halaman Lacak Pesanan setelah status pesanannya Selesai.</div>
      )}
    </section>
  );
}
