// Dua kartu berdampingan di beranda: kuis aroma dan ajakan racik sendiri.
import Link from "next/link";

export function PromoDuo() {
  return (
    <section className="promo-duo" data-muncul>
      <Link className="promo promo-kuis" href="/kuis">
        <svg className="promo-ikon" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
        </svg>
        <span className="eyebrow">Kuis aroma · 1 menit</span>
        <h2>Bingung pilih parfum?</h2>
        <p>Jawab beberapa pertanyaan singkat, kami carikan parfum yang paling cocok untukmu.</p>
        <span className="btn btn-ghost">Mulai kuis</span>
      </Link>
      <Link className="promo promo-racik" href="/racik">
        <svg className="promo-ikon" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 3h6M10 3v5.5L5.2 17a2 2 0 0 0 1.8 3h10a2 2 0 0 0 1.8-3L14 8.5V3" /><path d="M7.5 14h9" />
        </svg>
        <span className="eyebrow">Racik sendiri</span>
        <h2>Belum ketemu yang cocok?</h2>
        <p>Pilih aroma dan kadarnya sampai 100%, lalu lihat botolnya terisi warna-warni dalam 3D.</p>
        <span className="btn">Racik sekarang</span>
      </Link>
    </section>
  );
}
