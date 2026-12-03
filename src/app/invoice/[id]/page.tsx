// Invoice pesanan yang bisa dicetak atau disimpan sebagai PDF.
// Bisa dibuka lewat tautan bertanda tangan (?t=), oleh admin, atau oleh pemilik akun pesanan.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { rupiah, tanggal } from "@/lib/shared/format";
import { ongkirMenyusul } from "@/lib/shared/pengiriman";
import { satu } from "@/lib/server/db";
import { env } from "@/lib/server/env";
import { rapikanPesanan } from "@/lib/server/kedaluwarsa";
import { ambilOpsi } from "@/lib/server/opsi-toko";
import { akunSaatIni, samaAman, tokenInvoice, wajibAdmin } from "@/lib/server/sesi";
import type { Pesanan } from "@/lib/shared/types";
import { Merek } from "@/components/umum/Logo";
import { TombolCetak } from "@/components/invoice/TombolCetak";
import { TombolKembali } from "@/components/invoice/TombolKembali";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Invoice", robots: { index: false } };

async function bolehLihat(o: Pesanan, t: string) {
  if (t && samaAman(t, tokenInvoice(o.id))) return true;
  try { await wajibAdmin(); return true; } catch { /* bukan admin */ }
  const u = await akunSaatIni().catch(() => null);
  return Boolean(u && o.userId && u.id === o.userId);
}

/** Cap status dan jumlah yang sudah dibayar. */
function statusInvoice(o: Pesanan) {
  const pb = o.pembayaran;
  if (o.status === "Dibatalkan") return { cap: "Dibatalkan", kelas: "border-[#b3261e] text-[#b3261e]", dibayar: 0 };
  if (!pb || pb.status === "Lunas") return { cap: "Lunas", kelas: "border-ok text-ok", dibayar: o.total };
  if (pb.status === "DP diterima" || pb.status === "Verifikasi pelunasan") return { cap: "DP dibayar", kelas: "border-ungu text-ungu", dibayar: pb.dp };
  if (pb.status === "Verifikasi DP") return { cap: "Menunggu verifikasi", kelas: "border-[#b07a00] text-[#7a5200]", dibayar: 0 };
  return { cap: "Belum dibayar", kelas: "border-[#b07a00] text-[#7a5200]", dibayar: 0 };
}

