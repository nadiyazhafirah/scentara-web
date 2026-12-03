"use client";
// Navigasi bawah khusus HP.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Ikon, type NamaIkon } from "@/components/umum/Ikon";
import { LencanaKeranjang, aktif } from "./Header";

const ITEM: { href: string; label: string; ikon: NamaIkon }[] = [
  { href: "/", label: "Beranda", ikon: "rumah" },
  { href: "/koleksi#favorit", label: "Favorit", ikon: "hati" },
  { href: "/racik", label: "Racik", ikon: "labu" },
  { href: "/keranjang", label: "Keranjang", ikon: "keranjang" },
  { href: "/akun", label: "Akun", ikon: "pengguna" },
];

export function BottomNav() {
  const halaman = usePathname();
  const [hash, setHash] = useState("");
  useEffect(() => {
    const baca = () => setHash(location.hash);
    baca();
    window.addEventListener("hashchange", baca);
    return () => window.removeEventListener("hashchange", baca);
  }, [halaman]);

  const ini = (href: string) => (href === "/koleksi#favorit" ? halaman === "/koleksi" && hash === "#favorit" : href === "/" ? halaman === "/" : aktif(halaman, href));
  return (
    <nav aria-label="Navigasi bawah"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 rounded-t-[22px] border-t border-garis bg-white px-2 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgba(0,0,0,0.05)] md:hidden">
      {ITEM.map((it) => (
        <Link key={it.href} href={it.href} aria-label={it.label}
          className={`relative flex flex-col items-center gap-0.5 py-1 text-[0.68rem] no-underline ${ini(it.href) ? "font-semibold text-tinta" : "text-redup"}`}>
          <Ikon nama={it.ikon} />
          <span>{it.label}</span>
          {it.href === "/keranjang" && <LencanaKeranjang className="top-0 right-[calc(50%-22px)]" />}
        </Link>
      ))}
    </nav>
  );
}
