"use client";
// Hero beranda "atelier": botol kosong di atas air dikelilingi butiran warna aroma.
// Tiap butiran yang dipilih menetes ke botol dan menaikkan cairan seperempat; warnanya tercampur.
// Kotak cerita di bawahnya membawa cerita + aroma pilihan ke halaman Racik.
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { deskripsiBahan } from "@/lib/shared/kamus-bahan";
import { warnaKata } from "@/lib/shared/warna";
import { IKON_AROMA } from "./ikon-aroma";

// Bahan yang memakai foto/render realistis; sisanya memakai ilustrasi SVG.
const FOTO_AROMA = new Set(["mawar"]);

// id sama dengan id bahan di halaman Racik, jadi pilihan di sini langsung terisi di sana
const PALET: [id: string, nama: string, warna: string][] = [
  ["mawar", "Mawar", "#e0506f"],
  ["lavender", "Lavender", "#a184d9"],
  ["mandarin", "Jeruk Mandarin", "#f59a2f"],
  ["lemon", "Lemon", "#f4dc3c"],
  ["mint", "Daun Mint", "#6fd0a8"],
  ["vanila", "Vanila", "#f0d48f"],
  ["cendana", "Kayu Cendana", "#c9965f"],
  ["oud", "Oud", "#4a2a22"],
];
// Kata suasana di cerita ikut mewarnai cairan
const SUASANA: [RegExp, string][] = [
  [/malam|misterius/i, "#5b4a8a"],
  [/senja|sore|hangat/i, "#e9a66b"],
  [/pagi|segar|embun/i, "#f6e39d"],
  [/pantai|ombak|bali|laut|hujan/i, "#7fb7d9"],
  [/buku|perpustakaan|tua|antik/i, "#8a6a44"],
  [/bunga|taman|kebun/i, "#e8a0bf"],
  [/pesta|elegan|mewah/i, "#b0476b"],
  [/salju|dingin|bersih/i, "#dfe9f5"],
];
const IDE = [
  "Malam hujan di perpustakaan tua",
  "Pagi segar di kebun teh",
  "Senja hangat di pantai Bali",
];
const MAKS = 4;
// Sudut tiap butiran (derajat): 4 di kiri, 4 di kanan botol
const SUDUT = [140, 162, 184, 206, 40, 18, -4, -26];
// Batas cairan di gambar (persen tinggi): dasar dan permukaan saat penuh
const DASAR = 76.5,
  PENUH = 44.5;

