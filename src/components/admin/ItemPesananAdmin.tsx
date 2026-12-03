// Satu item di detail pesanan admin; racikan custom menampilkan resep lengkap untuk peracik.
import { rupiah } from "@/lib/shared/format";
import type { ItemPesanan, NoteFormula, Opsi } from "@/lib/shared/types";
import { BotolGambar } from "@/components/umum/BotolGambar";

function BarisResep({ label, notes }: { label: string; notes?: NoteFormula[] }) {
  if (!notes?.length) return null;
  return (
    <div className="grid grid-cols-[52px_1fr] gap-2 py-0.5 text-sm">
      <span className="text-redup">{label}</span>
      <span>{notes.map((n, i) => <span key={i}>{i > 0 && ", "}{n.bahan} <b>{n.persen}%</b></span>)}</span>
    </div>
  );
}

export function ItemPesananAdmin({ it, opsi }: { it: ItemPesanan; opsi: Opsi }) {
  const b = it.botol ?? {};
  const f = it.formula;
  const namaJenis = opsi.concentrations.find((c) => c.id === it.konsentrasi)?.nama ?? it.konsentrasi ?? "-";
  const namaBentuk = opsi.shapes.find((s) => s.id === b.bentuk)?.nama ?? b.bentuk ?? "-";
  return (
    <div className="grid grid-cols-[64px_1fr_auto] gap-3.5 border-b border-garis py-3 last:border-0">
      <div className="h-[86px] overflow-hidden rounded-xl bg-white">
        <BotolGambar botol={{ ...b, nama: b.nama || b.namaParfum || "" }} w={150} h={200} latar="#ffffff" />
      </div>
      <div className="min-w-0">
        <b>{it.nama}</b> <span className="tag">{it.paket === "sampel" ? "Sampel" : it.tipe === "custom" ? "Custom" : "Katalog"}</span>
        <br />
        <span className="hint">{it.ukuran} ml · {it.qty || 1} × {rupiah(it.harga)}</span>
        {it.paket === "sampel" && (
          <div className="mt-2.5 grid gap-2">
            <small className="text-redup">Jenis: {namaJenis}. Racik {it.varian?.length ?? 0} botol kecil sesuai resep di bawah.</small>
            {(it.varian ?? []).map((v, k) => (
              <div key={k} className="rounded-xl bg-white p-3">
                <b>Sampel {k + 1}: {v.label}</b>
                <BarisResep label="Top" notes={v.formula.top_notes} />
                <BarisResep label="Heart" notes={v.formula.heart_notes} />
                <BarisResep label="Base" notes={v.formula.base_notes} />
              </div>
            ))}
            {it.cerita && <p className="hint my-0">Cerita pelanggan: “{it.cerita}”</p>}
          </div>
        )}
        {it.tipe === "custom" && it.paket !== "sampel" && (
          <>
            <div className="my-2.5 grid grid-cols-2 gap-2 text-sm">
              <div><small className="block text-redup">Jenis</small>{namaJenis}</div>
              <div><small className="block text-redup">Bentuk botol</small>{namaBentuk}</div>
              <div>
                <small className="block text-redup">Warna kaca / tutup</small>
                <span className="dot" style={{ background: b.warna }} /> <span className="dot" style={{ background: b.tutup }} />
              </div>
              <div><small className="block text-redup">Nama di label</small>{b.namaParfum || b.nama || "(tanpa nama)"}</div>
            </div>
            <div className="rounded-xl bg-white p-3">
              <b>Resep racikan</b> {f?.keluarga_aroma && <span className="tag">{f.keluarga_aroma}</span>}
              <BarisResep label="Top" notes={f?.top_notes} />
              <BarisResep label="Heart" notes={f?.heart_notes} />
              <BarisResep label="Base" notes={f?.base_notes} />
              {f?.penyesuaian?.length ? <p className="hint mb-0">Disesuaikan pelanggan: {f.penyesuaian.join(" → ")}</p> : null}
              {it.cerita && <p className="hint mb-0">Cerita pelanggan: “{it.cerita}”</p>}
              {f?.catatan_peracik && <p className="hint mb-0">Catatan peracik: {f.catatan_peracik}</p>}
            </div>
          </>
        )}
      </div>
      <div className="text-right font-semibold">{rupiah(it.subtotal ?? it.harga * (it.qty || 1))}</div>
    </div>
  );
}
