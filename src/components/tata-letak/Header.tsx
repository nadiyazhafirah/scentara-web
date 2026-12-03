"use client";
// Header toko: logo di kiri, menu dalam kapsul di tengah, tombol Keranjang & Akun di kanan.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useInfoAkun } from "@/lib/client/akun";
import { jumlahBotol, useKeranjang } from "@/lib/client/keranjang";
import { Ikon } from "@/components/umum/Ikon";
import { Merek } from "@/components/umum/Logo";

const MENU = [
  { href: "/", label: "Beranda" },
  { href: "/koleksi", label: "Koleksi" },
  { href: "/racik", label: "Racik" },
  { href: "/tentang", label: "Tentang" },
  { href: "/ketentuan-pemesanan", label: "Ketentuan" },
];
// Hanya tampil bila sudah masuk (pengganti menu Lacak)
const MENU_AKUN = { href: "/pesanan", label: "Pesanan saya" };

// /kuis termasuk menu Racik (kuis = cara 01 meracik)
export const aktif = (halaman: string, href: string) => (href === "/" ? halaman === "/" : !href.includes("#") && (halaman.startsWith(href) || (href === "/racik" && halaman.startsWith("/kuis"))));

export function LencanaKeranjang({ className = "" }: { className?: string }) {
  const n = jumlahBotol(useKeranjang());
  if (!n) return null;
  return (
    <b key={n} className={`absolute inline-flex h-[17px] min-w-[17px] animate-denyut items-center justify-center rounded-full bg-[#e8505b] px-1 text-[0.65rem] font-semibold text-white not-italic ${className}`}>
      {n}
    </b>
  );
}

export function Header() {
  const halaman = usePathname();
  const masuk = Boolean(useInfoAkun());
  const [buka, setBuka] = useState(false);
  const detail = halaman.startsWith("/produk/");
  const menu = masuk ? [...MENU, MENU_AKUN] : MENU;
  const kapsul = "relative inline-flex h-10 items-center gap-1.5 rounded-full border-[1.5px] border-tinta bg-white/50 text-sm font-medium text-tinta no-underline transition hover:bg-white";

  return (
    <header className="sticky top-0 z-20 animate-turun border-b border-white/60 bg-[rgba(250,246,253,0.72)] backdrop-blur-md">
      <div className="wrap grid h-[62px] grid-cols-[1fr_auto] items-center gap-3 md:h-[72px] md:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center gap-2">
          {detail && (
            <Link href="/koleksi" aria-label="Kembali" className="-ml-2 inline-flex size-10 items-center justify-center rounded-full hover:bg-lembut">
              <Ikon nama="kembali" />
            </Link>
          )}
          <Link href="/" aria-label="Scentara, Bespoke Fragrance Studio" className="text-tinta no-underline">
            <Merek />
          </Link>
        </div>

        <nav className="hidden gap-0.5 rounded-full border-[1.5px] border-tinta bg-white/50 p-1 md:flex" aria-label="Menu utama">
          {menu.map((m) => (
            <Link key={m.href} href={m.href}
              className={`rounded-full px-3 py-1.5 text-sm whitespace-nowrap no-underline transition lg:px-4 ${aktif(halaman, m.href) ? "bg-tinta text-white" : "hover:bg-black/5"}`}>
              {m.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-end gap-2">
          <Link href="/koleksi" aria-label="Cari parfum" className="hidden size-10 items-center justify-center rounded-full hover:bg-lembut md:inline-flex"
            onClick={() => setTimeout(() => document.getElementById("cari")?.focus(), 300)}>
            <Ikon nama="cari" />
          </Link>
          <Link href="/keranjang" aria-label="Keranjang" className={`${kapsul} p-[3px] lg:pr-3.5 ${halaman === "/keranjang" ? "bg-white" : ""}`}>
            <span className="relative inline-grid size-8 place-items-center rounded-full bg-tinta text-white">
              <Ikon nama="keranjang" ukuran={17} />
              <LencanaKeranjang className="-top-[5px] -right-[6px]" />
            </span>
            <span className="hidden lg:inline">Keranjang</span>
          </Link>
          <Link href="/akun" aria-label={masuk ? "Akun saya" : "Masuk atau daftar"} className={`${kapsul} hidden p-[3px] md:inline-flex lg:pl-3.5 ${halaman === "/akun" ? "bg-white" : ""}`}>
            <span className="hidden lg:inline">{masuk ? "Akun" : "Masuk"}</span>
            <span className="inline-grid size-8 place-items-center rounded-full bg-tinta text-white"><Ikon nama="pengguna" ukuran={17} /></span>
          </Link>
          {!detail && (
            <button type="button" aria-label="Menu" aria-expanded={buka} onClick={() => setBuka(!buka)}
              className="inline-flex size-10 items-center justify-center rounded-full hover:bg-lembut md:hidden">
              <Ikon nama="menu" />
            </button>
          )}
        </div>
      </div>
      {buka && (
        <nav className="grid border-t border-garis px-4 pt-1 pb-3 md:hidden" onClick={() => setBuka(false)}>
          {[...menu, { href: "/keranjang", label: "Keranjang" }, { href: "/akun", label: masuk ? "Akun Saya" : "Masuk / Daftar" }].map((m) => (
            <Link key={m.href} href={m.href} className={`border-b border-garis px-1 py-3 font-medium no-underline ${aktif(halaman, m.href) ? "font-semibold" : ""}`}>
              {m.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