const keLinear = (v: number) =>
  (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const keSrgb = (v: number) =>
  Math.round(
    255 *
      Math.min(
        1,
        Math.max(
          0,
          v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055,
        ),
      ),
  );
function keLab(h: string): number[] {
  const [r, g, b] = [1, 3, 5].map((i) =>
    keLinear(parseInt(h.slice(i, i + 2), 16)),
  );
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
    m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
    s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function keRgb([L, a, b]: number[]): number[] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
function campur(list: string[]) {
  const lab = list.map(keLab),
    n = lab.length;
  const L = lab.reduce((t, c) => t + c[0], 0) / n,
    a = lab.reduce((t, c) => t + c[1], 0) / n,
    b = lab.reduce((t, c) => t + c[2], 0) / n;
  // Rata-rata a/b membuat warna berbeda saling "mematikan"; kembalikan kepekatannya ke rata-rata warna asal (+15%)
  const C0 = Math.hypot(a, b),
    Cin = lab.reduce((t, c) => t + Math.hypot(c[1], c[2]), 0) / n;
  let C = Math.max(C0, Math.min(0.2, Cin * 1.15));
  const arah = C0 > 1e-4 ? [a / C0, b / C0] : [0, 0];
  const Lt = Math.min(0.82, Math.max(0.56, L));
  // Turunkan kepekatan sedikit demi sedikit sampai masuk rentang warna layar
  let rgb: number[] = [];
  for (let i = 0; i < 30; i++) {
    rgb = keRgb([Lt, arah[0] * C, arah[1] * C]);
    if (rgb.every((v) => v >= -0.001 && v <= 1.001)) break;
    C *= 0.93;
  }
  return "#" + rgb.map((v) => keSrgb(v).toString(16).padStart(2, "0")).join("");
}
function warnaCerita(teks: string) {
  const hasil: string[] = [];
  for (const kata of teks.toLowerCase().split(/[^a-zÀ-ɏ]+/)) {
    if (kata.length < 3) continue;
    const w = SUASANA.find(([re]) => re.test(kata))?.[1] ?? warnaKata(kata);
    if (w && !hasil.includes(w)) hasil.push(w);
  }
  return hasil.slice(0, MAKS);
}

export function HeroAtelier() {
  const router = useRouter();
  const panggung = useRef<HTMLDivElement>(null);
  const botol = useRef<HTMLDivElement>(null);
  const [dipilih, setDipilih] = useState<string[]>([]);
  // Bahan yang sedang disorot/diketuk; keterangannya tampil di bawah baris bahan pada layar kecil
  const [sorot, setSorot] = useState<string | null>(null);
  const [cerita, setCerita] = useState("");
  const [ceritaTenang, setCeritaTenang] = useState("");
  // Isi botol diperbarui terlambat sedikit supaya butiran sempat jatuh dulu
  const [isi, setIsi] = useState<{ warna: string[]; kunci: number }>({
    warna: [],
    kunci: 0,
  });

  useEffect(() => {
    const t = setTimeout(() => setCeritaTenang(cerita), 250);
    return () => clearTimeout(t);
  }, [cerita]);

  const semua = useMemo(
    () => [
      ...dipilih.map((id) => PALET.find((p) => p[0] === id)![2]),
      ...warnaCerita(ceritaTenang),
    ],
    [dipilih, ceritaTenang],
  );
  const tunda = useRef(0);
  useEffect(() => {
    const t = setTimeout(
      () => setIsi((s) => ({ warna: semua, kunci: s.kunci + 1 })),
      tunda.current,
    );
    tunda.current = 0;
    return () => clearTimeout(t);
  }, [semua]);

  const n = Math.min(isi.warna.length, MAKS);
  const garis = DASAR - (n / MAKS) * (DASAR - PENUH);
  const gaya = {
    "--warna": n ? campur(isi.warna) : "#f3b9cf",
    "--bawah": n ? `${(100 - garis).toFixed(1)}%` : "0%",
  } as CSSProperties;

  // Animasi "aduk" saat warna berubah di botol yang sudah berisi
  const sebelumnya = useRef(0);
  useEffect(() => {
    const el = panggung.current;
    if (el && n && sebelumnya.current) {
      el.classList.remove("aduk");
      void el.offsetWidth;
      el.classList.add("aduk");
    }
    sebelumnya.current = n;
  }, [isi.kunci, n]);

  function teteskan(tombol: HTMLElement, warna: string) {
    const p = panggung.current,
      b = botol.current;
    if (!p || !b || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return 0;
    const rp = p.getBoundingClientRect(),
      a = tombol.querySelector("i")!.getBoundingClientRect(),
      rb = b.getBoundingClientRect();
    const x0 = a.left + a.width / 2 - rp.left,
      y0 = a.top + a.height / 2 - rp.top;
    const x1 = rb.left + rb.width / 2 - rp.left,
      y1 = rb.top + rb.height * 0.3 - rp.top;
    const t = document.createElement("span");
    t.className = "tetes-jatuh";
    t.style.setProperty("--c", warna);
    t.style.left = `${x0}px`;
    t.style.top = `${y0}px`;
    p.appendChild(t);
    const naik = Math.min(y0, y1) - 70;
    t.animate(
      [
        { transform: "translate(-50%,-50%) scale(1)", offset: 0 },
        {
          transform: `translate(calc(-50% + ${(x1 - x0) * 0.5}px), calc(-50% + ${naik - y0}px)) scale(.9)`,
          offset: 0.45,
        },
        {
          transform: `translate(calc(-50% + ${x1 - x0}px), calc(-50% + ${y1 - y0}px)) scale(.55, .8)`,
          offset: 0.85,
        },
        {
          transform: `translate(calc(-50% + ${x1 - x0}px), calc(-50% + ${y1 - y0 + 40}px)) scale(.3)`,
          opacity: 0,
          offset: 1,
        },
      ],
      { duration: 750, easing: "cubic-bezier(.4,0,.6,1)" },
    ).onfinish = () => t.remove();
    return 650;
  }

  function pilih(id: string, tombol: HTMLElement) {
    if (dipilih.includes(id))
      return setDipilih(dipilih.filter((x) => x !== id));
    tunda.current = teteskan(tombol, PALET.find((p) => p[0] === id)![2]);
    setDipilih([...(dipilih.length >= MAKS ? dipilih.slice(1) : dipilih), id]);
  }

  function kirim(e: React.FormEvent) {
    e.preventDefault();
    const q = new URLSearchParams();
    if (cerita.trim()) q.set("cerita", cerita.trim());
    if (dipilih.length) q.set("bahan", dipilih.join(","));
    router.push(`/racik${q.size ? `?${q}` : ""}`);
  }

  return (
    <section className="hero3">
      <div className="hero3-latar" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>

      <div className="hero3-kepala">
        <div className="mb-3.5 flex items-center justify-center gap-2.5">
          <span className="hidden md:inline-flex" aria-hidden="true">
            {["#f4b6c0", "#cdb8ee", "#f7d9e9"].map((c, i) => (
              <i
                key={c}
                className={`size-[30px] rounded-full border-[2.5px] border-white shadow-[0_2px_6px_rgba(0,0,0,0.08)] ${i ? "-ml-[9px]" : ""}`}
                style={{ background: c }}
              />
            ))}
          </span>
          <span className="rounded-full border-[1.5px] border-tinta bg-white/60 px-3 py-0.5 text-xs">
            Bespoke Fragrance Studio ·{" "}
            <b className="rounded-full bg-tinta px-[7px] text-[0.72rem] text-white">
              AI
            </b>
          </span>
        </div>
        <h1>
          Racik parfum buatanmu <em>sekarang</em>
        </h1>
        <p>
          Pilih aroma, atau tulis suasana yang ingin kamu hadirkan. Formulanya
          kami susun, lalu diracik khusus dengan namamu.
        </p>
      </div>

      <div
        ref={panggung}
        className={`panggung ${n ? "terisi" : ""}`}
        style={gaya}
      >
        <span className="panggung-cahaya" aria-hidden="true" />
        <span className="panggung-cincin" aria-hidden="true" />
        <div ref={botol} className="botol-warna">
          <picture>
            <source srcSet="/img/hero-netral.webp" type="image/webp" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/img/hero-netral.jpg"
              width={1000}
              height={971}
              fetchPriority="high"
              alt="Botol parfum kaca di atas permukaan air dengan percikan dan bunga mawar, terisi warna aroma pilihanmu"
            />
          </picture>
          <span className="cairan-warna" aria-hidden="true" />
          <span className="cairan-warna cairan-cerah" aria-hidden="true" />
          <picture className="botol-kosong" aria-hidden="true">
            <source srcSet="/img/hero-kosong.webp" type="image/webp" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/img/hero-kosong.png"
              width={1000}
              height={971}
              alt=""
              fetchPriority="high"
            />
          </picture>
        </div>
        <div
          className="palet3"
          role="group"
          aria-label="Pilih aroma untuk mengisi botol"
        >
          {PALET.map(([id, nama, warna], i) => {
            const r = (SUDUT[i] * Math.PI) / 180;
            const gayaTetes = {
              "--c": warna,
              "--i": i,
              "--x": `${(50 + 41 * Math.cos(r)).toFixed(1)}%`,
              "--y": `${(40 - 46 * Math.sin(r)).toFixed(1)}%`,
            } as CSSProperties;
            // Keterangan aroma yang muncul saat kursor diarahkan ke butiran
            const info = deskripsiBahan(nama);
            return (
              <button
                key={id}
                type="button"
                className="aroma-tetes"
                style={gayaTetes}
                aria-pressed={dipilih.includes(id)}
                aria-describedby={info ? `info-${id}` : undefined}
                onClick={(e) => {
                  setSorot(id);
                  pilih(id, e.currentTarget);
                }}
                onPointerEnter={(e) => e.pointerType === "mouse" && setSorot(id)}
                onPointerLeave={(e) =>
                  e.pointerType === "mouse" &&
                  setSorot((s) => (s === id ? null : s))
                }
                onFocus={() => setSorot(id)}
                onBlur={() => setSorot((s) => (s === id ? null : s))}
              >
                {FOTO_AROMA.has(id) ? (
                  <i aria-hidden="true" className="foto">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/img/aroma/${id}.webp`}
                      alt=""
                      width={84}
                      height={84}
                      loading="eager"
                      decoding="async"
                    />
                  </i>
                ) : (
                  <i
                    aria-hidden="true"
                    dangerouslySetInnerHTML={{ __html: IKON_AROMA[id] }}
                  />
                )}
                <span>{nama}</span>
                {info && (
                  <small id={`info-${id}`} role="tooltip" className="aroma-info">
                    <b>{nama}</b>
                    {info}
                  </small>
                )}
              </button>
            );
          })}
        </div>
        {/* Versi layar kecil: tooltip di baris yang bisa digeser akan terpotong, jadi keterangan tampil di sini */}
        <p className="aroma-info-hp" aria-hidden="true">
          {sorot ? (
            <>
              <b>{PALET.find((p) => p[0] === sorot)![1]}</b>{" "}
              {deskripsiBahan(PALET.find((p) => p[0] === sorot)![1])}
            </>
          ) : (
            <span className="hint">Ketuk aroma untuk melihat karakternya</span>
          )}
        </p>
      </div>

      <div className="hero3-racik">
        <div className="palet-info" aria-live="polite">
          {dipilih.length ? (
            <>
              <span>
                {dipilih.map((id, i) => {
                  const p = PALET.find((x) => x[0] === id)!;
                  return (
                    <span key={id} className="inline-flex items-center gap-1.5">
                      {i > 0 && "+ "}
                      <i style={{ background: p[2] }} />
                      {p[1]}
                    </span>
                  );
                })}
              </span>
              <button type="button" onClick={() => setDipilih([])}>
                Ulangi
              </button>
            </>
          ) : (
            <span className="hint">pilih aroma</span>
          )}
        </div>
        <form className="racik-pill" onSubmit={kirim}>
          <label htmlFor="miniCerita" className="sr-only">
            Ceritakan suasanamu
          </label>
          <svg
            className="racik-pill-ikon"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3l1.8 4.7L18.5 9l-4.7 1.8L12 15.5l-1.8-4.7L5.5 9l4.7-1.3z" />
            <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" />
          </svg>
          <input
            id="miniCerita"
            maxLength={300}
            autoComplete="off"
            value={cerita}
            onChange={(e) => setCerita(e.target.value)}
            placeholder="deskripsikan wangi yang kamu inginkan"
          />
          <button className="btn" type="submit">
            Racikkan untukku
          </button>
        </form>
        <div className="mini-ide">
          <span>Coba:</span>
          {IDE.map((t) => (
            <button
              key={t}
              type="button"
              className="chip"
              onClick={() => setCerita(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <a className="link-racik" href="/koleksi">
          atau lihat koleksi siap pakai ›
        </a>
      </div>
    </section>
  );
}
