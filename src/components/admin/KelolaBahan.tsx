"use client";
// Bahan aroma untuk halaman Racik: tambah, edit, hapus (dikelompokkan per lapisan).
import { useState } from "react";
import { pesanGalat } from "@/lib/client/api";
import { toast } from "@/lib/client/toast";
import type { Bahan, Lapisan } from "@/lib/shared/types";
import { TombolYakin } from "@/components/umum/TombolYakin";
import { apiAdmin } from "./api-admin";

const JUDUL: Record<Lapisan, string> = { top: "Top · kesan pertama", heart: "Heart · inti aroma", base: "Base · jejak akhir" };
const KOSONG = { nama: "", lapisan: "top" as Lapisan, warna: "#e0a0b0" };

export function KelolaBahan({ bahan, setBahan }: { bahan: Bahan[]; setBahan: (b: Bahan[]) => void }) {
  const [edit, setEdit] = useState<string | null>(null);
  const [isi, setIsi] = useState(KOSONG);
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);

  const reset = () => {
    setEdit(null);
    setIsi(KOSONG);
    setGalat("");
  };

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setGalat("");
    setSibuk(true);
    try {
      setBahan(await apiAdmin<Bahan[]>(edit ? `/api/admin/bahan/${encodeURIComponent(edit)}` : "/api/admin/bahan", edit ? "PUT" : "POST", isi));
      toast(edit ? "Bahan diperbarui" : "Bahan ditambahkan");
      reset();
    } catch (err) {
      setGalat(pesanGalat(err));
    } finally {
      setSibuk(false);
    }
  }

  async function hapus(b: Bahan) {
    try {
      setBahan(await apiAdmin<Bahan[]>(`/api/admin/bahan/${encodeURIComponent(b.id)}`, "DELETE"));
      toast(`${b.nama} dihapus`);
      if (edit === b.id) reset();
    } catch (err) {
      toast(pesanGalat(err));
    }
  }

  return (
    <div className="grid gap-4">
      {/* Form satu baris di atas, daftar per lapisan di bawah supaya kolom tidak sempit */}
      <form className="panel grid items-end gap-3 md:grid-cols-[1fr_160px_110px_auto]" onSubmit={simpan}>
        <h3 className="col-span-full m-0">{edit ? `Edit ${bahan.find((b) => b.id === edit)?.nama ?? ""}` : "Tambah bahan"}</h3>
        <div><label htmlFor="bNama">Nama bahan</label><input id="bNama" className="w-full" maxLength={40} placeholder="mis. Kenanga" required value={isi.nama} onChange={(e) => setIsi({ ...isi, nama: e.target.value })} /></div>
        <div className="contents">
          <div>
            <label htmlFor="bLapisan">Lapisan</label>
            <select id="bLapisan" className="w-full" value={isi.lapisan} onChange={(e) => setIsi({ ...isi, lapisan: e.target.value as Lapisan })}>
              <option value="top">Top</option><option value="heart">Heart</option><option value="base">Base</option>
            </select>
          </div>
          <div><label htmlFor="bWarna">Warna</label><input id="bWarna" type="color" className="h-[46px] w-full p-1" value={isi.warna} onChange={(e) => setIsi({ ...isi, warna: e.target.value })} /></div>
        </div>
        <div className="flex h-[46px] items-center gap-2">
          <button className="btn btn-kecil" disabled={sibuk}>{edit ? "Simpan" : "Tambah bahan"}</button>
          {edit && <button type="button" className="btn btn-ghost btn-kecil" onClick={reset}>Batal</button>}
        </div>
        {galat && <p className="form-err col-span-full m-0" role="alert">{galat}</p>}
      </form>

      <div className="grid gap-3 md:grid-cols-3">
        {(Object.keys(JUDUL) as Lapisan[]).map((lap) => (
          <div key={lap} className="panel">
            <h3 className="mt-0 mb-2 text-base">{JUDUL[lap]}</h3>
            {bahan.filter((b) => b.lapisan === lap).map((b) => (
              <div key={b.id} className={`flex items-center gap-2 border-b border-garis py-2 last:border-0 ${edit === b.id ? "-mx-2 rounded-xl bg-panel px-2" : ""}`}>
                <span className="dot shrink-0" style={{ background: b.warna }} />
                <b className="flex-1 font-medium">{b.nama}</b>
                <button type="button" className="btn btn-ghost btn-kecil" onClick={() => { setEdit(b.id); setIsi({ nama: b.nama, lapisan: b.lapisan, warna: b.warna }); setGalat(""); }}>Edit</button>
                <TombolYakin onYakin={() => hapus(b)} label={`Hapus ${b.nama}`} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
