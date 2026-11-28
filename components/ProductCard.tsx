'use client';

import { Product } from '@/types';
import { useApp } from '@/context/CartContext';

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useApp();
  const outOfStock = product.stock <= 0;

  return (
    <div
      onClick={() => !outOfStock && addToCart(product)}
      className={`bg-white border rounded-lg p-4 shadow-sm transition flex flex-col justify-between ${
        outOfStock
          ? 'border-slate-200 opacity-60 cursor-not-allowed'
          : 'border-slate-200 hover:shadow-md hover:border-emerald-500 cursor-pointer'
      }`}
    >
      <div>
        <span className="text-xs text-slate-400 font-mono">{product.barcode}</span>
        <h3 className="font-semibold text-slate-800 mt-1">{product.name}</h3>
        <p className="text-xs text-slate-500 mt-0.5">{product.category}</p>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <span className="font-bold text-emerald-600">
          ${product.price.toLocaleString('es-CO')}
        </span>
        <span className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">
          Stock: {product.stock}
        </span>
      </div>
    </div>
  );
}