// Halaman admin. Sesi diperiksa di server supaya form login tidak berkedip bila sudah masuk.
import { Admin } from "@/components/admin/Admin";
import { ambilOpsi } from "@/lib/server/opsi-toko";
import { wajibAdmin } from "@/lib/server/sesi";

export const dynamic = "force-dynamic";

export default async function HalamanAdmin() {
  const sudahMasuk = await wajibAdmin().then(() => true, () => false);
  return <Admin opsi={await ambilOpsi()} sudahMasuk={sudahMasuk} />;
}
