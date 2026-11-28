import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'ControlPOS — Punto de Venta SaaS en AWS',
  description: 'Gestión de ventas, inventario y fiados en la nube',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <CartProvider>
          <Navbar />
          <main className="max-w-7xl mx-auto p-6">{children}</main>
        </CartProvider>
      </body>
    </html>
  );
}