"use client";
// Pratinjau botol 3D yang bisa diputar. Bila WebGL tidak tersedia, tampil gambar 2D.
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { Botol3D as Mesin } from "@/lib/client/botol-3d";
import { botolSvg } from "@/lib/client/botol-svg";
import type { StateBotol } from "@/lib/shared/types";

export interface KendaliBotol3D {
  resetView(): void;
}

interface Props {
  botol: StateBotol;
  className?: string;
  /** Dipanggil sekali bila 3D tidak bisa dipakai. */
  onGagal?: () => void;
}

export const Botol3D = forwardRef<KendaliBotol3D, Props>(function Botol3D({ botol, className = "", onGagal }, ref) {
  const wadah = useRef<HTMLDivElement>(null);
  const mesin = useRef<Mesin | null>(null);
  const [gagal, setGagal] = useState(false);
  const terbaru = useRef(botol);
  terbaru.current = botol;

  useImperativeHandle(ref, () => ({ resetView: () => mesin.current?.resetView() }), []);

  useEffect(() => {
    let batal = false;
    import("@/lib/client/botol-3d")
      .then(({ buatBotol3D }) => {
        if (batal || !wadah.current) return;
        mesin.current = buatBotol3D(wadah.current);
        mesin.current.update(terbaru.current);
      })
      .catch((e) => {
        console.warn("3D tidak tersedia, memakai gambar 2D:", e);
        setGagal(true);
        onGagal?.();
      });
    return () => {
      batal = true;
      mesin.current?.dispose();
      mesin.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    mesin.current?.update(botol);
  }, [botol]);

  if (gagal)
    return <div className={`flex items-center justify-center [&_svg]:h-[300px] ${className}`} dangerouslySetInnerHTML={{ __html: botolSvg(botol) }} />;
  return <div ref={wadah} className={`cursor-grab touch-none overflow-hidden active:cursor-grabbing [&_canvas]:block ${className}`} />;
});
