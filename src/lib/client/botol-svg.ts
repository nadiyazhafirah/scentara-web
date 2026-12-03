// Gambar botol 2D (SVG). Dipakai sebagai gambar sementara sebelum render 3D siap,
// dan sebagai cadangan bila browser tidak mendukung WebGL.
// Semua botol digambar dalam kotak 200 x 300; ukuran (ml) memengaruhi skala.
import type { LapisanCairan, StateBotol } from "@/lib/shared/types";

type Tutup =
  | { t: "rect"; x: number; y: number; w: number; h: number; r: number }
  | { t: "poly"; d: string }
  | { t: "path"; d: string }
  | { t: "circle"; cx: number; cy: number; r: number };

interface Bentuk {
  top: number;
  body: string;
  neck: [number, number, number, number];
  cap: Tutup;
  collar?: boolean;
  label: [number, number, number, number];
}

export const BENTUK_BAWAAN = "kotak-lebar";

const BENTUK: Record<string, Bentuk> = {
  "kotak-lebar": { top: 170, body: "M25 182 Q25 170 37 170 H163 Q175 170 175 182 V272 Q175 284 163 284 H37 Q25 284 25 272 Z",
    neck: [88, 150, 24, 22], cap: { t: "rect", x: 62, y: 92, w: 76, h: 60, r: 4 }, collar: true, label: [60, 202, 80, 54] },
  "oval-kristal": { top: 125, body: "M100 125 A68 80 0 1 1 100 285 A68 80 0 1 1 100 125 Z",
    neck: [88, 104, 24, 24], cap: { t: "poly", d: "80,106 72,74 84,44 116,44 128,74 120,106" }, label: [66, 186, 68, 46] },
  "persegi-tinggi": { top: 88, body: "M58 96 Q58 88 66 88 H134 Q142 88 142 96 V276 Q142 284 134 284 H66 Q58 284 58 276 Z",
    neck: [88, 72, 24, 18], cap: { t: "poly", d: "80,74 80,40 72,30 72,20 128,20 128,30 120,40 120,74" }, label: [66, 160, 68, 70] },
  "ramping-kotak": { top: 104, body: "M66 110 Q66 104 72 104 H128 Q134 104 134 110 V278 Q134 284 128 284 H72 Q66 284 66 278 Z",
    neck: [90, 88, 20, 18], cap: { t: "rect", x: 72, y: 46, w: 56, h: 44, r: 3 }, label: [72, 172, 56, 64] },
  "bulat-pipih": { top: 127, body: "M100 127 A78 78 0 1 1 100 283 A78 78 0 1 1 100 127 Z",
    neck: [90, 110, 20, 20], cap: { t: "rect", x: 80, y: 82, w: 40, h: 32, r: 3 }, label: [64, 182, 72, 46] },
  "silinder-klasik": { top: 118, body: "M60 132 Q60 118 74 118 H126 Q140 118 140 132 V276 Q140 284 132 284 H68 Q60 284 60 276 Z",
    neck: [88, 102, 24, 18], cap: { t: "rect", x: 76, y: 36, w: 48, h: 72, r: 6 }, label: [66, 172, 68, 70] },
  "silinder-pendek": { top: 184, body: "M40 194 Q40 184 50 184 H150 Q160 184 160 194 V274 Q160 284 150 284 H50 Q40 284 40 274 Z",
    neck: [86, 168, 28, 20], cap: { t: "path", d: "M52 178 V156 A48 48 0 0 1 148 156 V178 Z" }, label: [60, 210, 80, 50] },
  "silinder-bola": { top: 108, body: "M66 118 Q66 108 76 108 H124 Q134 108 134 118 V276 Q134 284 126 284 H74 Q66 284 66 276 Z",
    neck: [90, 92, 20, 18], cap: { t: "circle", cx: 100, cy: 64, r: 32 }, label: [72, 172, 56, 64] },
  "bahu-kerucut": { top: 166, body: "M46 284 Q40 284 40 276 V212 Q40 206 46 202 L86 166 H114 L154 202 Q160 206 160 212 V276 Q160 284 154 284 Z",
    neck: [88, 150, 24, 20], cap: { t: "rect", x: 74, y: 88, w: 52, h: 64, r: 6 }, collar: true, label: [62, 224, 76, 44] },
};

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Cairan: satu warna, atau berlapis sesuai warna aroma (base di bawah). */
function cairan(s: Bentuk, lapisan: LapisanCairan[], isiPolos: string, isi = 1) {
  const y0 = 286 - (286 - Math.max(125, s.top + 12)) * Math.max(0, Math.min(1, isi));
  if (!lapisan.length) return `<rect x="0" y="${y0}" width="200" height="${300 - y0}" fill="${isiPolos}"/>`;
  const total = lapisan.reduce((t, l) => t + l.porsi, 0) || 1;
  let y = 286;
  return lapisan
    .map((l) => {
      const h = ((286 - y0) * l.porsi) / total;
      y -= h;
      return `<rect x="0" y="${y.toFixed(1)}" width="200" height="${(h + 0.8).toFixed(1)}" fill="${esc(l.color)}" fill-opacity=".88"/>`;
    })
    .join("");
}

