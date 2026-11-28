'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useApp } from '@/context/CartContext';

export default function Navbar() {
  const { user, logout } = useApp();
  const router = useRouter();
  const pathname = usePathname();

  if (!user || pathname === '/login') return null;

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <nav className="bg-slate-900 text-white px-6 py-3 flex items-center justify-between shadow-md">
      <div className="flex items-center gap-6">
        <span className="font-bold text-lg text-emerald-400">ControlPOS</span>
        <div className="flex gap-4 text-sm">
          <Link href="/pos" className="hover:text-emerald-300 transition">
            Caja POS
          </Link>
          <Link href="/deudas" className="hover:text-emerald-300 transition">
            Fiados / Deudas
          </Link>
          {user.role === 'admin' && (
            <Link href="/inventory" className="hover:text-emerald-300 transition">
              Inventario (Admin)
            </Link>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 text-sm">
        <span className="bg-slate-800 px-3 py-1 rounded-full text-xs uppercase tracking-wider text-slate-300">
          {user.role}: {user.name}
        </span>
        <button
          onClick={handleLogout}
          className="bg-rose-600 hover:bg-rose-700 px-3 py-1.5 rounded text-xs font-medium transition"
        >
          Salir
        </button>
      </div>
    </nav>
  );
}