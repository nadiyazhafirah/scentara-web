// Campuran beberapa warna hex menjadi satu warna yang tetap cerah.
// Dirata-rata di ruang warna OKLab (sesuai persepsi mata), lalu kepekatannya dikembalikan
// supaya warna yang berbeda tidak saling "mematikan" menjadi abu-abu.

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
export function campurWarna(list: string[]) {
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
