'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/CartContext';

export default function InventoryPage() {
  const { user, products, addProduct } = useApp();
  const router = useRouter();

  const [name, setName] = useState('');
  const [barcode, setBarcode] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    if (!user) router.push('/login');
    else if (user.role !== 'admin') router.push('/pos');
  }, [user, router]);

  if (!user || user.role !== 'admin') return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addProduct({
      name,
      barcode,
      price: Number(price),
      stock: Number(stock),
      category: category || 'General',
    });
    setName('');
    setBarcode('');
    setPrice('');
    setStock('');
    setCategory('');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Gestión de Inventario (Admin)</h1>

      <form onSubmit={handleAdd} className="bg-white p-5 rounded-lg border shadow-sm grid grid-cols-1 md:grid-cols-6 gap-3">
        <input
          type="text"
          placeholder="Código barras"
          required
          value={barcode}
          onChange={(e) => setBarcode(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Nombre producto"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border rounded px-3 py-2 text-sm md:col-span-2"
        />
        <input
          type="number"
          placeholder="Precio"
          required
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        />
        <input
          type="number"
          placeholder="Stock"
          required
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded px-4 py-2 text-sm"
        >
          + Agregar
        </button>
      </form>

      <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 border-b text-slate-600">
            <tr>
              <th className="p-3">Código</th>
              <th className="p-3">Producto</th>
              <th className="p-3">Precio</th>
              <th className="p-3">Stock</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b last:border-none">
                <td className="p-3 font-mono text-xs">{p.barcode}</td>
                <td className="p-3 font-medium">{p.name}</td>
                <td className="p-3">${p.price.toLocaleString('es-CO')}</td>
                <td className="p-3">{p.stock} uds</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}