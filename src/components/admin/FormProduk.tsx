"use client";
// Lembar form tambah / edit produk katalog.
import { useEffect, useState } from "react";
import { pesanGalat } from "@/lib/client/api";
import { botolSvgUrl } from "@/lib/client/botol-svg";
import { toast } from "@/lib/client/toast";
import { jenisBawaan } from "@/lib/shared/opsi";
import type { Gender, Jenis, Opsi, Produk } from "@/lib/shared/types";
import { Ikon } from "@/components/umum/Ikon";
import { apiAdmin } from "./api-admin";
import { FotoProduk } from "./FotoProduk";

interface Props {
  produk: Produk | null; // null = tambah baru
  opsi: Opsi;
  jenis: Jenis[];
  onSimpan: (p: Produk, baru: boolean) => void;
  onProduk: (p: Produk) => void;
  onTutup: () => void;
}

export function FormProduk({ produk, opsi, jenis, onSimpan, onProduk, onTutup }: Props) {
  const p = produk;
  const [nama, setNama] = useState(p?.nama ?? "");
  const [keluarga, setKeluarga] = useState(p?.keluarga ?? "");
  const [gender, setGender] = useState<Gender>(p?.gender ?? "unisex");
  const [deskripsi, setDeskripsi] = useState(p?.deskripsi ?? "");
  const [notes, setNotes] = useState({ top: p?.notes.top.join(", ") ?? "", heart: p?.notes.heart.join(", ") ?? "", base: p?.notes.base.join(", ") ?? "" });
  const [konsentrasi, setKonsentrasi] = useState(p?.konsentrasi ?? jenisBawaan(jenis).id);
  const [bentuk, setBentuk] = useState(p?.botol.bentuk ?? "kotak-lebar");
  const [warna, setWarna] = useState(p?.botol.warna ?? "#e8a15c");
  const [harga, setHarga] = useState<Record<number, string>>(() =>
    Object.fromEntries(opsi.sizes.map((s) => [s.ml, String(p?.varian.find((v) => v.ukuran === s.ml)?.harga ?? "")])));
  const [terlaris, setTerlaris] = useState(Boolean(p?.terlaris));
  const [baru, setBaru] = useState(p ? Boolean(p.baru) : true);
  const [antrean, setAntrean] = useState<string[]>([]);
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);

  // Tutup dengan Esc & kunci gulir halaman di belakang
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onTutup();
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [onTutup]);

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setGalat("");
    setSibuk(true);
    const body = {
      nama, keluarga, gender, deskripsi, notes, konsentrasi, botol: { bentuk, warna }, terlaris, baru,
      varian: Object.entries(harga).filter(([, h]) => h).map(([ml, h]) => ({ ukuran: Number(ml), harga: Number(h) })),
    };
    try {
      let hasil = await apiAdmin<Produk>(p ? `/api/admin/products/${encodeURIComponent(p.id)}` : "/api/admin/products", p ? "PUT" : "POST", body);
      // Unggah foto yang dipilih saat menambah produk baru
      for (const gambar of p ? [] : antrean) {
        try {
          hasil = await apiAdmin<Produk>(`/api/admin/products/${encodeURIComponent(hasil.id)}/foto`, "POST", { gambar });
        } catch (err) {
          toast(`Foto gagal diunggah: ${pesanGalat(err)}`);
        }
      }
      onSimpan(hasil, !p);
    } catch (err) {
      setGalat(pesanGalat(err));
    } finally {
      setSibuk(false);
    }
  }

  const isiNotes = (k: keyof typeof notes) => ({ value: notes[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setNotes({ ...notes, [k]: e.target.value }) });

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="judulForm" className="fixed inset-0 z-40 flex items-end justify-center bg-black/35 backdrop-blur-[2px] md:items-center md:p-6"
      onClick={(e) => e.target === e.currentTarget && onTutup()}>
      <form onSubmit={simpan} className="max-h-[92vh] w-full max-w-[760px] animate-naik overflow-y-auto rounded-t-[26px] bg-white p-5 md:rounded-[26px] md:p-7">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="judulForm" className="m-0">{p ? `Edit ${p.nama}` : "Tambah produk"}</h2>
          <button type="button" aria-label="Tutup" className="inline-grid size-9 place-items-center rounded-full hover:bg-panel" onClick={onTutup}><Ikon nama="tutup" /></button>
        </div>

        <div className="grid gap-4 md:grid-cols-[150px_1fr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="Pratinjau botol" className="mx-auto h-[200px] w-[150px] rounded-2xl bg-panel"
            src={botolSvgUrl({ bentuk, warna, tutup: "#b8925a", ukuran: 100, nama: nama.split(" ")[0] ?? "" }, false)} />
          <div className="grid gap-3">
            <div><label htmlFor="pNama">Nama parfum</label><input id="pNama" className="w-full" required maxLength={60} autoFocus value={nama} onChange={(e) => setNama(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label htmlFor="pKeluarga">Keluarga aroma</label><input id="pKeluarga" className="w-full" maxLength={60} placeholder="mis. Floral, Woody" value={keluarga} onChange={(e) => setKeluarga(e.target.value)} /></div>
              <div>
                <label htmlFor="pGender">Untuk</label>
                <select id="pGender" className="w-full" value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
                  <option value="unisex">Unisex</option><option value="wanita">Wanita</option><option value="pria">Pria</option>
                </select>
              </div>
            </div>
            <div><label htmlFor="pDesk">Deskripsi</label><textarea id="pDesk" className="min-h-[70px] w-full" maxLength={400} value={deskripsi} onChange={(e) => setDeskripsi(e.target.value)} /></div>
          </div>
        </div>

        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <div><label htmlFor="pTop">Top notes</label><input id="pTop" className="w-full" placeholder="Bergamot, Lemon" {...isiNotes("top")} /></div>
          <div><label htmlFor="pHeart">Heart notes</label><input id="pHeart" className="w-full" placeholder="Mawar, Melati" {...isiNotes("heart")} /></div>
          <div><label htmlFor="pBase">Base notes</label><input id="pBase" className="w-full" placeholder="Vanila, Musk" {...isiNotes("base")} /></div>
        </div>
        <p className="hint mt-1">Pisahkan aroma dengan koma.</p>

        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
          <div>
            <label htmlFor="pKonsentrasi">Jenis</label>
            <select id="pKonsentrasi" className="w-full" value={konsentrasi} onChange={(e) => setKonsentrasi(e.target.value)}>
              {jenis.map((c) => <option key={c.id} value={c.id}>{c.nama}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="pBentuk">Bentuk botol</label>
            <select id="pBentuk" className="w-full" value={bentuk} onChange={(e) => setBentuk(e.target.value)}>
              {opsi.shapes.map((s) => <option key={s.id} value={s.id}>{s.nama}</option>)}
            </select>
          </div>
          <div><label htmlFor="pWarna">Warna cairan</label><input id="pWarna" type="color" className="h-[46px] w-full p-1" value={warna} onChange={(e) => setWarna(e.target.value)} /></div>
        </div>

        <fieldset className="mt-4 border-0 p-0">
          <legend className="mb-1.5 text-sm font-semibold">Harga per ukuran <span className="hint font-normal">(kosongkan jika ukuran tidak dijual)</span></legend>
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
            {opsi.sizes.map((s) => (
              <label key={s.ml} className="m-0 grid gap-1 text-xs font-normal text-redup">
                {s.ml} ml
                <input type="number" min={1000} step={1000} inputMode="numeric" placeholder="Rp" value={harga[s.ml]}
                  onChange={(e) => setHarga({ ...harga, [s.ml]: e.target.value })} />
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-4">
          <p className="mb-1.5 text-sm font-semibold">
            Foto katalog <span className="hint font-normal">(maks. 6 foto JPG/PNG/WebP; foto pertama tampil di katalog. Tanpa foto, katalog memakai botol 3D)</span>
          </p>
          <FotoProduk produk={p} antrean={antrean} setAntrean={setAntrean} onProduk={onProduk} />
        </div>

        <div className="mt-4 flex flex-wrap gap-5 text-sm">
          <label className="m-0 flex items-center gap-2 font-normal"><input type="checkbox" checked={terlaris} onChange={(e) => setTerlaris(e.target.checked)} /> Tampilkan di Terlaris</label>
          <label className="m-0 flex items-center gap-2 font-normal"><input type="checkbox" checked={baru} onChange={(e) => setBaru(e.target.checked)} /> Tampilkan di Baru Datang</label>
        </div>

        {galat && <p className="form-err mt-3 mb-0" role="alert">{galat}</p>}
        <div className="sticky -bottom-5 -mx-5 mt-5 flex justify-end gap-2.5 border-t border-garis bg-white px-5 py-3.5 md:-bottom-7 md:-mx-7 md:px-7">
          <button type="button" className="btn btn-ghost" onClick={onTutup}>Batal</button>
          <button className="btn" disabled={sibuk}>{sibuk ? "Menyimpan…" : "Simpan produk"}</button>
        </div>
      </form>
    </div>
  );
}
