"use client";
// Halaman Racik: 1) aroma & kadar → AI menyusun formula, 2) botol & nama, 3) ringkasan & beli.
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { setAkun, sudahMasuk } from "@/lib/client/akun";
import { GalatApi, api, pesanGalat } from "@/lib/client/api";
import { tambahKeKeranjang } from "@/lib/client/keranjang";
import { toast } from "@/lib/client/toast";
import { hitungHarga } from "@/lib/shared/opsi";
import { HARGA_SAMPEL, ISI_SAMPEL_ML, sesuaikanFormula, varianSampel } from "@/lib/shared/racik-pintar";
import type { BahanDipilih, Formula, Gender, ItemKeranjang, Opsi, SumberAI } from "@/lib/shared/types";
import { Blok } from "./Blok";
import { GENDER, WARNA_KACA, WARNA_TUTUP, lapisanCairan, type BotolRacik } from "./data-racik";
import { LangkahBotol } from "./LangkahBotol";
import { LangkahRingkasan } from "./LangkahRingkasan";
import { PilihBahan } from "./PilihBahan";
import { PilihJenis } from "./PilihJenis";
import { Pratinjau } from "./Pratinjau";
import { PaketSampel } from "./PaketSampel";
import { PilihCara, type CaraRacik } from "./PilihCara";
import { SesuaikanFormula } from "./SesuaikanFormula";
import { Stepper } from "./Stepper";
import { TampilanFormula } from "./TampilanFormula";

interface HasilAI {
  sumber: SumberAI;
  formula: Formula;
  catatan?: string;
}

