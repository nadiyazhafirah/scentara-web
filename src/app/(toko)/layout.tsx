// Tata letak halaman toko: header, navigasi bawah (HP), pesan toast, dan animasi gulir.
import { Footer } from "@/components/tata-letak/Footer";
import { BottomNav } from "@/components/tata-letak/BottomNav";
import { Header } from "@/components/tata-letak/Header";
import { Toaster } from "@/components/tata-letak/Toaster";

export default function TataLetakToko({ children }: { children: React.ReactNode }) {
  return (
    <div className="pb-[calc(72px+env(safe-area-inset-bottom))] md:pb-0">
      <Header />
      {children}
      <Footer />
      <BottomNav />
      <Toaster />
    </div>
  );
}
