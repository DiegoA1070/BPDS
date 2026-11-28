"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const session = localStorage.getItem("bpds_session");
    if (session) {
      router.replace("/pos/");
    } else {
      router.replace("/login/");
    }
  }, [router]);

  return (
    <div className="flex items-center justify-center h-screen text-slate-500">
      Cargando BPDS POS...
    </div>
  );
}