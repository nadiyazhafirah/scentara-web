"use client";
// Jendela "Masuk untuk memesan": muncul saat pembeli belum masuk dan menekan Beli Sekarang.
// Bisa berpindah ke daftar akun atau Masuk dengan Google; setelah berhasil, onBerhasil dipanggil (mis. lanjut ke checkout).
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FormAkun, type ModeAkun } from "./FormAkun";

interface Props {
  judul?: string;
  ket?: string;
  onBerhasil: () => void;
  onTutup: () => void;
}

export function ModalMasuk({ judul = "Masuk untuk memesan", ket = "Pilihanmu tetap tersimpan. Setelah masuk, kamu langsung lanjut ke checkout.", onBerhasil, onTutup }: Props) {
  const [mode, setMode] = useState<ModeAkun>("masuk");
  const kotak = useRef<HTMLDivElement>(null);
  const daftar = mode === "daftar";

  // Esc menutup, fokus ke isian pertama, dan halaman di belakang tidak ikut tergulir
  useEffect(() => {
    const tutup = (e: KeyboardEvent) => e.key === "Escape" && onTutup();
    document.addEventListener("keydown", tutup);
    const lama = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", tutup);
      document.body.style.overflow = lama;
    };
  }, [onTutup]);
  useEffect(() => { kotak.current?.querySelector("input")?.focus(); }, [mode]);

  // Portal ke body supaya posisi fixed tidak terpengaruh animasi/transform elemen induk
  return createPortal(
    <div className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-[#1d1a24]/45 p-4 backdrop-blur-sm animate-[modalMuncul_.2s_ease-out]"
      onMouseDown={(e) => e.target === e.currentTarget && onTutup()}>
      <div ref={kotak} role="dialog" aria-modal="true" aria-labelledby="judulMasuk"
        className={`relative w-full rounded-[26px] bg-white p-6 shadow-angkat sm:p-8 ${daftar ? "max-w-[480px]" : "max-w-[420px]"}`}>
        <button type="button" aria-label="Tutup" onClick={onTutup}
          className="absolute top-4 right-4 grid size-9 place-items-center rounded-full text-xl text-redup hover:bg-panel hover:text-tinta">×</button>
        <h2 id="judulMasuk" className="m-0 pr-8 text-[1.45rem]">{daftar ? "Buat akun untuk memesan" : judul}</h2>
        <p className="hint mt-1.5 mb-5">{daftar ? "Isi data singkat di bawah. Setelah itu kamu langsung lanjut ke checkout." : ket}</p>
        <FormAkun mode={mode} onMode={setMode} onBerhasil={onBerhasil} idAwal="m" tombolGanti />
        <button type="button" className="mx-auto mt-4 block text-sm font-medium text-redup hover:text-tinta" onClick={onTutup}>Nanti saja</button>
      </div>
    </div>,
    document.body,
  );
}
