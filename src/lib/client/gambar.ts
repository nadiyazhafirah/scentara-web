"use client";
// Kecilkan foto di browser sebelum diunggah (lebih cepat & di bawah batas 2,5 MB).

export async function kecilkanFoto(file: File, sisiMaks = 1600, mutu = 0.85): Promise<string> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Gunakan foto JPG, PNG, atau WebP.");
  const img = await createImageBitmap(file);
  const k = Math.min(1, sisiMaks / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * k);
  c.height = Math.round(img.height * k);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", mutu);
}
