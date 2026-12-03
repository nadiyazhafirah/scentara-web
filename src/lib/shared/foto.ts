/** Alamat foto katalog (file di server / Supabase Storage). */
export const fotoUrl = (f: string) => (/^(data:|https?:|\/)/.test(f) ? f : `/api/foto/${encodeURIComponent(f)}`);
