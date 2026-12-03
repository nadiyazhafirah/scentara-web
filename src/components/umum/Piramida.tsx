// Piramida aroma: Top (sempit) di atas, Heart di tengah, Base (lebar) di bawah.
import { warnaAroma } from "@/lib/shared/warna";
import type { Lapisan } from "@/lib/shared/types";

const TINGKAT: [Lapisan, string, string][] = [["top", "Top", "kesan pertama"], ["heart", "Heart", "inti aroma"], ["base", "Base", "jejak akhir"]];

export function Piramida({ notes }: { notes: Record<Lapisan, string[]> }) {
  return (
    <div className="pir" role="group" aria-label="Piramida aroma">
      {TINGKAT.map(([lap, judul, sub]) => (
        <div key={lap} className={`pir-tingkat pir-${lap}`}>
          <div className="pir-label"><b>{judul}</b><small>{sub}</small></div>
          <div className="pir-isi">
            {notes[lap].map((n) => <span key={n} className="pir-note"><i style={{ background: warnaAroma(n, lap) }} />{n}</span>)}
          </div>
        </div>
      ))}
    </div>
  );
}