export default async function Invoice({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ t?: string }>;
}) {
  const { id } = await params;
  const { t = "" } = await searchParams;
  const asli = await satu("orders", decodeURIComponent(id).toUpperCase().slice(0, 40));
  if (!asli || !(await bolehLihat(asli, String(t)))) notFound();
  const o = await rapikanPesanan(asli);
  const opsi = await ambilOpsi();
  const pb = o.pembayaran;
  const st = statusInvoice(o);
  const sisa = Math.max(0, o.total - st.dibayar);
  const nomor = "INV-" + o.id.replace(/^ORD-?/i, "");
  const kirim = o.pengiriman;

  return (
    <main className="min-h-screen bg-[#f4f1f8] px-4 py-8 print:bg-white print:p-0">
      <div className="mx-auto mb-4 flex max-w-[800px] items-center justify-between gap-3 print:hidden">
        <TombolKembali />
        <span className="hidden min-w-0 flex-1 truncate text-sm text-redup sm:block">Invoice {o.id}</span>
        <TombolCetak />
      </div>

      <article className="relative mx-auto max-w-[800px] rounded-3xl bg-white p-6 shadow-sm sm:p-10 print:max-w-none print:rounded-none print:p-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-garis pb-6">
          <div>
            <Merek />
            <p className="mt-3 mb-0 text-sm text-redup">{env.asalKirim}<br />WhatsApp {opsi.waAdmin.replace(/^62/, "0")}</p>
          </div>
          <div className="sm:text-right">
            <h1 className="m-0 font-serif text-3xl font-medium tracking-wide">INVOICE</h1>
            <p className="mt-1 mb-0 text-sm"><b>{nomor}</b></p>
            <p className="m-0 text-sm text-redup">Tanggal {tanggal(o.dibuat)}</p>
            <p className="m-0 text-sm text-redup">Pesanan {o.id}</p>
            <span className={`mt-3 inline-block -rotate-6 rounded-lg border-[3px] px-3 py-1 text-sm font-bold tracking-[.2em] uppercase opacity-85 ${st.kelas}`}>
              {st.cap}
            </span>
          </div>
        </header>

        <section className="grid gap-6 py-6 sm:grid-cols-2">
          <div>
            <small className="block text-xs tracking-wider text-redup uppercase">Ditagihkan kepada</small>
            <b className="mt-1 block">{o.pelanggan.nama}</b>
            <span className="block text-sm">{o.pelanggan.telepon}</span>
            <span className="block text-sm text-redup">{o.pelanggan.alamat}</span>
          </div>
          <div>
            <small className="block text-xs tracking-wider text-redup uppercase">Pengiriman</small>
            <span className="mt-1 block text-sm">{kirim?.kurir || "-"}{kirim?.wilayah ? ` · ${kirim.wilayah}` : ""}</span>
            {kirim?.estimasi && <span className="block text-sm text-redup">Estimasi {kirim.estimasi}</span>}
            <span className="block text-sm text-redup">Metode bayar: {pb?.nama ?? "Transfer bank"}</span>
          </div>
        </section>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-y border-garis text-left text-xs tracking-wider text-redup uppercase [&_th]:py-2.5">
              <th>Produk</th><th className="text-center">Jml</th><th className="text-right">Harga</th><th className="text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody className="[&_td]:py-3 [&_td]:align-top">
            {o.items.map((it, i) => (
              <tr key={i} className="border-b border-garis">
                <td>
                  <b>{it.nama}</b>
                  <span className="block text-xs text-redup">
                    {it.tipe === "custom" ? "Racikan custom" : "Koleksi"} · {it.ukuran} ml{it.konsentrasi ? ` · ${it.konsentrasi}` : ""}
                    {it.botol?.nama ? ` · label "${it.botol.nama}"` : ""}
                  </span>
                </td>
                <td className="text-center">{it.qty || 1}</td>
                <td className="text-right whitespace-nowrap">{rupiah(Math.round(it.subtotal / (it.qty || 1)))}</td>
                <td className="text-right whitespace-nowrap">{rupiah(it.subtotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 ml-auto max-w-[340px] text-sm">
          <table className="w-full [&_td]:py-1.5 [&_td:last-child]:text-right">
            <tbody>
              <tr><td>Subtotal</td><td>{rupiah(o.subtotal)}</td></tr>
              {pb?.potongan && <tr><td>Potongan ({pb.potongan.kode})</td><td>-{rupiah(pb.potongan.nilai)}</td></tr>}
              {kirim && (ongkirMenyusul(kirim)
                ? <tr><td>Ongkir</td><td className="text-redup">dikonfirmasi admin</td></tr>
                : <tr><td>Ongkir</td><td>{rupiah(kirim.ongkir)}</td></tr>)}
              {!!pb?.biaya && <tr><td>Biaya COD</td><td>{rupiah(pb.biaya)}</td></tr>}
              <tr className="border-t border-garis text-base font-semibold"><td className="pt-2.5">Total</td><td className="pt-2.5">{rupiah(o.total)}</td></tr>
              {o.status !== "Dibatalkan" && (
                <>
                  {st.dibayar > 0 && <tr className="text-ok"><td>Sudah dibayar</td><td>{rupiah(st.dibayar)}</td></tr>}
                  <tr className="font-semibold"><td>Sisa tagihan</td><td>{rupiah(sisa)}</td></tr>
                </>
              )}
            </tbody>
          </table>
        </div>

        {o.status !== "Dibatalkan" && sisa > 0 && opsi.rekening.length > 0 && (
          <section className="mt-6 rounded-2xl bg-panel px-5 py-4 text-sm print:border print:border-garis">
            <b className="block">Pembayaran ke rekening</b>
            {pb && pb.sisa > 0 && st.dibayar === 0 && <span className="block text-redup">DP yang perlu dibayar dulu: {rupiah(pb.dp)}</span>}
            <ul className="mt-2 mb-0 grid gap-1 p-0 list-none">
              {opsi.rekening.map((r) => <li key={r.bank + r.nomor}>{r.bank} <b className="tabular-nums">{r.nomor}</b> a.n. {r.atasNama}</li>)}
            </ul>
          </section>
        )}

        <footer className="mt-8 border-t border-garis pt-4 text-center text-xs text-redup">
          Terima kasih sudah memesan di Scentara. Invoice ini dibuat otomatis dan sah tanpa tanda tangan.
        </footer>
      </article>
    </main>
  );
}
