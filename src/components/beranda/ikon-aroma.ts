// Ilustrasi kecil tiap bahan aroma di palet beranda (SVG 48x48).
// Disimpan sebagai teks agar bisa dipakai juga di pratinjau HTML biasa.
export const IKON_AROMA: Record<string, string> = {
  mawar: `<svg viewBox="0 0 48 48" aria-hidden="true">
  <defs><radialGradient id="ia-mw" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#f58aa1"/><stop offset=".6" stop-color="#e0506f"/><stop offset="1" stop-color="#a62945"/></radialGradient></defs>
  <path d="M10 36c4-8 11-9 14-6-3 4-8 7-14 6z" fill="#5faa63"/><path d="M38 37c-4-7-11-8-14-5 3 4 8 6 14 5z" fill="#4c9452"/>
  <path d="M10 36c5-1 9-3 14-6M38 37c-5 0-9-2-14-5" stroke="#3c7a42" stroke-width=".8" fill="none"/>
  <circle cx="24" cy="21" r="14" fill="url(#ia-mw)"/>
  <path d="M12 23c2 7 8 11 14 10 5-1 9-5 10-11-3 4-7 7-12 7s-9-2-12-6z" fill="#c43a5a"/>
  <path d="M15 17c2-6 9-9 15-6 4 2 6 7 4 11-1-4-4-7-9-7s-8 2-10 2z" fill="#f27a95"/>
  <path d="M18 22c0-5 4-8 8-7s6 4 5 8c-1-2-3-4-6-4s-5 2-7 3z" fill="#d94767"/>
  <path d="M21 22c1-3 3-4 5-3s2 3 1 5c-1-1-2-2-3-2s-2 0-3 0z" fill="#b52f4e"/>
  <path d="M17 13c3-2 7-2 9-1" stroke="#ffd0da" stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".8"/>
</svg>`,
  lavender: `<svg viewBox="0 0 48 48" aria-hidden="true">
  <path d="M22 46c1-12 2-24 5-36" stroke="#6c9a5c" stroke-width="2" stroke-linecap="round" fill="none"/>
  <path d="M30 46c-1-10-1-18 3-28" stroke="#7aa868" stroke-width="1.6" stroke-linecap="round" fill="none"/>
  <path d="M22 38c-5-2-8-6-8-10 4 1 7 5 8 10z" fill="#86b373"/>
  <g fill="#a184d9"><ellipse cx="27" cy="9" rx="2.6" ry="3.4"/><ellipse cx="24.4" cy="13" rx="2.6" ry="3.4" transform="rotate(-20 24.4 13)"/><ellipse cx="29.4" cy="13.5" rx="2.6" ry="3.4" transform="rotate(20 29.4 13.5)"/>
    <ellipse cx="23.6" cy="18.5" rx="2.7" ry="3.5" transform="rotate(-22 23.6 18.5)"/><ellipse cx="28.8" cy="19" rx="2.7" ry="3.5" transform="rotate(22 28.8 19)"/>
    <ellipse cx="23" cy="24.5" rx="2.7" ry="3.5" transform="rotate(-24 23 24.5)"/><ellipse cx="28" cy="25" rx="2.7" ry="3.5" transform="rotate(24 28 25)"/></g>
  <g fill="#7c5fc0"><ellipse cx="26.6" cy="6" rx="1.8" ry="2.4"/><ellipse cx="26.4" cy="16" rx="2" ry="2.8"/><ellipse cx="25.6" cy="21.8" rx="2" ry="2.8"/><ellipse cx="25.4" cy="28" rx="2" ry="2.6"/></g>
  <g fill="#b9a2ea"><ellipse cx="33.4" cy="17" rx="2.1" ry="2.8" transform="rotate(15 33.4 17)"/><ellipse cx="31.6" cy="21.6" rx="2.2" ry="2.9" transform="rotate(-15 31.6 21.6)"/><ellipse cx="35.4" cy="22" rx="2.2" ry="2.9" transform="rotate(18 35.4 22)"/><ellipse cx="32.4" cy="27" rx="2.2" ry="2.9"/></g>
  <g fill="#fff" opacity=".55"><circle cx="26" cy="8" r=".8"/><circle cx="23.4" cy="12" r=".8"/><circle cx="22.6" cy="17.6" r=".8"/><circle cx="32.6" cy="16" r=".7"/></g>
</svg>`,
  mandarin: `<svg viewBox="0 0 48 48" aria-hidden="true">
  <defs><radialGradient id="ia-md" cx="38%" cy="35%" r="70%"><stop offset="0" stop-color="#ffc56b"/><stop offset=".55" stop-color="#f59a2f"/><stop offset="1" stop-color="#c96a12"/></radialGradient></defs>
  <ellipse cx="24" cy="28" rx="17" ry="15" fill="url(#ia-md)"/>
  <path d="M24 14c-1-3-1-6 1-8" stroke="#6b4a2a" stroke-width="1.6" stroke-linecap="round" fill="none"/>
  <path d="M25 9c4-5 11-5 14-2-4 4-10 5-14 2z" fill="#5fae5a"/><path d="M25 9c5-1 9-2 14-2" stroke="#3f8a40" stroke-width=".8" fill="none"/>
  <ellipse cx="24" cy="14.5" rx="3" ry="1.4" fill="#b8640f" opacity=".7"/>
  <g fill="#e48a22" opacity=".5"><circle cx="15" cy="30" r=".8"/><circle cx="20" cy="36" r=".8"/><circle cx="31" cy="34" r=".8"/><circle cx="34" cy="26" r=".8"/><circle cx="27" cy="39" r=".8"/></g>
  <ellipse cx="17.5" cy="22" rx="4" ry="2.6" fill="#fff" opacity=".45" transform="rotate(-30 17.5 22)"/>
</svg>`,
  lemon: `<svg viewBox="0 0 48 48" aria-hidden="true">
  <defs><radialGradient id="ia-lm" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff59a"/><stop offset=".55" stop-color="#f4dc3c"/><stop offset="1" stop-color="#c9a915"/></radialGradient></defs>
  <path d="M4 34Q7 34 9 31C10 21 19 15 28 15C36 15 41 20 41 25Q43 26 45 25Q44 28 41 29C40 37 31 42 22 42C14 42 10 38 9 36Q6 36 4 34Z" fill="url(#ia-lm)"/>
  <path d="M30 13c3-6 10-8 13-5-3 5-9 7-13 5z" fill="#68b25c"/><path d="M30 13c4-2 9-4 13-5" stroke="#46903f" stroke-width=".8" fill="none"/>
  <g fill="#dcc022" opacity=".55"><circle cx="17" cy="33" r=".8"/><circle cx="24" cy="37" r=".8"/><circle cx="31" cy="31" r=".8"/><circle cx="21" cy="27" r=".7"/></g>
  <ellipse cx="18" cy="23.5" rx="5" ry="2.3" fill="#fff" opacity=".5" transform="rotate(-25 18 23.5)"/>
</svg>`,
  mint: `<svg viewBox="0 0 48 48" aria-hidden="true">
  <defs><linearGradient id="ia-mt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9be3c2"/><stop offset="1" stop-color="#3fae7f"/></linearGradient></defs>
  <path d="M24 46V22" stroke="#4a9a6c" stroke-width="2" stroke-linecap="round"/>
  <path d="M24 24c-3-9-1-17 0-20 3 4 6 11 0 20z" fill="url(#ia-mt)"/>
  <path d="M24 30c-6-1-13-6-15-12 6 0 13 4 15 12z" fill="url(#ia-mt)"/>
  <path d="M24 31c6-1 13-6 15-12-6 0-13 4-15 12z" fill="url(#ia-mt)"/>
  <path d="M24 40c-5 0-10-3-12-7 5-1 10 1 12 7zM24 40c5 0 10-3 12-7-5-1-10 1-12 7z" fill="#5cc193"/>
  <g stroke="#2e8a5e" stroke-width=".8" fill="none" stroke-linecap="round"><path d="M24 22V7M24 28c-4-2-8-5-12-8M24 29c4-2 8-5 12-8M24 39c-3-1-6-3-9-5M24 39c3-1 6-3 9-5"/>
    <path d="M24 13l-2-2M24 13l2-2M24 18l-2.5-2M24 18l2.5-2M19 25l-1 2.5M16 22.5l-1 2.5M29 25l1 2.5M32 22.5l1 2.5"/></g>
  <g fill="#e8fff4" opacity=".6"><ellipse cx="22.6" cy="10" rx="1" ry="2.4"/><ellipse cx="14" cy="20" rx="2" ry="1"/></g>
</svg>`,
  vanila: `<svg viewBox="0 0 48 48" aria-hidden="true">
  <path d="M9 42C16 30 25 18 39 8" stroke="#4b2e1e" stroke-width="3.2" stroke-linecap="round" fill="none"/>
  <path d="M12 44C20 33 29 22 41 13" stroke="#6a4129" stroke-width="3.2" stroke-linecap="round" fill="none"/>
  <path d="M10 41C17 30 26 19 38 9" stroke="#8a5a3a" stroke-width=".8" stroke-linecap="round" fill="none" opacity=".7"/>
  <g transform="translate(19 21)">
    <g fill="#fff4cc" stroke="#e6cf86" stroke-width=".6">
      <path d="M0 0C-3-6-2-11 0-13 2-11 3-6 0 0z"/><path d="M0 0C6-3 11-2 13 0 11 2 6 3 0 0z"/><path d="M0 0C3 6 2 11 0 13-2 11-3 6 0 0z"/><path d="M0 0C-6 3-11 2-13 0-11-2-6-3 0 0z"/>
      <path d="M0 0C-5-5-8-8-8-10-6-9-3-6 0 0z" transform="rotate(45)"/>
    </g>
    <circle r="3.6" fill="#f0d48f"/><path d="M-2 0a2 2 0 0 1 4 0" fill="#d9a94a"/>
  </g>
</svg>`,
  cendana: `<svg viewBox="0 0 48 48" aria-hidden="true">
  <defs><linearGradient id="ia-cd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b98252"/><stop offset="1" stop-color="#7d5130"/></linearGradient></defs>
  <path d="M10 16h24a6 9 0 0 1 0 18H10z" fill="url(#ia-cd)"/>
  <path d="M14 20h16M12 25h20M15 30h14" stroke="#6a4326" stroke-width="1" stroke-linecap="round" opacity=".6"/>
  <ellipse cx="10" cy="25" rx="6" ry="9" fill="#e6bf8c"/>
  <ellipse cx="10" cy="25" rx="4.3" ry="6.6" fill="none" stroke="#c9965f" stroke-width="1"/>
  <ellipse cx="10" cy="25" rx="2.6" ry="4" fill="none" stroke="#c9965f" stroke-width="1"/>
  <ellipse cx="10" cy="25" rx="1" ry="1.5" fill="#a8743f"/>
  <path d="M28 38l10-4 3 3-10 4z" fill="#c9965f"/><path d="M31 41l10-4 .8 1.6-10 4z" fill="#9a6a3d"/>
  <path d="M36 12c2-2 1-4-1-5M40 14c2-2 1-4-1-5" stroke="#d7c2ad" stroke-width="1.2" stroke-linecap="round" fill="none" opacity=".8"/>
</svg>`,
  oud: `<svg viewBox="0 0 48 48" aria-hidden="true">
  <defs><linearGradient id="ia-od" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a4a35"/><stop offset="1" stop-color="#2e1912"/></linearGradient></defs>
  <path d="M7 30l9-9 13 2 6 7-4 9-15 2z" fill="url(#ia-od)"/>
  <path d="M10 31l7-6 10 2M15 36l9-5 8 1" stroke="#a8744f" stroke-width="1" stroke-linecap="round" fill="none" opacity=".7"/>
  <path d="M27 40l6-11 9 3-2 9z" fill="#4a2a22"/><path d="M30 39l4-7 5 2" stroke="#8a5a3e" stroke-width=".9" fill="none" opacity=".7"/>
  <path d="M16 21l13 2-2-4-9-1z" fill="#8e5c43"/>
  <path d="M22 16c-3-3 1-5-1-8M27 15c-2-3 2-5 0-9" stroke="#b7a2c9" stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".75"/>
  <ellipse cx="17" cy="27" rx="2.6" ry="1.2" fill="#fff" opacity=".2" transform="rotate(-30 17 27)"/>
</svg>`,
};
