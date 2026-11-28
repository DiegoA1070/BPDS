"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";

export default function InventoryPage() {
  const { products, sales, addProduct, updateProductStock, deleteProduct } =
    useCart();

  const [barcode, setBarcode] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("General");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) return;

    addProduct({
      barcode: barcode || Date.now().toString().slice(-8),
      name,
      category,
      price: Number(price),
      stock: Number(stock) || 0,
    });

    setBarcode("");
    setName("");
    setPrice("");
    setStock("");
  };

  const totalSalesRevenue = sales.reduce((acc, s) => acc + s.total, 0);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Resumen rápido */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm">
          <p className="text-sm text-slate-500">Productos Registrados</p>
          <p className="text-2xl font-bold mt-1">{products.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm">
          <p className="text-sm text-slate-500">Ventas Realizadas</p>
          <p className="text-2xl font-bold mt-1">{sales.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm">
          <p className="text-sm text-slate-500">Ingresos Totales</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            ${totalSalesRevenue.toLocaleString("es-CO")}
          </p>
        </div>
      </div>

      {/* Formulario Nuevo Producto */}
      <form
        onSubmit={handleCreate}
        className="bg-white p-6 rounded-xl shadow-sm space-y-4"
      >
        <h2 className="font-bold text-lg">Agregar Producto al Inventario</h2>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <input
            type="text"
            placeholder="Código de barras"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Nombre del producto *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Categoría"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="number"
            placeholder="Precio venta *"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="number"
            placeholder="Stock inicial"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-lg text-sm font-semibold"
        >
          Guardar Producto
        </button>
      </form>

      {/* Tabla de Productos */}
      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b text-xs uppercase text-slate-500">
              <th className="p-4">Código</th>
              <th className="p-4">Producto</th>
              <th className="p-4">Categoría</th>
              <th className="p-4">Precio</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y text-sm">
            {products.map((prod) => (
              <tr key={prod.id} className="hover:bg-slate-50">
                <td className="p-4 font-mono text-xs">{prod.barcode}</td>
                <td className="p-4 font-medium">{prod.name}</td>
                <td className="p-4 text-slate-500">{prod.category}</td>
                <td className="p-4 font-semibold">
                  ${prod.price.toLocaleString("es-CO")}
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        updateProductStock(prod.id, prod.stock - 1)
                      }
                      className="px-2 py-0.5 bg-slate-200 rounded"
                    >
                      -
                    </button>
                    <span className="font-bold w-8 text-center">
                      {prod.stock}
                    </span>
                    <button
                      onClick={() =>
                        updateProductStock(prod.id, prod.stock + 1)
                      }
                      className="px-2 py-0.5 bg-slate-200 rounded"
                    >
                      +
                    </button>
                  </div>
                </td>
                <td className="p-4">
                  <button
                    onClick={() => deleteProduct(prod.id)}
                    className="text-red-600 hover:underline text-xs"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}