// Status pesanan bertahap: Menunggu pembayaran → Dibayar → Diracik/Dikemas → Dikirim → Selesai.
// Setiap tahap selalu menampilkan keterangan; tahap yang sudah lewat menampilkan waktunya.
import { rupiah } from "@/lib/shared/format";
import { STATUS_BAYAR, batasBayar } from "@/lib/shared/pembayaran";
import type { HasilLacak } from "@/lib/shared/types";


const WIB: Intl.DateTimeFormatOptions = { timeZone: "Asia/Jakarta" };
/** "Sabtu, 5 Des, 20.18 WIB" */
export const waktuWib = (iso: string | number) =>
  new Date(iso).toLocaleString("id-ID", { ...WIB, weekday: "long", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).replace(" pukul", ",") + " WIB";
/** "3 Des, 20.18" */
const waktuSingkat = (iso: string) =>
  new Date(iso).toLocaleString("id-ID", { ...WIB, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).replace(" pukul", ",");

export { batasBayar } from "@/lib/shared/pembayaran";

interface Tahap { status: string; judul: string; ket: string; ketLewat?: string }

function daftarTahap(o: HasilLacak): Tahap[] {
  const b = o.pembayaran;
  const custom = o.items.some((i) => i.tipe === "custom");
  const cekBukti = b?.status === STATUS_BAYAR.CEK_DP;
  const kirim = o.pengiriman;
  const belumLunas = b && b.sisa > 0 && b.status !== STATUS_BAYAR.LUNAS && b.metode !== "cod";
  return [
    {
      status: "Menunggu konfirmasi",
      judul: "Menunggu pembayaran",
      ket: cekBukti ? "Bukti transfer sudah dikirim, sedang dicek admin" : b?.alasanTolak ? "Bukti ditolak, upload ulang bukti transfer"
        : `Bayar sebelum ${waktuWib(batasBayar(o.dibuat))}`,
      ketLewat: "Pesanan dibuat",
    },
    { status: "Dikonfirmasi", judul: "Dibayar", ket: "Setelah bukti transfer dikonfirmasi",
      ketLewat: b && b.sisa > 0 && b.metode !== "cod" ? "DP dikonfirmasi admin" : "Pembayaran dikonfirmasi admin" },
    {
      status: "Sedang diracik",
      judul: custom ? "Diracik" : "Dikemas",
      ket: custom ? "Parfummu diracik dan dikemas oleh peracik kami" : "Pesananmu dikemas dengan aman",
    },
    {
      status: "Dikirim",
      judul: "Dikirim",
      ket: belumLunas ? `Lunasi sisa ${rupiah(b!.sisa)} sebelum dikirim`
        : kirim?.kurir ? `${kirim.kurir}${kirim.estimasi ? `, estimasi ${kirim.estimasi}` : ""}` : "Dikirim ke alamatmu",
    },
    { status: "Selesai", judul: "Selesai", ket: "Paket diterima. Selamat menikmati aromamu!" },
  ];
}

export function Linimasa({ o }: { o: HasilLacak }) {
  const waktu = (s: string) => o.riwayat.filter((r) => r.status === s).pop()?.waktu;
  if (o.status === "Dibatalkan") {
    const r = o.riwayat.filter((x) => x.status === "Dibatalkan").pop();
    return (
      <div className="my-4 rounded-2xl bg-[#fdecec] p-4 text-sm text-[#b3261e]">
        <b className="block">Pesanan dibatalkan</b>
        {r?.ket?.startsWith("Otomatis") ? "Pembayaran belum diterima sampai batas waktu 24 jam, jadi pesanan dibatalkan otomatis." : "Pesanan ini sudah dibatalkan."}
        {r?.waktu ? ` (${waktuWib(r.waktu)})` : ""} Hubungi kami lewat WhatsApp jika ada pertanyaan.
      </div>
    );
  }
  const tahap = daftarTahap(o);
  const idx = Math.max(0, tahap.findIndex((t) => t.status === o.status));
  return (
    <ol className="my-4 list-none p-0" aria-label="Status pesanan">
      {tahap.map((t, i) => {
        const lewat = i < idx, kini = i === idx;
        const w = i === 0 ? o.dibuat : i <= idx ? waktu(t.status) : null;
        return (
          <li key={t.status} aria-current={kini ? "step" : undefined} className="relative grid grid-cols-[26px_1fr] gap-3.5 pb-5 last:pb-0">
            {i < tahap.length - 1 && (
              <span aria-hidden="true" className={`absolute top-[30px] bottom-1 left-[12px] w-0.5 rounded ${lewat ? "bg-tinta" : "bg-garis"}`} />
            )}
            <span aria-hidden="true" className={`mt-px grid size-[26px] place-items-center rounded-full border-2 text-[13px] text-white
              ${lewat ? "border-tinta bg-tinta" : kini ? "border-ungu bg-blush shadow-[0_0_0_4px_rgba(154,111,200,.16)]" : "border-garis bg-white"}`}>
              {lewat ? "✓" : ""}
            </span>
            <div className="min-w-0">
              <b className={`block leading-snug ${lewat || kini ? "text-tinta" : "text-redup"}`}>{t.judul}</b>
              <span className={`block text-sm ${kini ? "text-tinta" : "text-redup"}`}>{lewat && t.ketLewat ? t.ketLewat : t.ket}</span>
              {w && <small className="block text-xs text-redup">{waktuSingkat(w)} WIB</small>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
