'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/CartContext';
import ProductCard from '@/components/ProductCard';
import Cart from '@/components/Cart';

export default function PosPage() {
  const { user, products, addToCart } = useApp();
  const [search, setSearch] = useState('');
  const router = useRouter();

  useEffect(() => {
    if (!user) router.push('/login');
  }, [user, router]);

  if (!user) return null;

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode.includes(search)
  );

  // Soporte para lector de código de barras (dispara Enter)
  const handleBarcodeEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && search.trim()) {
      const exactMatch = products.find((p) => p.barcode === search.trim());
      if (exactMatch) {
        addToCart(exactMatch);
        setSearch('');
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <input
          type="text"
          placeholder="Buscar por nombre o escanear código de barras..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleBarcodeEnter}
          autoFocus
          className="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 text-sm shadow-sm focus:outline-none focus:border-emerald-500"
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>

      <div className="lg:col-span-1">
        <Cart />
      </div>
    </div>
  );
}