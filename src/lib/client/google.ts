"use client";
// Muat Google Identity Services sekali, lalu tampilkan tombol "Masuk dengan Google".
// Client ID diambil dari server (GET /api/akun/google); kosong = fitur tidak aktif.

type CallbackToken = (credential: string) => void;

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (o: {
            client_id: string;
            callback: (r: { credential: string }) => void;
            ux_mode?: string;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
          }) => void;
          renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
        };
      };
    };
  }
}

let clientId: Promise<string> | null = null;
let skrip: Promise<void> | null = null;
let sudahDiinisialisasi = false;
let callbackAktif: CallbackToken | null = null;

export function ambilClientIdGoogle() {
  clientId ??= fetch("/api/akun/google")
    .then((r) => (r.ok ? r.json() : { clientId: "" }))
    .then((d) => String(d.clientId || ""))
    .catch(() => "");
  return clientId;
}

function muatSkrip() {
  skrip ??= new Promise<void>((ok, gagal) => {
    if (window.google?.accounts?.id) return ok();

    const sudahAda = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (sudahAda) {
      sudahAda.addEventListener("load", () => ok(), { once: true });
      sudahAda.addEventListener(
        "error",
        () => {
          skrip = null;
          gagal(new Error("Gagal memuat Google"));
        },
        { once: true }
      );
      return;
    }

    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = () => ok();
    s.onerror = () => {
      skrip = null;
      gagal(new Error("Gagal memuat Google"));
    };
    document.head.appendChild(s);
  });
  return skrip;
}

/** Tampilkan tombol Google di elemen. Mengembalikan false bila fitur tidak aktif / gagal dimuat. */
export async function pasangTombolGoogle(
  el: HTMLElement,
  onToken: CallbackToken,
  teks: "signin_with" | "signup_with" | "continue_with" = "continue_with"
) {
  const id = await ambilClientIdGoogle();
  if (!id) return false;

  try {
    await muatSkrip();
  } catch {
    return false;
  }

  const g = window.google?.accounts.id;
  if (!g || !el.isConnected) return false;

  callbackAktif = onToken;

  if (!sudahDiinisialisasi) {
    g.initialize({
      client_id: id,
      callback: (r) => callbackAktif?.(r.credential),
      cancel_on_tap_outside: true,
    });
    sudahDiinisialisasi = true;
  }

  el.replaceChildren();
  g.renderButton(el, {
    type: "standard",
    theme: "outline",
    size: "large",
    shape: "pill",
    text: teks,
    logo_alignment: "center",
    locale: "id",
    width: Math.min(400, Math.max(200, el.clientWidth || 320)),
  });

  return true;
}