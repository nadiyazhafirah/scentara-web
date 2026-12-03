"use client";
// Halaman Akun saat belum masuk: tab Masuk / Daftar + Masuk dengan Google.
import { useState } from "react";
import { FormAkun, type ModeAkun } from "./FormAkun";

export function FormMasuk({ modeAwal, onBerhasil }: { modeAwal: ModeAkun; onBerhasil: () => void }) {
  const [mode, setMode] = useState<ModeAkun>(modeAwal);
  return (
    <section className="panel mx-auto max-w-[460px]">
      <h1 className="mb-1">Akun Scentara</h1>
      <p className="hint mt-0">Simpan riwayat pesanan, favorit, dan racikan parfummu di satu tempat.</p>
      <div role="tablist" className="my-4 grid grid-cols-2 gap-1 rounded-full bg-panel p-1">
        {(["masuk", "daftar"] as const).map((m) => (
          <button key={m} type="button" role="tab" aria-selected={mode === m}
            className={`rounded-full py-2 text-sm font-semibold transition ${mode === m ? "bg-white shadow-lembut" : "text-redup"}`}
            onClick={() => setMode(m)}>
            {m === "masuk" ? "Masuk" : "Daftar"}
          </button>
        ))}
      </div>
      <FormAkun mode={mode} onMode={setMode} onBerhasil={() => onBerhasil()} />
    </section>
  );
}
