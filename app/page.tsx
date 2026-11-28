"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePOS } from "@/context/CartContext";

export default function HomePage() {
  const { user, isLoaded } = usePOS();
  const router = useRouter();

  useEffect(() => {
    if (!isLoaded) return;
    if (user) {
      router.replace("/pos/");
    } else {
      router.replace("/login/");
    }
  }, [user, isLoaded, router]);

  return <div className="p-10 text-center">Cargando sistema POS...</div>;
}