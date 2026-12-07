"use client";
// Kembali ke halaman sebelumnya (rincian pesanan / admin); bila invoice dibuka langsung, ke beranda.
import { useRouter } from "next/navigation";
import { Ikon } from "@/components/umum/Ikon";

export function TombolKembali() {
  const router = useRouter();
  function kembali() {
    const dariSini = document.referrer && new URL(document.referrer).origin === location.origin;
    if (dariSini && history.length > 1) history.back();
    else router.push("/");
  }
  return (
    <button type="button" className="btn btn-ghost btn-kecil shrink-0" onClick={kembali}>
      <Ikon nama="kembali" ukuran={16} /> Kembali
    </button>
  );
}
