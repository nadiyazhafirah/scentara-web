"use client";
// Halaman akun: form masuk/daftar, atau dasbor (pesanan, favorit, racikan, data diri).
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { setAkun } from "@/lib/client/akun";
import { api, GalatApi } from "@/lib/client/api";
import { gabungFavorit } from "@/lib/client/favorit";
import { simpanPesananSaya } from "@/lib/client/pesanan-saya";
import { toast } from "@/lib/client/toast";
import type { AkunLengkap, HargaRacik, Jenis, ProdukPublik } from "@/lib/shared/types";
import { DaftarPesananAkun } from "./DaftarPesananAkun";
import { FavoritAkun } from "./FavoritAkun";
import { FormMasuk } from "./FormMasuk";
import { ProfilAkun } from "./ProfilAkun";
import { RacikanAkun } from "./RacikanAkun";

const BAGIAN = [
  ["pesanan", "Pesanan saya"],
  ["favorit", "Favorit"],
  ["racikan", "Racikan tersimpan"],
  ["profil", "Data diri"],
] as const;
type Bagian = (typeof BAGIAN)[number][0];

interface Props {
  produk: ProdukPublik[];
  jenis: Jenis[];
  hargaRacik: HargaRacik;
  modeAwal: "masuk" | "daftar";
  lanjut: string | null;
}

export function Akun({ produk, jenis, hargaRacik, modeAwal, lanjut }: Props) {
  const router = useRouter();
  const [akun, setData] = useState<AkunLengkap | null | undefined>(undefined); // undefined = sedang memuat
  const [bagian, setBagian] = useState<Bagian>("pesanan");
  const [mode, setMode] = useState(modeAwal); // setelah keluar, form kembali ke "Masuk"

  const muat = useCallback(async () => {
    try {
      const a = await api<AkunLengkap>("/api/akun");
      setAkun(a);
      gabungFavorit(a.favorit);
      // Supaya tombol cepat di Lacak Pesanan langsung bisa dipakai
      [...a.pesanan].reverse().forEach((o) => simpanPesananSaya(o.id, a.telepon));
      setData(a);
      return true;
    } catch (e) {
      if (e instanceof GalatApi && e.status === 401) setAkun(null);
      setData(null);
      return false;
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- memuat data dari API saat komponen tampil
    muat();
    const h = location.hash.slice(1);
    if (BAGIAN.some(([k]) => k === h)) setBagian(h as Bagian);
  }, [muat]);

  function pilih(b: Bagian) {
    setBagian(b);
    history.replaceState(null, "", "#" + b);
  }

  async function keluar() {
    await api("/api/akun/keluar", "POST").catch(() => {});
    setAkun(null);
    setData(null);
    setMode("masuk");
    toast("Kamu sudah keluar");
  }

  if (akun === undefined)
    return <main className="wrap flex justify-center py-20"><span className="spinner" aria-label="Memuat" /></main>;

  if (!akun)
    return (
      <main className="wrap pt-7 pb-14">
        <FormMasuk key={mode} modeAwal={mode} onBerhasil={async () => {
          if ((await muat()) && lanjut) router.push(lanjut);
        }} />
      </main>
    );

  const bulanGabung = new Date(akun.dibuat).toLocaleDateString("id-ID", { month: "long", year: "numeric" });
  return (
    <main className="wrap pt-7 pb-14">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="mb-1">Halo, {akun.nama.split(" ")[0]}</h1>
          <p className="hint m-0">{[akun.username && `@${akun.username}`, akun.telepon || akun.email].filter(Boolean).join(" · ")} · anggota sejak {bulanGabung}</p>
        </div>
        <button type="button" className="btn btn-ghost btn-kecil" onClick={keluar}>Keluar</button>
      </div>
      <nav className="hscroll mb-5 flex gap-2" aria-label="Bagian akun">
        {BAGIAN.map(([k, label]) => (
          <button key={k} type="button" className="chip shrink-0" aria-pressed={bagian === k} onClick={() => pilih(k)}>{label}</button>
        ))}
      </nav>
      {bagian === "pesanan" && <DaftarPesananAkun pesanan={akun.pesanan} />}
      {bagian === "favorit" && <FavoritAkun produk={produk} />}
      {bagian === "racikan" && (
        <RacikanAkun racikan={akun.racikan} jenis={jenis} hargaRacik={hargaRacik}
          onHapus={(id) => setData({ ...akun, racikan: akun.racikan.filter((r) => r.id !== id) })} />
      )}
      {bagian === "profil" && (
        <ProfilAkun akun={akun} onUbah={(u) => { const baru = { ...akun, ...u }; setData(baru); setAkun(baru); }} />
      )}
    </main>
  );
}
