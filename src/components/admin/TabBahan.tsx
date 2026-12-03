"use client";
// Tab Bahan: bahan aroma racik + jenis parfum.
import type { Bahan, HargaRacik, Jenis } from "@/lib/shared/types";
import { KelolaBahan } from "./KelolaBahan";
import { KelolaJenis } from "./KelolaJenis";

interface Props {
  bahan: Bahan[];
  setBahan: (b: Bahan[]) => void;
  jenis: Jenis[];
  setJenis: (j: Jenis[]) => void;
  hargaRacik: HargaRacik;
}

export function TabBahan({ bahan, setBahan, jenis, setJenis, hargaRacik }: Props) {
  return (
    <section>
      <h2 className="m-0">Bahan aroma</h2>
      <p className="hint mt-0 mb-4">Pilihan bahan di halaman Racik. Warna dipakai untuk lapisan cairan di botol 3D.</p>
      <KelolaBahan bahan={bahan} setBahan={setBahan} />
      <h2 className="mt-9 mb-0">Jenis parfum</h2>
      <p className="hint mt-0 mb-4">Pilihan jenis/kadar di halaman Racik. Kadar minyak menentukan banyaknya bibit parfum, jadi juga harga racikan. Harga per ml diatur di tab Harga, Ongkir &amp; Rekening.</p>
      <KelolaJenis jenis={jenis} setJenis={setJenis} hargaRacik={hargaRacik} />
    </section>
  );
}
