// Cara kerja Scentara: empat langkah singkat dalam satu garis (di ponsel tersusun ke bawah).
const LANGKAH = [
  { judul: "Pilih caramu", ket: "Ikuti kuis, ceritakan suasananya, atau pilih bahan sendiri." },
  { judul: "Formula disusun", ket: "Bahan dan kadarnya tampil sebagai piramida aroma, dan masih bisa kamu ubah." },
  { judul: "Botol & namamu", ket: "Pilih bentuk, warna kaca, ukuran, dan nama di label." },
  { judul: "Pesan & dikirim", ket: "Pesan langsung di web dan bayar DP 50%. Parfummu diracik, lalu dikirim setelah pelunasan." },
];

export function CaraKerja() {
  return (
    <section className="pt-10" aria-labelledby="caraJudul" data-muncul>
      <div className="mb-5">
        <span className="eyebrow mb-1">Cara kerja</span>
        <h2 id="caraJudul" className="m-0">Dari cerita jadi parfum <em className="font-serif">milikmu</em></h2>
      </div>
      <ol className="alur">
        {LANGKAH.map((l, i) => (
          <li key={l.judul}>
            <span className="alur-no">{i + 1}</span>
            <h3>{l.judul}</h3>
            <p>{l.ket}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
