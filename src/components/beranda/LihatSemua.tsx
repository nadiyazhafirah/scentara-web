// Tombol "lihat semua" yang membuka halaman Koleksi dengan filter tertentu.
import Link from "next/link";
import type { Filter } from "./Katalog";

export function LihatSemua({ filter }: { filter: Filter }) {
  return (
    <Link href={`/koleksi?filter=${encodeURIComponent(filter)}`}
      className="inline-flex items-center gap-0.5 rounded-full bg-tinta py-1 pr-2 pl-3 text-xs font-medium whitespace-nowrap text-white no-underline">
      lihat semua <span aria-hidden="true">›</span>
    </Link>
  );
}
