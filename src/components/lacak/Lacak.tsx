"use client";
// Halaman Lacak Pesanan: form nomor pesanan + nomor WA, lalu tampilkan hasilnya.
import { useCallback, useEffect, useRef, useState } from "react";
import { api, pesanGalat } from "@/lib/client/api";
import { ambilPesananSaya, type PesananSaya } from "@/lib/client/pesanan-saya";
import type { HasilLacak, Opsi } from "@/lib/shared/types";
import { HasilPesanan } from "./HasilPesanan";

export function Lacak({ opsi, idAwal }: { opsi: Opsi; idAwal: string }) {
  const [id, setId] = useState(idAwal);
  const [telepon, setTelepon] = useState("");
  const [saya, setSaya] = useState<PesananSaya[]>([]);
  const [hasil, setHasil] = useState<{ o: HasilLacak; telepon: string } | null>(null);
  const [galat, setGalat] = useState("");
  const [memuat, setMemuat] = useState(false);
  const kotakHasil = useRef<HTMLElement>(null);
  const isianTelepon = useRef<HTMLInputElement>(null);

  const cek = useCallback(async (noId: string, tel: string, gulir = true) => {
    setGalat("");
    setMemuat(true);
    try {
      const o = await api<HasilLacak>("/api/orders/lacak", "POST", { id: noId, telepon: tel });
      history.replaceState(null, "", `?id=${encodeURIComponent(o.id)}`);
      setHasil({ o, telepon: tel });
      if (gulir) setTimeout(() => kotakHasil.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch (e) {
      setHasil(null);
      setGalat(pesanGalat(e, "Gagal mengecek pesanan."));
    } finally {
      setMemuat(false);
    }
  }, []);

  // Pesanan yang pernah dibuat di perangkat ini; bila ?id= cocok, langsung dicek
  useEffect(() => {
    const list = ambilPesananSaya();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data khusus browser, baru bisa dibaca setelah hydration
    setSaya(list);
    if (!idAwal) return;
    const x = list.find((s) => s.id === idAwal);
    if (x) {
      setTelepon(x.telepon);
      cek(x.id, x.telepon);
    } else isianTelepon.current?.focus();
  }, [idAwal, cek]);

  return (
    <main className="wrap pt-7 pb-14">
      <h1 className="mb-1">Lacak Pesanan</h1>
      <p className="hint mt-0 mb-[18px]">Masukkan nomor pesanan dan nomor WhatsApp yang kamu pakai saat memesan.</p>

      {/* Layar lebar: form di kiri, hasil di kanan */}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(320px,400px)_1fr]">
      <section className="panel lg:sticky lg:top-24">
        {saya.length > 0 && (
          <div className="mb-4">
            <small className="text-redup">Pesanan di perangkat ini</small>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {saya.map((x) => (
                <button key={x.id} type="button" className="chip"
                  onClick={() => { setId(x.id); setTelepon(x.telepon); cek(x.id, x.telepon); }}>
                  {x.id}
                </button>
              ))}
            </div>
          </div>
        )}
        <form className="grid items-end gap-3 md:grid-cols-[1fr_1fr_auto] lg:grid-cols-1" onSubmit={(e) => { e.preventDefault(); cek(id, telepon); }}>
          <div>
            <label htmlFor="noPesanan">Nomor pesanan</label>
            <input id="noPesanan" required autoComplete="off" placeholder="mis. ORD-MX2SGDT1" className="w-full" value={id} onChange={(e) => setId(e.target.value)} />
          </div>
          <div>
            <label htmlFor="telepon">Nomor WhatsApp</label>
            <input id="telepon" ref={isianTelepon} required inputMode="tel" placeholder="08xxxxxxxxxx" className="w-full" value={telepon} onChange={(e) => setTelepon(e.target.value)} />
          </div>
          <button className="btn h-[46px] w-full md:w-auto lg:w-full" disabled={memuat}>{memuat ? "Mengecek…" : "Cek status"}</button>
        </form>
        {galat && <p className="form-err mt-2.5 mb-0" role="alert">{galat}</p>}
      </section>

      {hasil && (
        <section ref={kotakHasil} className="panel scroll-mt-24" aria-live="polite">
          <HasilPesanan o={hasil.o} opsi={opsi} telepon={hasil.telepon} onSegarkan={() => cek(hasil.o.id, hasil.telepon, false)} />
        </section>
      )}
      </div>
    </main>
  );
}
