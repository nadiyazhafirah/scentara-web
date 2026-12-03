"use client";
// Tab Produk: daftar katalog + tombol tambah / edit / hapus.
import { useCallback, useState } from "react";
import { pesanGalat } from "@/lib/client/api";
import { toast } from "@/lib/client/toast";
import { rupiah } from "@/lib/shared/format";
import type { Jenis, Opsi, Produk } from "@/lib/shared/types";
import { BotolGambar } from "@/components/umum/BotolGambar";
import { FotoKatalog } from "@/components/umum/FotoKatalog";
import { TombolYakin } from "@/components/umum/TombolYakin";
import { apiAdmin } from "./api-admin";
import { FormProduk } from "./FormProduk";

interface Props {
  products: Produk[];
  setProducts: (fn: (list: Produk[]) => Produk[]) => void;
  opsi: Opsi;
  jenis: Jenis[];
}

export function TabProduk({ products, setProducts, opsi, jenis }: Props) {
  const [form, setForm] = useState<{ id: string | null } | null>(null);
  const ganti = useCallback((p: Produk) => setProducts((l) => l.map((x) => (x.id === p.id ? p : x))), [setProducts]);
  const tutup = useCallback(() => setForm(null), []);

  async function hapus(p: Produk) {
    try {
      await apiAdmin(`/api/admin/products/${encodeURIComponent(p.id)}`, "DELETE");
      setProducts((l) => l.filter((x) => x.id !== p.id));
      toast(`${p.nama} dihapus`);
    } catch (e) {
      toast(pesanGalat(e));
    }
  }

  const sedangDiedit = form?.id ? products.find((x) => x.id === form.id) ?? null : null;
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="m-0">Katalog produk</h2><p className="hint m-0">{products.length} parfum di katalog</p></div>
        <button type="button" className="btn btn-kecil" onClick={() => setForm({ id: null })}>+ Tambah produk</button>
      </div>
      {products.length ? (
        <div className="grid gap-2.5">
          {products.map((p) => (
            <div key={p.id} className="grid grid-cols-[64px_1fr] items-center gap-3.5 rounded-kartu bg-white p-3 shadow-lembut md:grid-cols-[64px_1fr_auto]">
              <div className="h-[84px] overflow-hidden rounded-xl bg-panel">
                {p.foto?.length ? <FotoKatalog file={p.foto[0]} alt="" /> : <BotolGambar botol={{ ...p.botol, nama: p.nama.split(" ")[0] }} w={180} h={240} />}
              </div>
              <div className="grid min-w-0 gap-0.5 text-sm">
                <b className="text-base">{p.nama}</b>
                <span className="hint">{p.keluarga} · {p.gender}</span>
                <span>{p.varian.map((v) => `${v.ukuran}ml ${rupiah(v.harga)}`).join(" · ")}</span>
                <span>
                  {p.terlaris && <span className="tag mr-1">Terlaris</span>}
                  {p.baru && <span className="tag mr-1">Baru</span>}
                  <span className="hint">{p.foto?.length ? `${p.foto.length} foto` : "Belum ada foto"}</span>
                </span>
              </div>
              <div className="col-span-full flex flex-wrap gap-1.5 md:col-span-1">
                <a className="btn btn-ghost btn-kecil" href={`/produk/${encodeURIComponent(p.id)}`} target="_blank" rel="noopener">Lihat</a>
                <button type="button" className="btn btn-ghost btn-kecil" onClick={() => setForm({ id: p.id })}>Edit</button>
                <TombolYakin onYakin={() => hapus(p)} label={`Hapus ${p.nama}`} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty">Katalog kosong. Tambahkan produk pertama.</div>
      )}
      {form && (
        <FormProduk key={form.id ?? "baru"} produk={sedangDiedit} opsi={opsi} jenis={jenis} onProduk={ganti} onTutup={tutup}
          onSimpan={(p, baru) => {
            setProducts((l) => (baru ? [...l, p] : l.map((x) => (x.id === p.id ? p : x))));
            setForm(null);
            toast(baru ? "Produk ditambahkan" : "Produk diperbarui");
          }} />
      )}
    </section>
  );
}
