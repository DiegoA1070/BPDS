"use client";

import { Product } from "@/types";
import { usePOS } from "@/context/CartContext";

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = usePOS();

  return (
    <button
      onClick={() => addToCart(product)}
      disabled={product.stock <= 0}
      className="bg-white p-4 rounded-xl shadow-sm border text-left hover:border-blue-500 disabled:opacity-50 transition"
    >
      <p className="text-xs text-slate-400">{product.barcode}</p>
      <h3 className="font-semibold text-slate-800 truncate">{product.name}</h3>
      <p className="text-blue-600 font-bold mt-1">
        ${product.price.toLocaleString("es-CO")}
      </p>
      <p className="text-xs text-slate-500 mt-1">Stock: {product.stock}</p>
    </button>
  );
}