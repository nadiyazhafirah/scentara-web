"use client";
// Gambar botol untuk kartu & daftar: tampil sebagai SVG 2D dulu, lalu diganti render 3D realistis.
import { useEffect, useState } from "react";
import { botolSvgUrl } from "@/lib/client/botol-svg";
import type { StateBotol } from "@/lib/shared/types";

interface Props {
  botol: StateBotol;
  w?: number;
  h?: number;
  latar?: string;
  className?: string;
}

export function BotolGambar({ botol, w = 360, h = 480, latar = "#f4eefb", className = "" }: Props) {
  const kunci = JSON.stringify(botol);
  const [foto, setFoto] = useState<{ kunci: string; url: string } | null>(null);

  useEffect(() => {
    let batal = false;
    // Three.js dimuat terpisah (dynamic import) supaya halaman tetap ringan
    import("@/lib/client/botol-3d")
      .then(({ fotoBotol }) => fotoBotol(JSON.parse(kunci), { w, h, latar }))
      .then((url) => !batal && setFoto({ kunci, url }))
      .catch(() => {}); // tanpa WebGL: tetap memakai gambar 2D
    return () => {
      batal = true;
    };
  }, [kunci, w, h, latar]);

  const nyata = foto?.kunci === kunci;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={`botol-img ${className}`}
      data-nyata={nyata ? "" : undefined}
      src={nyata ? foto.url : botolSvgUrl(botol)}
      width={w}
      height={h}
      alt={`Botol ${botol.nama || "parfum"}`}
    />
  );
}
