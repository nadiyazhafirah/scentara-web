// Footer toko: merek, menu belanja & bantuan, kontak, dan cara pembayaran.
import Link from "next/link";
import { Logo } from "@/components/umum/Logo";
import { INSTAGRAM, JAM_LAYANAN } from "@/lib/shared/info-toko";
import { SosialMedia } from "./SosialMedia";
import { tautanWa } from "@/lib/shared/pesan-wa";
import { ambilOpsi } from "@/lib/server/opsi-toko";

const judul = "mb-3 block text-[0.72rem] font-semibold tracking-[0.16em] text-tinta uppercase";
const daftar = "m-0 grid list-none gap-2 p-0 text-sm [&_a]:text-redup [&_a]:no-underline [&_a:hover]:text-tinta";

export async function Footer() {
  const opsi = await ambilOpsi().catch(() => null);
  const wa = opsi?.waAdmin ?? "";
  const bank = [...new Set((opsi?.rekening ?? []).map((r) => r.bank).filter(Boolean))];
  return (
    <footer className="mt-16 border-t border-garis bg-white/60 pt-10 pb-8">
      <div className="wrap">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div className="col-span-2 lg:col-span-1">
            <span className="flex items-center gap-2.5 text-tinta">
              <Logo ukuran={30} />
              <b className="font-serif text-xl font-medium italic">Scentara</b>
            </span>
            <p className="mt-3 mb-0 max-w-755 text-sm leading-relaxed text-redup">
              Bespoke Fragrance Studio. Parfum yang diracik dari ceritamu, dalam botol dengan namamu.
            </p>
            <SosialMedia wa={wa} />
          </div>
          <nav aria-label="Belanja">
            <b className={judul}>Belanja</b>
            <ul className={daftar}>
              <li><Link href="/koleksi">Koleksi</Link></li>
              <li><Link href="/racik">Racik parfum</Link></li>
              <li><Link href="/kuis">Kuis aroma</Link></li>
              <li><Link href="/pesanan">Pesanan saya</Link></li>
            </ul>
          </nav>
          <nav aria-label="Bantuan">
            <b className={judul}>Bantuan</b>
            <ul className={daftar}>
              <li><Link href="/tentang">Tentang Scentara</Link></li>
              <li><Link href="/#faq">Tanya jawab</Link></li>
              <li><Link href="/ketentuan-pemesanan">Ketentuan pemesanan</Link></li>
              <li><Link href="/syarat-ketentuan">Syarat & Ketentuan</Link></li>
              <li><Link href="/kebijakan-privasi">Kebijakan Privasi</Link></li>
            </ul>
          </nav>
          <div className="col-span-2 lg:col-span-1">
            <b className={judul}>Hubungi kami</b>
            <ul className={daftar}>
              {wa && <li><a href={tautanWa(wa, "Halo Scentara, saya mau bertanya.")} target="_blank" rel="noopener">WhatsApp +{wa}</a></li>}
              {INSTAGRAM && <li><a href={`https://instagram.com/${INSTAGRAM}`} target="_blank" rel="noopener">Instagram @{INSTAGRAM}</a></li>}
              {JAM_LAYANAN && <li className="text-redup">{JAM_LAYANAN}</li>}
              {opsi?.asalKirim && <li className="text-redup">Dikirim dari {opsi.asalKirim}</li>}
            </ul>
            <p className="mt-4 mb-0 text-sm leading-relaxed text-redup">
              <b className="font-medium text-tinta">Pembayaran:</b> transfer bank{bank.length ? ` (${bank.join(", ")})` : ""}. Koleksi bayar penuh, racikan custom DP {opsi?.persenDp ?? 50}%.
            </p>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap justify-between gap-2 border-t border-garis pt-5 text-xs text-redup">
          <span>© {new Date().getFullYear()} Scentara</span>
          
        </div>
      </div>
    </footer>
  );
}
