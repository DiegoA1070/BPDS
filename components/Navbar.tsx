"use client";

import Link from "next/link";
import { usePOS } from "@/context/CartContext";

export default function Navbar() {
  const { user, logout } = usePOS();

  if (!user) return null;

  return (
    <nav className="bg-slate-900 text-white px-6 py-3 flex justify-between items-center">
      <div className="flex gap-6 items-center">
        <span className="font-bold text-lg">BPDS POS</span>
        <Link href="/pos/" className="hover:text-blue-300">Caja</Link>
        <Link href="/inventory/" className="hover:text-blue-300">Inventario</Link>
        <Link href="/deudas/" className="hover:text-blue-300">Fiados / Deudas</Link>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-sm text-slate-300">{user.name}</span>
        <button
          onClick={logout}
          className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm"
        >
          Salir
        </button>
      </div>
    </nav>
  );
}