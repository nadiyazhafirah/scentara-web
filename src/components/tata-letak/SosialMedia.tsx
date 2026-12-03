// Ikon media sosial di footer: Instagram, Facebook, TikTok, WhatsApp (garis sederhana, sewarna teks).
import { FACEBOOK, INSTAGRAM, TIKTOK } from "@/lib/shared/info-toko";
import { tautanWa } from "@/lib/shared/pesan-wa";

const IKON = {
  instagram: (<><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" stroke="none" /></>),
  facebook: <path d="M14.5 8.5H16V5.2c-.3 0-1.2-.2-2.3-.2-2.3 0-3.8 1.4-3.8 4v2.3H7.5v3.6h2.4V21h3.1v-6.1h2.5l.4-3.6h-2.9V9.3c0-.5.3-.8 1.5-.8z" />,
  tiktok: <path d="M14 3.5v11.2a3.3 3.3 0 1 1-3.3-3.3M14 3.5c.4 2.6 2.1 4.3 5 4.5" />,
  whatsapp: (<><path d="M4.2 19.8l1.1-4A8.2 8.2 0 1 1 8.4 19l-4.2.8z" /><path d="M9.2 8.4c.2-.5.4-.5.7-.5h.5c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.5.9 1.3 1.7 2.3 2.2.2.1.4.1.5-.1l.6-.7c.2-.2.3-.2.6-.1l1.5.7c.3.1.4.2.4.4 0 .5-.2 1.2-.7 1.5-.5.4-1.4.6-2.5.2-2-.7-3.6-2.3-4.4-4-.5-1.2-.3-2.2.1-2.8z" fill="currentColor" stroke="none" /></>),
};

export function SosialMedia({ wa }: { wa: string }) {
  const akun = (url: string, nama: string) => (nama ? `${url}/${nama}` : url);
  const daftar = [
    { id: "instagram" as const, label: INSTAGRAM ? `Instagram @${INSTAGRAM}` : "Instagram", href: akun("https://www.instagram.com", INSTAGRAM) },
    { id: "facebook" as const, label: "Facebook", href: akun("https://www.facebook.com", FACEBOOK) },
    { id: "tiktok" as const, label: TIKTOK ? `TikTok @${TIKTOK}` : "TikTok", href: akun("https://www.tiktok.com", TIKTOK ? `@${TIKTOK}` : "") },
    ...(wa ? [{ id: "whatsapp" as const, label: "WhatsApp", href: tautanWa(wa, "Halo Scentara, saya mau bertanya.") }] : []),
  ];
  return (
    <ul className="m-0 mt-4 flex list-none gap-2.5 p-0" aria-label="Media sosial Scentara">
      {daftar.map((s) => (
        <li key={s.id}>
          <a href={s.href} target="_blank" rel="noopener" aria-label={s.label} title={s.label}
            className="grid size-10 place-items-center rounded-full border-[1.5px] border-tinta bg-white/60 text-tinta transition hover:-translate-y-0.5 hover:bg-tinta hover:text-white">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{IKON[s.id]}</svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
