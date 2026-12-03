"use client";
// Pratinjau botol 3D di samping (di HP di atas), legenda isi botol, dan rincian harga.
import { useRef, useState } from "react";
import { rupiah } from "@/lib/shared/format";
import type { HasilHarga, LapisanCairan, StateBotol } from "@/lib/shared/types";
import { Botol3D, type KendaliBotol3D } from "@/components/umum/Botol3D";

/** diAtasDiPonsel: di ponsel tampil di atas isian (langkah botol & ringkasan); di langkah 1 tampil setelah isian. */
export function Pratinjau({ botol, lapisan, harga, diAtasDiPonsel = true }: { botol: StateBotol; lapisan: LapisanCairan[]; harga: HasilHarga; diAtasDiPonsel?: boolean }) {
  const kendali = useRef<KendaliBotol3D>(null);
  const [tanpa3d, setTanpa3d] = useState(false);
  return (
    <aside data-muncul className={`panel ${diAtasDiPonsel ? "-order-1" : ""} p-3 text-center md:sticky md:top-[88px] md:order-none md:p-[18px]`}>
      <Botol3D ref={kendali} botol={botol} onGagal={() => setTanpa3d(true)}
        className="h-[260px] rounded-2xl bg-[radial-gradient(120%_90%_at_50%_20%,#ffffff_0%,var(--color-panel)_70%)] md:h-[420px]" />
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs">
        {lapisan.length ? (
          <>
            <span className="hint">Isi botol:</span>
            {[...lapisan].reverse().map((l) => (
              <span key={l.key} className="inline-flex items-center gap-1.5 rounded-full bg-panel py-0.5 pr-2.5 pl-1.5 whitespace-nowrap">
                <span className="dot size-[11px]" style={{ background: l.color }} />{l.nama}
              </span>
            ))}
          </>
        ) : (
          <span className="hint">Tambahkan aroma untuk melihat warnanya mengisi botol.</span>
        )}
      </div>
      <div className="mt-3 flex items-center justify-center gap-2.5 text-left text-xs md:justify-between">
        <span className="hint hidden md:inline">{tanpa3d ? "Pratinjau 3D tidak didukung browser ini" : "Seret untuk memutar, scroll atau cubit untuk zoom"}</span>
        {!tanpa3d && <button type="button" className="btn btn-ghost btn-kecil flex-none whitespace-nowrap" onClick={() => kendali.current?.resetView()}>Putar otomatis</button>}
      </div>
      <table className="mt-4 hidden w-full border-collapse rounded-[14px] bg-panel text-left text-sm tabular-nums md:table">
        <tbody>
          {harga.rincian.map((r) => (
            <tr key={r.label} className="border-b border-dashed border-[#e2e2e5]"><td className="py-1.5 pl-3.5">{r.label}</td><td className="pr-3.5 text-right">{rupiah(r.harga)}</td></tr>
          ))}
          <tr className="font-semibold"><td className="pt-2.5 pb-2 pl-3.5">Total per botol</td><td className="pr-3.5 text-right">{rupiah(harga.total)}</td></tr>
        </tbody>
      </table>
    </aside>
  );
}
