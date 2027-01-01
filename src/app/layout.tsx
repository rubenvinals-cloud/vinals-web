import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CartProvider } from "@/lib/cart-context";
import { DEMO_MODE } from "@/lib/demo";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Viñals — Relojería española",
  description:
    "Viñals: relojes de diseño con tres colecciones permanentes y series limitadas numeradas inspiradas en los pueblos de Aragón.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="flex min-h-screen flex-col font-sans">
        <CartProvider>
          {DEMO_MODE && (
            <p className="bg-ink px-6 py-2 text-center font-sans text-xs text-paper">
              Web de demostración: catálogo de ejemplo y compra desactivada.
            </p>
          )}
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
