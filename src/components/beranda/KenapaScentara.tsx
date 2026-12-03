// Alasan singkat memilih Scentara. Isinya hanya fakta tentang cara toko bekerja, tanpa angka karangan.
const POIN = [
  { judul: "Diracik setelah kamu pesan", ket: "Setiap parfum custom diracik tangan oleh peracik kami setelah pesananmu masuk, bukan stok lama.",
    ikon: <><path d="M9 3h6M10 3v5.5L5.2 17a2 2 0 0 0 1.8 3h10a2 2 0 0 0 1.8-3L14 8.5V3" /><path d="M7.5 14h9" /></> },
  { judul: "Kamu yang menentukan aromanya", ket: "Ceritakan suasananya atau pilih bahan dan kadarnya sendiri. Formula bisa diubah sebelum dipesan.",
    ikon: <><path d="M4 7h10M4 12h16M4 17h7" /><circle cx="17" cy="7" r="2.2" /><circle cx="14" cy="17" r="2.2" /></> },
  { judul: "Botol dan label namamu", ket: "Pilih bentuk botol, warna kaca, warna tutup, dan ukuran, lalu tulis nama di labelnya.",
    ikon: <><rect x="8" y="2.5" width="8" height="4" rx="1" /><rect x="5" y="8" width="14" height="13.5" rx="3" /><path d="M8.5 13h7v4h-7z" /></> },
  { judul: "Custom cukup DP 50%", ket: "Racikan custom dilunasi sebelum dikirim, parfum koleksi dibayar penuh. Status pesanan bisa kamu pantau di halaman Lacak.",
    ikon: <><rect x="3" y="6" width="18" height="13" rx="2.5" /><path d="M3 10.5h18M7 15h4" /></> },
];

export function KenapaScentara() {
  return (
    <section className="pt-12" aria-labelledby="kenapaJudul" data-muncul>
      <div className="mb-4">
        <span className="eyebrow mb-1">Kenapa Scentara</span>
        <h2 id="kenapaJudul" className="m-0">Parfum yang dibuat <em className="font-serif">untukmu</em></h2>
      </div>
      <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {POIN.map((p) => (
          <li key={p.judul} className="rounded-[var(--radius-kartu)] bg-white px-5 py-5 shadow-[var(--shadow-lembut)]">
            <span className="mb-3 grid size-11 place-items-center rounded-full bg-[#f1e9fa] text-[#5e3a8c]">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p.ikon}</svg>
            </span>
            <h3 className="mt-0 mb-1.5 text-[1.02rem]">{p.judul}</h3>
            <p className="m-0 text-sm leading-relaxed text-redup">{p.ket}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
