"use client";
// Langkah 2: bentuk botol, ukuran, warna kaca & tutup, dan nama di label.
import { rupiah } from "@/lib/shared/format";
import type { Opsi } from "@/lib/shared/types";
import { BotolGambar } from "@/components/umum/BotolGambar";
import { Blok, isianLembut, labelKecil } from "./Blok";
import { NAMA_WARNA, WARNA_KACA, WARNA_TUTUP, type BotolRacik } from "./data-racik";

interface Props {
  opsi: Opsi;
  botol: BotolRacik;
  onUbah: (b: Partial<BotolRacik>) => void;
}

function Swatch({ warna, pilih, onPilih }: { warna: string[]; pilih: string; onPilih: (c: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {warna.map((c) => (
        <button key={c} type="button" aria-label={NAMA_WARNA[c] ?? c} aria-pressed={pilih === c} onClick={() => onPilih(c)} style={{ background: c }}
          className={`size-8 rounded-full border-2 border-white transition-transform hover:scale-110 ${pilih === c ? "shadow-[0_0_0_2px_var(--color-tinta)]" : "shadow-[0_0_0_1px_var(--color-garis)]"}`} />
      ))}
    </div>
  );
}

export function LangkahBotol({ opsi, botol, onUbah }: Props) {
  return (
    <>
      <Blok huruf="A" judul="Bentuk botol" ket="Botol diputar langsung di pratinjau.">
        <div className="grid grid-cols-3 gap-2.5">
          {opsi.shapes.map((s) => (
            <button key={s.id} type="button" aria-pressed={botol.bentuk === s.id} onClick={() => onUbah({ bentuk: s.id })}
              className={`rounded-[14px] border-[1.5px] px-1.5 py-2.5 text-center text-xs transition ${botol.bentuk === s.id ? "border-tinta bg-[#f9f4fd] shadow-[0_0_0_1px_var(--color-tinta)]" : "border-garis bg-white hover:border-[#c9c9ce]"}`}>
              <span className="mx-auto mb-0.5 block h-[78px] w-[60px] overflow-hidden rounded-[10px]">
                <BotolGambar botol={{ bentuk: s.id, warna: "#f1dcb8", tutup: "#c0c0c0" }} w={180} h={240} latar="#ffffff" />
              </span>
              {s.nama}<br /><span className="hint">{s.tambahan ? "+" + rupiah(s.tambahan) : "Gratis"}</span>
            </button>
          ))}
        </div>
      </Blok>

      <Blok huruf="B" judul="Ukuran & warna">
        <span className={labelKecil}>Ukuran</span>
        <div className="mb-[18px] flex flex-wrap gap-2" role="radiogroup" aria-label="Ukuran botol">
          {opsi.sizes.map((s) => (
            <button key={s.ml} type="button" role="radio" aria-checked={s.ml === botol.ukuran} onClick={() => onUbah({ ukuran: s.ml })}
              className={`inline-flex items-baseline gap-1.5 rounded-xl border-[1.5px] px-4 py-2 text-sm ${s.ml === botol.ukuran ? "border-tinta bg-tinta text-white" : "border-garis bg-white"}`}>
              {s.ml} ml{s.ml === 10 && <small className={s.ml === botol.ukuran ? "text-[#ddd]" : "text-redup"}>travel</small>}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><span className={labelKecil}>Warna kaca</span><Swatch warna={WARNA_KACA} pilih={botol.warna} onPilih={(warna) => onUbah({ warna })} /></div>
          <div><span className={labelKecil}>Warna tutup</span><Swatch warna={WARNA_TUTUP} pilih={botol.tutup} onPilih={(tutup) => onUbah({ tutup })} /></div>
        </div>
      </Blok>

      <Blok huruf="C" judul={<label htmlFor="namaParfum" className="m-0 text-[1.08rem]">Nama di label</label>} ket="Maksimal 18 huruf, tambahan Rp15.000. Kosongkan jika tidak perlu.">
        <input id="namaParfum" maxLength={18} value={botol.namaParfum} onChange={(e) => onUbah({ namaParfum: e.target.value })} placeholder="mis. Senja Rindu" className={isianLembut} />
      </Blok>
    </>
  );
}
