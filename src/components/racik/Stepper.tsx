// Penanda langkah 1-2-3 dengan garis penghubung.
const LANGKAH = ["Aroma & kadar", "Botol & nama", "Ringkasan"];

export function Stepper({ langkah, onPilih }: { langkah: number; onPilih: (n: number) => void }) {
  return (
    <ol className="mb-6 flex max-w-[640px] items-center p-0" aria-label="Langkah meracik">
      {LANGKAH.map((label, i) => {
        const n = i + 1, on = n === langkah, selesai = n < langkah, akhir = n === LANGKAH.length;
        return (
          <li key={label} className={`flex items-center ${akhir ? "flex-none" : "flex-1"}`}>
            <button type="button" onClick={() => onPilih(n)} aria-current={on ? "step" : undefined}
              className={`flex items-center gap-2.5 text-sm font-medium ${on || selesai ? "text-tinta" : "text-redup"}`}>
              <span className={`grid size-8 flex-none place-items-center rounded-full border-[1.5px] font-semibold transition
                ${on ? "border-tinta bg-tinta text-white shadow-[0_0_0_5px_rgba(28,28,30,0.08)]" : selesai ? "border-blush bg-blush" : "border-garis bg-white"}`}>{n}</span>
              <span className={`whitespace-nowrap ${on ? "" : "hidden md:inline"}`}>{label}</span>
            </button>
            {!akhir && <span className={`mx-2 h-0.5 min-w-[18px] flex-1 rounded md:mx-3 ${selesai ? "bg-tinta" : "bg-garis"}`} />}
          </li>
        );
      })}
    </ol>
  );
}
