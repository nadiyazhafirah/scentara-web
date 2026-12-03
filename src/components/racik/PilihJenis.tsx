"use client";
// Jenis parfum (EDC/EDT/EDP/...), untuk siapa, dan bahan yang dihindari.
import type { Gender, Jenis } from "@/lib/shared/types";
import { isianLembut, labelKecil } from "./Blok";
import { GENDER } from "./data-racik";

interface Props {
  jenis: Jenis[];
  konsentrasi: string;
  gender: Gender;
  hindari: string;
  onKonsentrasi: (id: string) => void;
  onGender: (g: Gender) => void;
  onHindari: (s: string) => void;
}

export function PilihJenis({ jenis, konsentrasi, gender, hindari, onKonsentrasi, onGender, onHindari }: Props) {
  return (
    <>
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]" role="radiogroup" aria-label="Jenis parfum">
        {jenis.map((c) => {
          const on = c.id === konsentrasi;
          return (
            <button key={c.id} type="button" role="radio" aria-checked={on} onClick={() => onKonsentrasi(c.id)}
              className={`grid gap-0.5 rounded-[14px] border-[1.5px] px-3 py-2.5 text-left transition ${on ? "border-tinta bg-[#f9f4fd] shadow-[0_0_0_1px_var(--color-tinta)]" : "border-garis bg-white hover:border-[#c9c9ce]"}`}>
              <b className="text-sm leading-tight font-semibold">{c.nama}</b>
              <span className="text-xs text-redup">{c.kadar}{c.ketahanan ? ` · ${c.ketahanan}` : ""}</span>
            </button>
          );
        })}
      </div>
      <div className="grid items-end gap-4 sm:grid-cols-[auto_1fr]">
        <div>
          <span className={labelKecil} id="lblGender">Untuk</span>
          <div className="inline-flex gap-0.5 rounded-xl bg-panel p-1" role="radiogroup" aria-labelledby="lblGender">
            {GENDER.map(([id, nama]) => (
              <button key={id} type="button" role="radio" aria-checked={gender === id} onClick={() => onGender(id)}
                className={`rounded-[9px] px-3.5 py-[7px] text-sm ${gender === id ? "bg-white font-semibold text-tinta shadow-[0_1px_4px_rgba(0,0,0,0.08)]" : "text-redup"}`}>{nama}</button>
            ))}
          </div>
        </div>
        <div>
          <label className={labelKecil} htmlFor="hindari">Bahan yang dihindari <span className="hint">(opsional)</span></label>
          <input id="hindari" value={hindari} maxLength={200} onChange={(e) => onHindari(e.target.value)} placeholder="mis. vanila, oud" className={isianLembut} />
        </div>
      </div>
    </>
  );
}