export function Racik({ opsi }: { opsi: Opsi }) {
  const router = useRouter();
  const qs = useSearchParams();
  const dari = qs.get("dari");
  const [langkah, setLangkah] = useState(1);
  // Cara meracik dipilih lewat kartu: cerita (AI) atau pilih bahan sendiri; kuis membuka halaman /kuis
  const caraAwal = qs.get("cara");
  const [cara, setCara] = useState<CaraRacik | null>(caraAwal === "cerita" || caraAwal === "bahan" ? caraAwal : null);
  const [cerita, setCerita] = useState("");
  const [bahan, setBahan] = useState<BahanDipilih[]>([]);
  const [konsentrasi, setKonsentrasi] = useState(opsi.concentrations.some((c) => c.id === "edp") ? "edp" : opsi.concentrations[0]?.id ?? "edp");
  const [gender, setGender] = useState<Gender>("unisex");
  const [hindari, setHindari] = useState("");
  const [hasil, setHasil] = useState<HasilAI | null>(null);
  // Formula sebelum tiap penyesuaian "lebih manis/segar/..." (untuk Urungkan dan Kembali ke awal)
  const [riwayat, setRiwayat] = useState<Formula[]>([]);
  const [isiDariFormula, setIsiDariFormula] = useState(false);
  // true bila bahan/kadar diubah setelah formula disusun: formula harus disusun ulang dulu
  const [formulaUsang, setFormulaUsang] = useState(false);
  const [meracik, setMeracik] = useState(false);
  const [botol, setBotol] = useState<BotolRacik>({ bentuk: "kotak-lebar", ukuran: 50, warna: WARNA_KACA[0], tutup: WARNA_TUTUP[0], namaParfum: "" });
  const [qty, setQty] = useState(1);
  const [tersimpan, setTersimpan] = useState<"belum" | "proses" | "ya">("belum");
  const kotakHasil = useRef<HTMLDivElement>(null);

  // Datang dari kuis "Temukan aromamu": isi otomatis cerita, bahan, jenis, dan gender
  useEffect(() => {
    if (dari !== "kuis") return;
    try {
      const k = JSON.parse(sessionStorage.getItem("aromakita-dari-kuis") ?? "null");
      if (!k) return;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- data khusus browser, baru bisa dibaca setelah hydration
      setCerita(k.cerita ?? "");
      setCara("bahan");
      setBahan((k.bahan ?? []).filter((b: BahanDipilih) => opsi.bahan.some((x) => x.id === b.id)).slice(0, 8));
      if (opsi.concentrations.some((c) => c.id === k.konsentrasi)) setKonsentrasi(k.konsentrasi);
      if (GENDER.some(([id]) => id === k.gender)) setGender(k.gender);
      toast("Resep awal dari kuis sudah diisi. Atur kadarnya, lalu tekan Susun formula.");
    } catch {
      /* abaikan */
    }
  }, [dari, opsi]);

  // Datang dari hero beranda: ?cerita=...&bahan=id,id → isi lalu langsung susun formula
  const racikOtomatis = useRef(false);
  useEffect(() => {
    const c = qs.get("cerita")?.slice(0, 2000) ?? "";
    const ids = (qs.get("bahan") ?? "").split(",").filter((id) => opsi.bahan.some((x) => x.id === id)).slice(0, 8);
    if (!c && !ids.length) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- isi awal dari tautan beranda; setelah itu tetap bisa diubah pembeli
    setCerita(c);
    setBahan(ids.map((id) => ({ id, persen: 10 })));
    setCara(ids.length ? "bahan" : "cerita");
    racikOtomatis.current = true;
  }, [qs, opsi]);
  useEffect(() => {
    // tunggu sampai cerita/bahan dari tautan sudah masuk ke state
    if (!racikOtomatis.current || (!cerita && !bahan.length)) return;
    racikOtomatis.current = false;
    racik();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cerita, bahan]);

  const totalKadar = bahan.reduce((t, b) => t + b.persen, 0);
  const formula = hasil?.formula ?? null;
  const lapisan = useMemo(() => lapisanCairan(formula, isiDariFormula, bahan, opsi.bahan), [formula, isiDariFormula, bahan, opsi.bahan]);
  const stateBotol = useMemo(
    () => ({ ...botol, nama: botol.namaParfum, lapisan, isi: formula && isiDariFormula ? 1 : totalKadar / opsi.batasTotal }),
    [botol, lapisan, formula, isiDariFormula, totalKadar, opsi.batasTotal],
  );
  // Harga dihitung dengan aturan yang sama seperti server (server tetap menghitung ulang saat memesan)
  const harga = useMemo(() => hitungHarga({ ...botol, konsentrasi }, opsi.concentrations, opsi.hargaRacik), [botol, konsentrasi, opsi.concentrations, opsi.hargaRacik]);

  const ubahBahan = (list: BahanDipilih[]) => {
    setBahan(list);
    setIsiDariFormula(false);
    if (hasil) setFormulaUsang(true);
  };

  // Bawa formula (mis. dari AI) ke mode racik bebas supaya pelanggan bisa menggeser kadar tiap bahan.
  // Hanya bahan yang ada di daftar toko yang bisa dipindahkan; sisanya dilengkapi lagi saat susun ulang.
  function ubahDariFormula() {
    if (!formula) return;
    const notes = [...formula.top_notes, ...formula.heart_notes, ...formula.base_notes].sort((a, b) => b.persen - a.persen);
    const cocok = (nama: string) => {
      const m = nama.trim().toLowerCase();
      return opsi.bahan.find((x) => x.nama.toLowerCase() === m)
        ?? opsi.bahan.find((x) => { const n = x.nama.toLowerCase(); return m.includes(n) || n.includes(m); });
    };
    const list: BahanDipilih[] = [];
    let total = 0;
    for (const n of notes) {
      const x = cocok(n.bahan);
      if (!x || list.some((b) => b.id === x.id) || list.length >= 8) continue;
      const persen = Math.min(Math.max(1, Math.round(n.persen)), opsi.batasTotal - total);
      if (persen < 1) break;
      list.push({ id: x.id, persen });
      total += persen;
    }
    if (!list.length) return toast("Bahan formula ini belum ada di daftar toko. Pilih bahannya sendiri, ya.");
    setBahan(list);
    setIsiDariFormula(false);
    setFormulaUsang(true);
    setCara("bahan");
    const lepas = notes.length - list.length;
    toast(lepas > 0
      ? `${list.length} bahan dipindahkan. ${lepas} bahan lain akan dilengkapi lagi saat kamu menekan Susun ulang.`
      : "Bahan formula sudah dipindahkan. Geser kadarnya, lalu tekan Susun ulang.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function racik() {
    if (cerita.trim().length < 5 && !bahan.length) return toast("Pilih minimal satu bahan atau ceritakan suasananya");
    setMeracik(true);
    try {
      const r = await api<HasilAI>("/api/ai/formula", "POST", { cerita, bahan, konsentrasi, gender, hindari });
      setHasil(r);
      setRiwayat([]);
      setIsiDariFormula(true);
      setFormulaUsang(false);
      setTimeout(() => kotakHasil.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch (e) {
      toast(pesanGalat(e, "Gagal meracik, coba lagi"));
    } finally {
      setMeracik(false);
    }
  }

  const sesuaikan = (idArah: string) => {
    if (!hasil) return;
    setRiwayat((r) => [...r, hasil.formula]);
    setHasil({ ...hasil, formula: sesuaikanFormula(hasil.formula, idArah) });
  };
  const kembalikan = (keAwal: boolean) => {
    if (!hasil || !riwayat.length) return;
    setHasil({ ...hasil, formula: keAwal ? riwayat[0] : riwayat[riwayat.length - 1] });
    setRiwayat(keAwal ? [] : riwayat.slice(0, -1));
  };

  const pergi = (n: number) => {
    if (n > 1 && !formula) return toast("Racik aromanya dulu di langkah 1");
    if (n > 1 && formulaUsang) return toast("Kadar sudah kamu ubah. Tekan Susun ulang dulu supaya formula mengikuti perubahanmu.");
    setLangkah(n);
    if (n === 3) setTersimpan("belum");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const namaBahan = (id: string) => opsi.bahan.find((x) => x.id === id)?.nama ?? id;
  const pilihanmu = (nama: string) =>
    bahan.some((b) => {
      const n = namaBahan(b.id).toLowerCase(), m = nama.toLowerCase();
      return m.includes(n) || n.includes(m);
    });

  const itemCustom = (): Omit<ItemKeranjang, "key"> => ({
    tipe: "custom", nama: botol.namaParfum || "Racikan custom", konsentrasi, ukuran: botol.ukuran, harga: harga.total, qty,
    botol: { ...botol, konsentrasi, nama: botol.namaParfum, lapisan, isi: 1 },
    formula: formula!, cerita: cerita.trim(),
    bahan: bahan.map((b) => ({ ...b, nama: namaBahan(b.id), kadar: b.persen + "%" })),
  });

  // Paket sampel: 3 botol kecil (versi utama + dua arah pilihan); harga final dihitung server
  function pesanSampel(arah: [string, string]) {
    if (!formula) return;
    const item = itemCustom();
    tambahKeKeranjang({ ...item, paket: "sampel", nama: `Sampel ${item.nama}`, ukuran: ISI_SAMPEL_ML, harga: HARGA_SAMPEL, qty: 1,
      varian: varianSampel(formula, arah) });
    setTimeout(() => router.push("/keranjang"), 700);
  }

  async function simpanKeAkun() {
    if (!sudahMasuk()) return toast("Masuk ke akunmu dulu untuk menyimpan racikan");
    setTersimpan("proses");
    try {
      await api("/api/akun/racikan", "POST", { item: { ...itemCustom(), qty: 1 } });
      setTersimpan("ya");
      toast("Racikan disimpan di akunmu");
    } catch (e) {
      if (e instanceof GalatApi && e.status === 401) setAkun(null);
      toast(e instanceof GalatApi && e.status === 401 ? "Sesi berakhir. Silakan masuk lagi." : pesanGalat(e));
      setTersimpan("belum");
    }
  }

  const jenisDipilih = opsi.concentrations.find((c) => c.id === konsentrasi);
  const bibit = jenisDipilih && {
    ml: (botol.ukuran * jenisDipilih.persen) / 100, ukuran: botol.ukuran, persen: jenisDipilih.persen,
    jenis: jenisDipilih.nama.match(/\((.*)\)/)?.[1] ?? jenisDipilih.nama,
  };
  return (
    <main className="wrap pt-7 pb-14">
      <header className="mb-[18px] max-w-[640px]" data-muncul>
        <span className="eyebrow">Racik sendiri</span>
        <h1 className="mt-1 mb-2 text-[clamp(2rem,4vw,2.9rem)]">Racik parfum <em className="teks-kilau">sendiri</em></h1>
        <p className="m-0 text-sm text-redup md:text-base">Pilih cara yang paling nyaman untukmu. Semua jalan berakhir di formula yang sama: disusun untukmu, lalu diracik tangan oleh peracik kami.</p>
      </header>
      <Stepper langkah={langkah} onPilih={pergi} />
      {langkah === 1 && !cara && <PilihCara cara={null} onPilih={setCara} />}

      {(langkah > 1 || cara) && <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-7">
        <div className="grid gap-4">
          {langkah === 1 && cara && (
            <>
              <PilihCara cara={cara} onPilih={setCara} />
              {cara === "cerita" && <>
              {/* AI Scent Sommelier: ceritakan suasana, AI langsung menyusun formula dan mengisi botol */}
              <section data-muncul className="panel border border-garis px-4 py-[18px] md:px-6 md:py-[22px]">
                <h2 className="mt-0 mb-3 flex items-center gap-3 font-serif text-[1.2rem] font-semibold tracking-normal"><span className="grid size-[30px] flex-none place-items-center rounded-[10px] bg-blush font-sans text-sm">A</span>AI Scent Sommelier</h2>
                <label htmlFor="cerita" className="mb-3 text-sm font-normal text-redup">Ceritakan suasana, kenangan, atau karakter yang ingin kamu hadirkan. Tidak perlu tahu nama bahannya.</label>
                <textarea id="cerita" maxLength={2000} value={cerita} onChange={(e) => setCerita(e.target.value)}
                  className="kotak-cerita" placeholder="Contoh: Saya menginginkan sesuatu yang bersih, hangat, dan sulit untuk dikategorikan. Seperti aroma kulit setelah mandi di hotel, kayu lembut, tanpa rasa manis, dan tanpa aroma bunga yang terlalu kuat." />
              </section>
              </>}
              {cara === "bahan" && <Blok huruf="A" judul="Pilih bahan & atur kadar" ket="Maksimal 8 bahan dengan total 100%. Kalau belum 100%, sisanya kami lengkapi supaya aromanya seimbang.">
                <PilihBahan daftar={opsi.bahan} batas={opsi.batasTotal} pilihan={bahan} onUbah={ubahBahan} bibit={bibit} />
              </Blok>}
              <Blok huruf="B" judul="Jenis & preferensi" ket="Jenis menentukan kadar minyak wangi, ketahanan, dan harga.">
                <PilihJenis jenis={opsi.concentrations} konsentrasi={konsentrasi} gender={gender} hindari={hindari}
                  onKonsentrasi={setKonsentrasi} onGender={setGender} onHindari={setHindari} />
              </Blok>
              <div className="flex flex-wrap items-center gap-3.5">
                <button type="button" className="btn btn-besar w-full md:w-auto" disabled={meracik} onClick={racik}>
                  {meracik ? (<><span className="spinner" /> Sedang meracik…</>) : cara === "cerita" ? (formula ? "✦ Racik ulang" : "✦ Racikkan untukku") : formula ? "✦ Susun ulang" : "✦ Susun formula"}
                </button>
                {opsi.aiMode === "claude" || opsi.aiMode === "gemini" ? (
                  <span className="hint w-full text-center md:w-auto">{opsi.aiMode === "claude" ? "Ditenagai Claude" : "Ditenagai Gemini"}</span>
                ) : null}
              </div>
              {hasil && (
                <div ref={kotakHasil} className="panel scroll-mt-24 border-[1.5px] border-[#e2d3f2]">
                  {formulaUsang && (
                    <p className="mt-0 mb-3 rounded-xl bg-[#fbefe0] px-3 py-2 text-sm text-[#7a4d12]">
                      Kadar bahan sudah kamu ubah. Tekan <b>Susun ulang</b> supaya formula di bawah mengikuti perubahanmu.
                    </p>
                  )}
                  {hasil.catatan && <p className="hint">{hasil.catatan}</p>}
                  <div className={formulaUsang ? "opacity-55" : ""}>
                    <TampilanFormula f={hasil.formula} sumber={hasil.sumber} pilihanmu={pilihanmu} />
                  </div>
                  {!formulaUsang && (
                    <SesuaikanFormula penyesuaian={hasil.formula.penyesuaian ?? []} bisaUrung={riwayat.length > 0}
                      onArah={sesuaikan} onUrung={() => kembalikan(false)} onAwal={() => kembalikan(true)} />
                  )}
                  <div className="mt-[18px] flex flex-wrap justify-end gap-2.5">
                    {cara === "cerita" && (
                      <button type="button" className="btn btn-ghost flex-1 md:flex-none" onClick={ubahDariFormula}>Ubah bahan &amp; kadar</button>
                    )}
                    {formulaUsang ? (
                      <button type="button" className="btn -order-1 basis-full md:order-none md:basis-auto" disabled={meracik} onClick={racik}>
                        {meracik ? (<><span className="spinner" /> Sedang meracik…</>) : "✦ Susun ulang"}
                      </button>
                    ) : (
                      <button type="button" className="btn -order-1 basis-full md:order-none md:basis-auto" onClick={() => pergi(2)}>Lanjut pilih botol</button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {langkah === 2 && (
            <>
              <LangkahBotol opsi={opsi} botol={botol} onUbah={(b) => setBotol((x) => ({ ...x, ...b }))} />
              <div className="flex flex-wrap justify-end gap-2.5">
                <button type="button" className="btn btn-ghost flex-1 md:flex-none" onClick={() => pergi(1)}>Kembali</button>
                <button type="button" className="btn -order-1 basis-full md:order-none md:basis-auto" onClick={() => pergi(3)}>Lanjut ke ringkasan</button>
              </div>
            </>
          )}

          {langkah === 3 && formula && (
            <>
              <LangkahRingkasan nama={botol.namaParfum || "Racikan custom"} qty={qty} onQty={setQty} totalPerBotol={harga.total}
                chips={[jenisDipilih?.nama ?? "", `${botol.ukuran} ml`, `Botol ${opsi.shapes.find((s) => s.id === botol.bentuk)?.nama ?? botol.bentuk}`,
                  botol.namaParfum ? `Label "${botol.namaParfum}"` : "Tanpa label nama", GENDER.find(([id]) => id === gender)?.[1] ?? ""].filter(Boolean)}
                formula={<TampilanFormula f={formula} ringkas pilihanmu={pilihanmu} />} />
              <div className="flex flex-wrap justify-end gap-2.5">
                <button type="button" className="btn btn-ghost flex-1 md:flex-none" onClick={() => pergi(2)}>Kembali</button>
                <button type="button" className="btn btn-ghost flex-1 md:flex-none" disabled={tersimpan !== "belum"} onClick={simpanKeAkun}>
                  {tersimpan === "ya" ? "Tersimpan ✓" : "Simpan ke akun"}
                </button>
                <button type="button" className="btn -order-1 basis-full md:order-none md:basis-auto"
                  onClick={() => { tambahKeKeranjang(itemCustom()); setTimeout(() => router.push("/keranjang"), 700); }}>
                  Masukkan ke keranjang
                </button>
              </div>
              <PaketSampel onPesan={pesanSampel} />
            </>
          )}
        </div>

        <Pratinjau botol={stateBotol} lapisan={lapisan} harga={harga} diAtasDiPonsel={langkah > 1} />
      </div>}
    </main>
  );
}
