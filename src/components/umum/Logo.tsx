// Logo Scentara (monokrom, garis): botol parfum berfaset dengan huruf S bergaris ganda. Warna ikut currentColor.
// Isi SVG ditulis sebagai string supaya sama persis dengan logo di file /public dan pratinjau.
const ISI = '<g fill="none" stroke="currentColor" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"><path d="M38 4H62L70 12V26H30V12Z M30 12H70 M38 4V26 M62 4V26 M41 26V31 M59 26V31 M42 39V46 M58 39V46"/><rect x="35" y="31" width="30" height="8" rx="1"/><path d="M30 46H70L90 66V112L74 134H26L10 112V66Z"/><path d="M36 55H64L79 70V108L66 125H34L21 108V70Z"/><path d="M30 46L36 55 M70 46L64 55 M90 66L79 70 M90 112L79 108 M74 134L66 125 M26 134L34 125 M10 112L21 108 M10 66L21 70"/><circle cx="50" cy="90" r="22"/><text x="50" y="108" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-weight="400" font-size="56" stroke-width="2.2">S</text></g>';

/** ukuran = tinggi logo dalam px; lebarnya mengikuti rasio botol (100:140). */
export function Logo({ ukuran = 34 }: { ukuran?: number }) {
  return <svg width={Math.round(ukuran * 100 / 140)} height={ukuran} viewBox="0 0 100 140" aria-hidden="true" className="shrink-0 text-[#2b3436]" dangerouslySetInnerHTML={{ __html: ISI }} />;
}

/** Logo + nama + tagline. Tagline disembunyikan di layar kecil. */
export function Merek({ tagline = true }: { tagline?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <Logo ukuran={42} />
      <span className="grid leading-none">
        <span className="font-serif text-[1.4rem] font-semibold italic tracking-[0.01em]">Scentara</span>
        {tagline && <span className="mt-1 hidden text-[0.52rem] font-normal tracking-[0.22em] whitespace-nowrap text-redup uppercase sm:block md:hidden min-[1180px]:block">Bespoke Fragrance Studio</span>}
      </span>
    </span>
  );
}
