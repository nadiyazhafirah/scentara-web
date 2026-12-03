"use client";
// Tab Pesanan: statistik, filter status, pencarian, dan daftar pesanan.
import { useState } from "react";
import { STATUS_PESANAN, type Opsi, type Pesanan } from "@/lib/shared/types";
import { KartuPesanan } from "./KartuPesanan";
import { StatistikPesanan } from "./StatistikPesanan";

export function TabPesanan({ orders, opsi, onUbah }: { orders: Pesanan[]; opsi: Opsi; onUbah: (o: Pesanan) => void }) {
  const [filter, setFilter] = useState("Semua");
  const [kata, setKata] = useState("");
  const [terbuka, setTerbuka] = useState<Set<string>>(new Set());

  const q = kata.trim().toLowerCase();
  const list = orders.filter((o) => (filter === "Semua" || o.status === filter) &&
    (!q || [o.id, o.pelanggan.nama, o.pelanggan.telepon].join(" ").toLowerCase().includes(q)));
  const hitung = (s: string) => (s === "Semua" ? orders.length : orders.filter((o) => o.status === s).length);
  const ubahBuka = (id: string) =>
    setTerbuka((t) => {
      const n = new Set(t);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <section>
      <StatistikPesanan orders={orders} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="hscroll flex gap-2">
          {["Semua", ...STATUS_PESANAN].map((s) => (
            <button key={s} type="button" className="chip shrink-0" aria-pressed={filter === s} onClick={() => setFilter(s)}>
              {s} <span className="opacity-60">{hitung(s)}</span>
            </button>
          ))}
        </div>
        <input type="search" aria-label="Cari pesanan" placeholder="Cari nomor, nama, atau nomor WA" className="w-full md:w-72"
          value={kata} onChange={(e) => setKata(e.target.value)} />
      </div>
      {list.length ? (
        list.map((o) => <KartuPesanan key={o.id} o={o} opsi={opsi} buka={terbuka.has(o.id)} onBuka={() => ubahBuka(o.id)} onUbah={onUbah} />)
      ) : (
        <div className="empty">{orders.length ? "Tidak ada pesanan yang cocok." : "Belum ada pesanan. Pesanan dari halaman Keranjang akan muncul di sini."}</div>
      )}
    </section>
  );
}
