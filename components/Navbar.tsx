"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { UserSession } from "@/types";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserSession | null>(null);

  useEffect(() => {
    const session = localStorage.getItem("bpds_session");
    if (session) {
      setUser(JSON.parse(session));
    } else if (pathname !== "/login/" && pathname !== "/login") {
      router.push("/login/");
    }
  }, [pathname, router]);

  if (pathname === "/login/" || pathname === "/login") return null;

  const handleLogout = () => {
    localStorage.removeItem("bpds_session");
    router.push("/login/");
  };

  return (
    <header className="bg-slate-900 text-white px-6 py-3 flex items-center justify-between shadow-md">
      <div className="flex items-center gap-6">
        <span className="font-bold text-xl tracking-wide text-emerald-400">
          ControlPOS
        </span>
        <nav className="flex gap-2">
          <Link
            href="/pos/"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              pathname.startsWith("/pos")
                ? "bg-emerald-600 text-white"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            Caja POS
          </Link>
          <Link
            href="/inventory/"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              pathname.startsWith("/inventory")
                ? "bg-emerald-600 text-white"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            Inventario
          </Link>
          <Link
            href="/deudas/"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              pathname.startsWith("/deudas")
                ? "bg-emerald-600 text-white"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            Deudas
          </Link>
        </nav>
      </div>

      <div className="flex items-center gap-4">
        {user && (
          <span className="text-sm text-slate-300">
            Cajero: <strong className="text-white">{user.username}</strong>
          </span>
        )}
        <button
          onClick={handleLogout}
          className="bg-red-600 hover:bg-red-700 text-white text-sm px-3 py-1.5 rounded-lg transition"
        >
          Salir
        </button>
      </div>
    </header>
  );
}