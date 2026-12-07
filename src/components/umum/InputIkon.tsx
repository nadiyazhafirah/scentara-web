"use client";
// Kolom isian dengan ikon di kiri. Untuk type="password" ada tombol mata untuk menampilkan/menyembunyikan isi.
import { useState, type InputHTMLAttributes } from "react";
import { Ikon, type NamaIkon } from "./Ikon";

export function InputIkon({ ikon, type = "text", className = "", ...rest }: { ikon: NamaIkon } & InputHTMLAttributes<HTMLInputElement>) {
  const [lihat, setLihat] = useState(false);
  const sandi = type === "password";
  return (
    <div className="relative">
      <Ikon nama={ikon} ukuran={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-redup" />
      {/* suppressHydrationWarning: ekstensi browser (pengisi form/password) menyisipkan atribut seperti fdprocessedid sebelum React aktif */}
      <input type={sandi && lihat ? "text" : type} className={`w-full pl-10 ${sandi ? "pr-11" : ""} ${className}`} suppressHydrationWarning {...rest} />
      {sandi && (
        <button type="button" suppressHydrationWarning onClick={() => setLihat((v) => !v)} aria-label={lihat ? "Sembunyikan password" : "Tampilkan password"}
          className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-redup hover:text-tinta">
          <Ikon nama={lihat ? "mataTutup" : "mata"} ukuran={18} />
        </button>
      )}
    </div>
  );
}
