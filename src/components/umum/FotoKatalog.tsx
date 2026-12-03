// Foto katalog yang diunggah admin (disajikan lewat /api/foto/... atau Supabase Storage).
import { fotoUrl } from "@/lib/shared/foto";

export function FotoKatalog({ file, alt, className = "" }: { file: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`block size-full object-cover ${className}`} src={fotoUrl(file)} alt={alt} loading="lazy" />;
}