function gambarTutup(c: Tutup, fill: string) {
  if (c.t === "rect") return `<rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="${c.r}" fill="${fill}"/>`;
  if (c.t === "poly") return `<polygon points="${c.d}" fill="${fill}" stroke="rgba(0,0,0,.12)"/>`;
  if (c.t === "path") return `<path d="${c.d}" fill="${fill}"/>`;
  return `<circle cx="${c.cx}" cy="${c.cy}" r="${c.r}" fill="${fill}"/>`;
}
function bawahTutup(c: Tutup): [number, number, number] {
  if (c.t === "rect") return [c.x, c.y + c.h, c.w];
  if (c.t === "circle") return [c.cx - c.r * 0.6, c.cy + c.r, c.r * 1.2];
  return [0, 0, 0];
}

/** Id pendek yang sama untuk isi yang sama (server & browser menghasilkan SVG identik). */
function sidik(teks: string) {
  let h = 5381;
  for (let i = 0; i < teks.length; i++) h = ((h << 5) + h + teks.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

export function botolSvg({ bentuk = BENTUK_BAWAAN, warna = "#e8a15c", tutup = "#b8925a", ukuran = 50, nama = "", lapisan = [], isi = 1 }: StateBotol = {}, kecil = false) {
  const s = BENTUK[bentuk] ?? BENTUK[BENTUK_BAWAAN];
  const skala = kecil ? 1 : ({ 10: 0.62, 30: 0.8, 50: 0.9, 100: 1 } as Record<number, number>)[ukuran] ?? 0.9;
  const id = "g" + sidik(JSON.stringify([bentuk, warna, tutup, ukuran, nama, lapisan, isi, kecil]));
  const [nx, ny, nw, nh] = s.neck;
  const [bx, by, bw] = bawahTutup(s.cap);
  const [lx, ly, lw, lh] = s.label;
  const teks = esc(nama).slice(0, 18);
  const fs = teks.length > 11 ? 9 : teks.length > 7 ? 11 : 13;
  const tx = 100 * (1 - skala), ty = 300 * (1 - skala);
  const w = esc(warna), tp = esc(tutup);
  return `<svg viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Botol ${esc(bentuk)} ${ukuran} ml">
  <defs>
    <linearGradient id="${id}l" x1="0" x2="1"><stop offset="0" stop-color="${w}" stop-opacity=".95"/><stop offset=".45" stop-color="${w}" stop-opacity=".7"/><stop offset="1" stop-color="${w}" stop-opacity=".95"/></linearGradient>
    <linearGradient id="${id}c" x1="0" x2="1"><stop offset="0" stop-color="${tp}"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="${tp}"/></linearGradient>
    <clipPath id="${id}k"><path d="${s.body}"/></clipPath>
  </defs>
  <g transform="translate(${tx} ${ty}) scale(${skala})">
    <ellipse cx="100" cy="290" rx="70" ry="7" fill="#000" opacity=".08"/>
    <rect x="${nx}" y="${ny}" width="${nw}" height="${nh + 20}" rx="3" fill="#d9d4cf"/>
    ${gambarTutup(s.cap, `url(#${id}c)`)}
    ${s.collar ? `<rect x="${bx + 6}" y="${by - 2}" width="${bw - 12}" height="9" rx="2" fill="#c9a24a"/>` : ""}
    <path d="${s.body}" fill="rgba(255,255,255,.5)" stroke="rgba(0,0,0,.15)" stroke-width="1.5"/>
    <g clip-path="url(#${id}k)">${cairan(s, lapisan, `url(#${id}l)`, isi)}
      <path d="M58 110 Q50 190 60 280" stroke="#fff" stroke-opacity=".45" stroke-width="7" fill="none"/></g>
    ${teks ? `<rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" rx="4" fill="#fffaf3" stroke="rgba(0,0,0,.12)"/>
    <text x="100" y="${ly + lh / 2 + fs / 3}" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-weight="700" font-size="${fs}" fill="#3a2c24">${teks}</text>` : ""}
  </g></svg>`;
}

/** SVG sebagai alamat gambar (untuk <img src>). */
export const botolSvgUrl = (s: StateBotol, kecil = true) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(botolSvg(s, kecil));
