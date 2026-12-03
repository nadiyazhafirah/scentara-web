import { kelasStatus } from "@/lib/shared/format";
import { kelasStatusBayar } from "@/lib/shared/pembayaran";

/** Label berwarna untuk status pesanan atau status pembayaran. */
export function StatusLabel({ status, bayar = false, teks }: { status: string; bayar?: boolean; teks?: string }) {
  return <span className={`status ${bayar ? kelasStatusBayar(status) : kelasStatus(status)}`}>{teks ?? status}</span>;
}
