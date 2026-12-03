"use client";
// Tulis ulasan untuk produk katalog dari pesanan yang sudah Selesai.
import { useState } from "react";
import { api, pesanGalat } from "@/lib/client/api";
import { toast } from "@/lib/client/toast";

interface Props {
  orderId: string;
  telepon: string;
  productId: string;
  sudah: boolean;
}

export function FormUlasan({ orderId, telepon, productId, sudah }: Props) {
  const [tahap, setTahap] = useState<"tombol" | "form" | "selesai">(sudah ? "selesai" : "tombol");
  const [rating, setRating] = useState(0);
  const [teks, setTeks] = useState("");
  const [kirim, setKirim] = useState(false);

  if (tahap === "selesai") return <span className="hint">✓ Terima kasih, ulasanmu sudah terkirim.</span>;
  if (tahap === "tombol")
    return <button type="button" className="btn btn-ghost btn-kecil" onClick={() => setTahap("form")}>Beri ulasan</button>;

  async function kirimUlasan() {
    if (!rating) return toast("Pilih jumlah bintang dulu");
    setKirim(true);
    try {
      await api("/api/ulasan", "POST", { orderId, telepon, productId, rating, teks });
      toast("Ulasan terkirim");
      setTahap("selesai");
    } catch (e) {
      toast(pesanGalat(e, "Gagal mengirim ulasan"));
      setKirim(false);
    }
  }

  return (
    <div className="grid gap-2.5 rounded-2xl bg-panel p-3.5">
      <div role="radiogroup" aria-label="Rating" className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} bintang`}
            className={`text-[1.7rem] leading-none transition-transform hover:scale-110 ${n <= rating ? "text-bintang" : "text-[#d8d0e0]"}`}
            onClick={() => setRating(n)}>★</button>
        ))}
      </div>
      <textarea autoFocus maxLength={500} rows={3} value={teks} onChange={(e) => setTeks(e.target.value)}
        placeholder="Ceritakan aromanya, ketahanannya, atau kemasannya…" />
      <div className="flex gap-2">
        <button type="button" className="btn btn-kecil" disabled={kirim} onClick={kirimUlasan}>{kirim ? "Mengirim…" : "Kirim ulasan"}</button>
        <button type="button" className="btn btn-ghost btn-kecil" onClick={() => setTahap("tombol")}>Batal</button>
      </div>
    </div>
  );
}
