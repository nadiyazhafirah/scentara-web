import Link from "next/link";

export default function TidakDitemukan() {
  return (
    <main className="wrap py-24 text-center">
      <h1>Halaman tidak ditemukan</h1>
      <p className="hint mb-6">Mungkin tautannya salah atau produknya sudah tidak dijual.</p>
      <Link className="btn" href="/">Kembali ke beranda</Link>
    </main>
  );
}
