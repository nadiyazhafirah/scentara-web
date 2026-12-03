"use client";
// Tab Toko: harga racikan custom, wilayah & tarif ongkir per kg untuk tiap layanan, serta rekening tujuan transfer.
import { useState } from "react";
import { pesanGalat } from "@/lib/client/api";
import { toast } from "@/lib/client/toast";
import { rupiah } from "@/lib/shared/format";
import { HARGA_RACIK_BAWAAN, hitungHarga } from "@/lib/shared/opsi";
import type { HargaRacik, Jenis, PengaturanToko, Rekening } from "@/lib/shared/types";
import { apiAdmin } from "./api-admin";

interface Props {
  awal: PengaturanToko;
  jenis: Jenis[];
  onSimpan: (p: PengaturanToko) => void;
}

const salin = (p: PengaturanToko): PengaturanToko => JSON.parse(JSON.stringify(p));
const isianKecil = "w-full min-w-0 px-2.5! py-2! text-sm";

const ISIAN_HARGA: { kunci: keyof HargaRacik; label: string; satuan: string; langkah: number }[] = [
  { kunci: "bibitPerMl", label: "Harga bibit parfum", satuan: "per ml", langkah: 100 },
  { kunci: "alkoholPerMl", label: "Harga alkohol", satuan: "per ml", langkah: 50 },
  { kunci: "jasaRacik", label: "Jasa racik", satuan: "per botol", langkah: 1000 },
  { kunci: "labelNama", label: "Label nama custom", satuan: "per botol", langkah: 1000 },
  { kunci: "hargaMinimal", label: "Harga mulai (minimal)", satuan: "per botol", langkah: 5000 },
];
const CONTOH_HARGA = [{ ml: 30, jenis: "edt" }, { ml: 50, jenis: "edp" }, { ml: 100, jenis: "extrait" }];

