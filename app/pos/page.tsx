"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePOS } from "@/context/CartContext";
import ProductCard from "@/components/ProductCard";
import Cart from "@/components/Cart";

export default function POSPage() {
  const { user, isLoaded, products, addToCart } = usePOS();
  const [search, setSearch] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && !user) {
      router.replace("/login/");
    }
  }, [user, isLoaded, router]);

  if (!isLoaded || !user) return null;

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode.includes(search)
  );

  // Al escanear con lector de código de barras (envía Enter)
  const handleBarcodeEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && search.trim() !== "") {
      const exactMatch = products.find((p) => p.barcode === search.trim());
      if (exactMatch) {
        addToCart(exactMatch);
        setSearch("");
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleBarcodeEnter}
          placeholder="Buscar producto o escanear código de barras..."
          className="w-full p-3 border rounded-xl bg-white shadow-sm"
          autoFocus
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
      <div>
        <Cart />
      </div>
    </div>
  );
}