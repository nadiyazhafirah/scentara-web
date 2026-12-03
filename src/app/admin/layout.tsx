// Tata letak halaman admin (tanpa header & navigasi toko).
import type { Metadata } from "next";
import { Toaster } from "@/components/tata-letak/Toaster";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function TataLetakAdmin({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster />
    </>
  );
}