export function TabToko({ awal, jenis, onSimpan }: Props) {
  const [p, setP] = useState(() => salin({ ...awal, hargaRacik: { ...HARGA_RACIK_BAWAAN, ...awal.hargaRacik } }));
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const { wilayah, kurir } = p.tarif;

  // Semua perubahan lewat salinan supaya React tahu ada yang berubah
  const ubah = (fn: (x: PengaturanToko) => void) =>
    setP((lama) => {
      const x = salin(lama);
      fn(x);
      return x;
    });

  function tambahWilayah() {
    ubah((x) => {
      x.tarif.wilayah.push({ id: "", nama: "", cod: false });
      x.tarif.kurir.forEach((k) => {
        k.tarif.push(0);
        k.estimasi.push("");
      });
    });
  }
  function hapusWilayah(i: number) {
    ubah((x) => {
      x.tarif.wilayah.splice(i, 1);
      x.tarif.kurir.forEach((k) => {
        k.tarif.splice(i, 1);
        k.estimasi.splice(i, 1);
      });
    });
  }

  async function simpan() {
    setGalat("");
    setSibuk(true);
    try {
      const hasil = await apiAdmin<PengaturanToko>("/api/admin/pengaturan", "PUT", p);
      setP(salin(hasil));
      onSimpan(hasil);
      toast("Pengaturan toko disimpan");
    } catch (e) {
      setGalat(pesanGalat(e));
    } finally {
      setSibuk(false);
    }
  }

  const ubahRek = (i: number, kunci: keyof Rekening, v: string) => ubah((x) => void (x.rekening[i][kunci] = v));

  const contoh = CONTOH_HARGA.map(({ ml, jenis: id }) => {
    const j = jenis.find((x) => x.id === id) ?? jenis[0];
    return j && { ml, j, total: hitungHarga({ konsentrasi: j.id, ukuran: ml, bentuk: "kotak-lebar" }, jenis, p.hargaRacik).total };
  }).filter(Boolean) as { ml: number; j: Jenis; total: number }[];

  return (
    <section className="grid gap-6">
      <div>
        <h2 className="m-0">Harga racikan custom</h2>
        <p className="hint mt-0">
          Semua bahan harganya sama. Harga = bibit (ukuran × kadar minyak jenis) × harga bibit + sisa isi × harga alkohol + jasa racik,
          lalu ditambah biaya bentuk botol dan label nama bila diisi. Persen tiap bahan tidak mengubah harga.
        </p>
        <div className="panel grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ISIAN_HARGA.map((f) => (
            <div key={f.kunci}>
              <label htmlFor={`hr-${f.kunci}`}>{f.label} <span className="font-normal text-redup">({f.satuan})</span></label>
              <input id={`hr-${f.kunci}`} type="number" min={0} step={f.langkah} inputMode="numeric" className="w-full"
                value={p.hargaRacik[f.kunci]} onChange={(e) => ubah((x) => void (x.hargaRacik[f.kunci] = Number(e.target.value)))} />
            </div>
          ))}
        </div>
        {contoh.length > 0 && (
          <p className="hint mb-0">
            Contoh harga (botol tanpa tambahan, tanpa label):{" "}
            {contoh.map((c, i) => (
              <span key={c.ml}>{i > 0 && " · "}{c.ml} ml {c.j.nama.match(/\((.*)\)/)?.[1] ?? c.j.nama} ({c.j.persen}%) = <b>{rupiah(c.total)}</b></span>
            ))}
          </p>
        )}
      </div>

      <div>
        <h2 className="m-0">Ongkos kirim</h2>
        <p className="hint mt-0">
          Tarif per kg untuk tiap wilayah. Ongkir = tarif × berat yang ditagih (dibulatkan ke atas, minimal 1 kg).
          Isi <b>0</b> bila layanan tidak tersedia ke wilayah itu. Estimasi diisi dalam hari, mis. <b>2-3</b>.
        </p>
        <div className="panel overflow-x-auto p-0!">
          <table className="w-full min-w-[980px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-garis text-left text-xs text-redup">
                <th className="w-[260px] px-3 py-2.5 font-medium">Wilayah tujuan</th>
                <th className="px-2 py-2.5 text-center font-medium">COD</th>
                {kurir.map((k, ki) => (
                  <th key={k.id} className="px-2 py-2.5 font-medium">
                    <input aria-label={`Nama layanan ${ki + 1}`} className={`${isianKecil} font-semibold`} maxLength={30} value={k.nama}
                      onChange={(e) => ubah((x) => void (x.tarif.kurir[ki].nama = e.target.value))} />
                    <span className="mt-1 grid grid-cols-[1fr_72px] gap-1.5 px-0.5"><span>Rp / kg</span><span>Hari</span></span>
                  </th>
                ))}
                <th className="px-2 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {wilayah.map((w, i) => (
                <tr key={i} className="border-b border-garis last:border-0">
                  <td className="px-3 py-2">
                    <input aria-label={`Nama wilayah ${i + 1}`} className={isianKecil} maxLength={60} placeholder="mis. Sumatera" value={w.nama}
                      onChange={(e) => ubah((x) => void (x.tarif.wilayah[i].nama = e.target.value))} />
                  </td>
                  <td className="px-2 py-2 text-center">
                    <input type="checkbox" aria-label={`COD untuk ${w.nama || "wilayah ini"}`} checked={w.cod}
                      onChange={(e) => ubah((x) => void (x.tarif.wilayah[i].cod = e.target.checked))} />
                  </td>
                  {kurir.map((k, ki) => (
                    <td key={k.id} className="px-2 py-2">
                      <div className="grid grid-cols-[1fr_72px] gap-1.5">
                        <input type="number" min={0} step={500} inputMode="numeric" aria-label={`Tarif ${k.nama} ke ${w.nama}`} className={isianKecil}
                          value={k.tarif[i] ?? 0} onChange={(e) => ubah((x) => void (x.tarif.kurir[ki].tarif[i] = Number(e.target.value)))} />
                        <input aria-label={`Estimasi ${k.nama} ke ${w.nama}`} className={isianKecil} maxLength={12} placeholder="2-3"
                          value={k.estimasi[i] ?? ""} onChange={(e) => ubah((x) => void (x.tarif.kurir[ki].estimasi[i] = e.target.value))} />
                      </div>
                    </td>
                  ))}
                  <td className="px-2 py-2 text-right">
                    <button type="button" className="btn btn-ghost btn-kecil btn-bahaya" disabled={wilayah.length <= 1}
                      aria-label={`Hapus wilayah ${w.nama}`} onClick={() => hapusWilayah(i)}>Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <button type="button" className="btn btn-ghost btn-kecil" onClick={tambahWilayah} disabled={wilayah.length >= 30}>+ Tambah wilayah</button>
          <span className="hint">
            Contoh: 2 botol 50 ml (±0,9 kg → ditagih 1 kg) ke {wilayah[0]?.nama || "wilayah pertama"} via {kurir[1]?.nama} = {rupiah(kurir[1]?.tarif[0] ?? 0)}
          </span>
        </div>
      </div>

      <div>
        <h2 className="m-0">Rekening tujuan transfer</h2>
        <p className="hint mt-0">Ditampilkan ke pembeli saat membayar DP dan pelunasan. Maksimal 5 rekening.</p>
        <div className="grid gap-2.5">
          {p.rekening.map((r, i) => (
            <div key={i} className="panel grid items-end gap-2.5 py-3.5! md:grid-cols-[160px_1fr_1fr_auto]">
              <div><label htmlFor={`rb-${i}`}>Bank</label><input id={`rb-${i}`} className="w-full" maxLength={30} placeholder="mis. BCA" value={r.bank} onChange={(e) => ubahRek(i, "bank", e.target.value)} /></div>
              <div><label htmlFor={`rn-${i}`}>Nomor rekening</label><input id={`rn-${i}`} className="w-full" inputMode="numeric" maxLength={30} value={r.nomor} onChange={(e) => ubahRek(i, "nomor", e.target.value)} /></div>
              <div><label htmlFor={`ra-${i}`}>Atas nama</label><input id={`ra-${i}`} className="w-full" maxLength={60} value={r.atasNama} onChange={(e) => ubahRek(i, "atasNama", e.target.value)} /></div>
              <button type="button" className="btn btn-ghost btn-kecil btn-bahaya h-[46px]" disabled={p.rekening.length <= 1}
                onClick={() => ubah((x) => void x.rekening.splice(i, 1))}>Hapus</button>
            </div>
          ))}
        </div>
        {p.rekening.length < 5 && (
          <button type="button" className="btn btn-ghost btn-kecil mt-2.5" onClick={() => ubah((x) => void x.rekening.push({ bank: "", nomor: "", atasNama: "" }))}>
            + Tambah rekening
          </button>
        )}
      </div>

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-end gap-3 rounded-full bg-white/90 px-4 py-2.5 shadow-angkat backdrop-blur">
        {galat && <p className="form-err m-0 mr-auto" role="alert">{galat}</p>}
        <button type="button" className="btn btn-ghost btn-kecil" onClick={() => { setP(salin({ ...awal, hargaRacik: { ...HARGA_RACIK_BAWAAN, ...awal.hargaRacik } })); setGalat(""); }}>Batalkan perubahan</button>
        <button type="button" className="btn btn-kecil" disabled={sibuk} onClick={simpan}>{sibuk ? "Menyimpan…" : "Simpan pengaturan"}</button>
      </div>
    </section>
  );
}
