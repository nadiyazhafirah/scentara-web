"use client";
// Tombol hapus dua langkah: tekan sekali menjadi "Yakin?", tekan lagi dalam 4 detik untuk menjalankan.
import { useEffect, useState, type ReactNode } from "react";

export function TombolYakin({ onYakin, children = "Hapus", label, className = "" }: { onYakin: () => void; children?: ReactNode; label?: string; className?: string }) {
  const [yakin, setYakin] = useState(false);
  useEffect(() => {
    if (!yakin) return;
    const t = setTimeout(() => setYakin(false), 4000);
    return () => clearTimeout(t);
  }, [yakin]);
  return (
    <button type="button" aria-label={label} data-yakin={yakin ? "1" : undefined} className={`btn btn-ghost btn-kecil btn-bahaya ${className}`}
      onClick={() => (yakin ? (setYakin(false), onYakin()) : setYakin(true))}>
      {yakin ? "Yakin?" : children}
    </button>
  );
}
