"use client";
// Kelopak bunga berjatuhan di belakang hero (acak, dibuat di browser supaya tidak beda dengan render server).
import { useEffect, useState, type CSSProperties } from "react";

const WARNA = [["#f9c9dc", "#e88aae"], ["#fbe0ea", "#eba7bd"], ["#e9dcfb", "#b598e4"]];

export function Kelopak() {
  const [daftar, setDaftar] = useState<CSSProperties[]>([]);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const n = innerWidth < 700 ? 7 : 12;
    setDaftar(
      Array.from({ length: n }, (_, i) => {
        const [c1, c2] = WARNA[i % 3], w = 9 + Math.random() * 12;
        return {
          "--x": `${(Math.random() * 100).toFixed(1)}%`, "--w": `${w.toFixed(1)}px`, "--c1": c1, "--c2": c2,
          "--durasi": `${(11 + Math.random() * 9).toFixed(1)}s`, "--tunda": `${(-Math.random() * 18).toFixed(1)}s`,
          "--geser": `${(Math.random() * 120 - 60).toFixed(0)}px`, "--blur": `${w < 12 ? 1 : 0}px`,
        } as CSSProperties;
      }),
    );
  }, []);
  return (
    <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-hidden="true">
      {daftar.map((s, i) => <i key={i} className="kelopak" style={s} />)}
    </div>
  );
}
