"use client";
// Menampilkan pesan dari toast() selama 2,4 detik.
import { useEffect, useState } from "react";
import { dengarkanToast } from "@/lib/client/toast";

export function Toaster() {
  const [pesan, setPesan] = useState<{ teks: string; n: number } | null>(null);
  useEffect(() => dengarkanToast((teks) => setPesan((p) => ({ teks, n: (p?.n ?? 0) + 1 }))), []);
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(null), 2400);
    return () => clearTimeout(t);
  }, [pesan]);
  return (
    <div role="status" aria-live="polite"
      className={`pointer-events-none fixed bottom-[calc(84px+env(safe-area-inset-bottom))] left-1/2 z-50 -translate-x-1/2 rounded-xl bg-tinta px-5 py-3 text-sm text-white transition-opacity duration-300 md:bottom-6 ${pesan ? "opacity-100" : "opacity-0"}`}>
      {pesan?.teks}
    </div>
  );
}
