"use client";
// Jenis parfum (kadar konsentrasi). Kadar minyak menentukan banyaknya bibit, jadi juga harga racikan.
import { useState } from "react";
import { pesanGalat } from "@/lib/client/api";
import { toast } from "@/lib/client/toast";
import { rupiah } from "@/lib/shared/format";
import { hitungHarga } from "@/lib/shared/opsi";
import type { HargaRacik, Jenis } from "@/lib/shared/types";
import { TombolYakin } from "@/components/umum/TombolYakin";
import { apiAdmin } from "./api-admin";

// faktor (pengali harga lama) tidak dipakai lagi untuk harga, tapi tetap dikirim supaya data lama tetap utuh
const KOSONG = { nama: "", kadar: "", persen: "18", ketahanan: "", faktor: "1" };

export function KelolaJenis({ jenis, setJenis, hargaRacik }: { jenis: Jenis[]; setJenis: (j: Jenis[]) => void; hargaRacik: HargaRacik }) {
  const [edit, setEdit] = useState<string | null>(null);
  const [isi, setIsi] = useState(KOSONG);
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const persenIsi = Number(isi.persen) || 0;
  // Racikan 50 ml tanpa tambahan botol & label
  const contoh50 = hitungHarga({ konsentrasi: "contoh", ukuran: 50, bentuk: "kotak-lebar" },
    [{ id: "contoh", nama: "", kadar: "", persen: persenIsi, ketahanan: "", faktor: 1 }], hargaRacik).total;

  const reset = () => {
    setEdit(null);
    setIsi(KOSONG);
    setGalat("");
  };
  const ubah = (k: keyof typeof KOSONG) => ({ value: isi[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setIsi({ ...isi, [k]: e.target.value }) });

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setGalat("");
    setSibuk(true);
    try {
      setJenis(await apiAdmin<Jenis[]>(edit ? `/api/admin/jenis/${encodeURIComponent(edit)}` : "/api/admin/jenis", edit ? "PUT" : "POST", isi));
      toast(edit ? "Jenis parfum diperbarui" : "Jenis parfum ditambahkan");
      reset();
    } catch (err) {
      setGalat(pesanGalat(err));
    } finally {
      setSibuk(false);
    }
  }

  async function hapus(c: Jenis) {
    try {
      setJenis(await apiAdmin<Jenis[]>(`/api/admin/jenis/${encodeURIComponent(c.id)}`, "DELETE"));
      toast(`${c.nama} dihapus`);
      if (edit === c.id) reset();
    } catch (err) {
      toast(pesanGalat(err));
    }
  }

  return (
    <div className="grid items-start gap-4 md:grid-cols-[300px_1fr]">
      <form className="panel grid gap-3" onSubmit={simpan}>
        <h3 className="m-0">{edit ? `Edit ${jenis.find((c) => c.id === edit)?.nama ?? ""}` : "Tambah jenis"}</h3>
        <div><label htmlFor="jNama">Nama jenis</label><input id="jNama" className="w-full" maxLength={40} placeholder="mis. Eau de Parfum (EDP)" required {...ubah("nama")} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label htmlFor="jKadar">Teks kadar</label><input id="jKadar" className="w-full" maxLength={20} placeholder="15-20%" {...ubah("kadar")} /></div>
          <div><label htmlFor="jPersen">Kadar minyak (%)</label><input id="jPersen" className="w-full" type="number" min={1} max={40} step={1} required {...ubah("persen")} /></div>
        </div>
        <div><label htmlFor="jTahan">Ketahanan</label><input id="jTahan" className="w-full" maxLength={20} placeholder="5-8 jam" {...ubah("ketahanan")} /></div>
        <p className="hint m-0">
          Contoh: racikan 50 ml berisi {String(Math.round(persenIsi * 5) / 10).replace(".", ",")} ml bibit = {rupiah(contoh50)} (belum termasuk botol &amp; label).
        </p>
        {galat && <p className="form-err m-0" role="alert">{galat}</p>}
        <div className="flex gap-2">
          <button className="btn btn-kecil" disabled={sibuk}>{edit ? "Simpan" : "Tambah jenis"}</button>
          {edit && <button type="button" className="btn btn-ghost btn-kecil" onClick={reset}>Batal</button>}
        </div>
      </form>

      <div className="grid gap-2.5">
        {jenis.map((c) => (
          <div key={c.id} className={`panel flex flex-wrap items-center justify-between gap-3 ${edit === c.id ? "ring-2 ring-tinta" : ""}`}>
            <div>
              <b>{c.nama}</b>
              <small className="block text-redup">Kadar {c.kadar} · minyak {c.persen}% · tahan {c.ketahanan || "-"}</small>
            </div>
            <div className="flex gap-1.5">
              <button type="button" className="btn btn-ghost btn-kecil" onClick={() => {
                setEdit(c.id);
                setIsi({ nama: c.nama, kadar: c.kadar, persen: String(c.persen), ketahanan: c.ketahanan, faktor: String(c.faktor) });
                setGalat("");
              }}>Edit</button>
              <TombolYakin onYakin={() => hapus(c)} label={`Hapus ${c.nama}`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
