"use client";
// Kuis "Temukan aromamu": pembuka → 5 pertanyaan → hasil.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, pesanGalat } from "@/lib/client/api";
import { toast } from "@/lib/client/toast";
import type { JawabanKuis, PertanyaanKuis } from "@/lib/shared/kuis";
import type { Bahan } from "@/lib/shared/types";
import { TabCara } from "@/components/racik/PilihCara";
import { Stepper } from "@/components/racik/Stepper";
import { HasilKuis, type HasilDariServer } from "./HasilKuis";
import { SoalKuis } from "./SoalKuis";

type Tahap = "pembuka" | "soal" | "proses" | "hasil";

export function Kuis({ pertanyaan: Q, bahan }: { pertanyaan: PertanyaanKuis[]; bahan: Bahan[] }) {
  const router = useRouter();
  const [tahap, setTahap] = useState<Tahap>("pembuka");
  const [i, setI] = useState(0);
  const [jawaban, setJawaban] = useState<JawabanKuis>({});
  const [hasil, setHasil] = useState<HasilDariServer | null>(null);

  async function lanjut(jwb = jawaban, idx = i) {
    if (!([] as string[]).concat(jwb[Q[idx].id] ?? []).length) return;
    if (idx < Q.length - 1) return setI(idx + 1);
    setTahap("proses");
    try {
      setHasil(await api<HasilDariServer>("/api/kuis", "POST", { jawaban: jwb }));
      setTahap("hasil");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      toast(pesanGalat(e, "Gagal memproses kuis"));
      setTahap("soal");
    }
  }

  function pilih(id: string) {
    const q = Q[i];
    if (q.tipe === "satu") {
      const baru = { ...jawaban, [q.id]: id };
      setJawaban(baru);
      setTimeout(() => lanjut(baru, i), 260); // langsung ke pertanyaan berikutnya
      return;
    }
    const sekarang = ([] as string[]).concat(jawaban[q.id] ?? []);
    if (sekarang.includes(id)) setJawaban({ ...jawaban, [q.id]: sekarang.filter((x) => x !== id) });
    else if (sekarang.length >= (q.maks ?? 3)) toast(`Maksimal ${q.maks ?? 3} pilihan`);
    else setJawaban({ ...jawaban, [q.id]: [...sekarang, id] });
  }

  const ulang = () => {
    setJawaban({});
    setI(0);
    setTahap("soal");
  };

  return (
    <main className="wrap pt-7 pb-14">
      {/* Tab cara meracik seperti di halaman Racik: kuis adalah cara 01 */}
      {tahap !== "hasil" && (
        <>
          <header className="mb-[18px] max-w-[640px]" data-muncul>
            <span className="eyebrow">Racik sendiri</span>
            <h1 className="mt-1 mb-2 text-[clamp(2rem,4vw,2.9rem)]">Racik parfum <em className="teks-kilau">sendiri</em></h1>
            <p className="m-0 text-sm text-redup md:text-base">Pilih cara yang paling nyaman untukmu. Semua jalan berakhir di formula yang sama: disusun untukmu, lalu diracik tangan oleh peracik kami.</p>
          </header>
          <Stepper langkah={1} onPilih={() => {}} />
          <TabCara aktif="kuis" />
        </>
      )}
      {tahap === "pembuka" && (
        <section className="panel text-center md:p-10" data-muncul>
          <span className="eyebrow">Kuis 1 menit</span>
          <h1 className="my-2">Temukan <em className="teks-kilau">aromamu</em></h1>
          <p className="mx-auto max-w-[520px] text-[#5b5466]">Jawab 5 pertanyaan singkat tentang suasana dan aroma yang kamu suka. Kami carikan parfum yang paling cocok, plus resep awal kalau kamu ingin meracik sendiri.</p>
          <button type="button" className="btn mt-2" onClick={() => { setI(0); setTahap("soal"); }}>Mulai kuis</button>
        </section>
      )}
      {tahap === "soal" && (
        <SoalKuis q={Q[i]} nomor={i + 1} total={Q.length} jawaban={jawaban} onPilih={pilih} onKembali={() => setI(Math.max(0, i - 1))} onLanjut={() => lanjut()} />
      )}
      {tahap === "proses" && (
        <section className="panel mx-auto grid max-w-[720px] place-items-center gap-3 py-14 text-center">
          <span className="spinner size-7 border-garis border-t-tinta" aria-hidden="true" />
          <p className="m-0">Mencocokkan jawabanmu dengan koleksi kami…</p>
        </section>
      )}
      {tahap === "hasil" && hasil && (
        <HasilKuis hasil={hasil} bahan={bahan} onUlang={ulang}
          onRacik={() => {
            // Halaman Racik membaca saran ini lalu mengisi cerita, bahan, jenis, dan gender
            try { sessionStorage.setItem("aromakita-dari-kuis", JSON.stringify(hasil.racik)); } catch { /* abaikan */ }
            router.push("/racik?dari=kuis");
          }} />
      )}
    </main>
  );
}
