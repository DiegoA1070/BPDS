import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import Navbar from "@/components/Navbar";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-slate-100 text-slate-900">
        <CartProvider>
          <Navbar />
          <main className="max-w-7xl mx-auto p-4">{children}</main>
        </CartProvider>
      </body>
    </html>
  );
}