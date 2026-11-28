"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { usePOS } from "@/context/CartContext";
import { Product } from "@/types";

export default function InventoryPage() {
  const { user, isLoaded, products, addProduct } = usePOS();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState("");
  const [barcode, setBarcode] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (isLoaded && !user) {
      router.replace("/login/");
    }
  }, [user, isLoaded, router]);

  if (!isLoaded || !user) return null;

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    if (!name.trim() || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setFeedback("Completa el nombre y un precio válido.");
      return;
    }

    addProduct({
      name: name.trim(),
      barcode: barcode.trim() || Date.now().toString().slice(-7),
      price: parsedPrice,
      stock: Number.isNaN(parsedStock) || parsedStock < 0 ? 0 : Math.floor(parsedStock),
    });

    setName("");
    setBarcode("");
    setPrice("");
    setStock("");
    setFeedback("Producto agregado al inventario local.");
  };

  // Exportar respaldo JSON de inventario y deudas
  const handleExportBackup = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      products: JSON.parse(localStorage.getItem("pos_products") || "[]"),
      debts: JSON.parse(localStorage.getItem("pos_debts") || "[]"),
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `respaldo-pos-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Importar respaldo JSON y recargar estado
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(String(event.target?.result || "{}"));
        if (Array.isArray(parsed.products)) {
          localStorage.setItem("pos_products", JSON.stringify(parsed.products));
        }
        if (Array.isArray(parsed.debts)) {
          localStorage.setItem("pos_debts", JSON.stringify(parsed.debts));
        }
        window.location.reload();
      } catch {
        setFeedback("El archivo JSON no tiene un formato válido.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const filteredProducts = products.filter(
    (p: Product) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode.toLowerCase().includes(search.toLowerCase())
  );

  const totalInventoryValue = products.reduce(
    (acc, p) => acc + p.price * p.stock,
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inventario</h1>
          <p className="text-sm text-slate-500">
            {products.length} productos registrados · Valor estimado: $
            {totalInventoryValue.toLocaleString("es-CO")}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportBackup}
            className="bg-slate-800 hover:bg-slate-900 text-white text-sm font-medium px-3.5 py-2 rounded-lg transition"
          >
            Exportar JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="bg-white hover:bg-slate-50 text-slate-800 border text-sm font-medium px-3.5 py-2 rounded-lg transition"
          >
            Importar JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportBackup}
            className="hidden"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Formulario nuevo producto */}
        <form
          onSubmit={handleCreateProduct}
          className="bg-white p-5 rounded-xl border shadow-sm space-y-4 h-fit"
        >
          <h2 className="font-bold text-lg text-slate-800">Nuevo Producto</h2>

          {feedback && (
            <p className="text-xs bg-blue-50 text-blue-700 p-2.5 rounded-lg">
              {feedback}
            </p>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">Nombre</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Azúcar Blanca 1kg"
              className="w-full border rounded-lg p-2 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Código de barras</label>
            <input
              type="text"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              placeholder="Opcional si se genera automático"
              className="w-full border rounded-lg p-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Precio ($)</label>
              <input
                type="number"
                min="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="4500"
                className="w-full border rounded-lg p-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Stock inicial</label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="20"
                className="w-full border rounded-lg p-2 text-sm"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition"
          >
            Guardar Producto
          </button>
        </form>

        {/* Tabla de productos */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border shadow-sm space-y-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar por nombre o código de barras..."
            className="w-full border rounded-lg p-2.5 text-sm"
          />

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b text-slate-500">
                <tr>
                  <th className="py-2 pr-3">Código</th>
                  <th className="py-2 pr-3">Producto</th>
                  <th className="py-2 pr-3">Precio</th>
                  <th className="py-2">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td className="py-2.5 pr-3 font-mono text-xs text-slate-500">
                      {product.barcode}
                    </td>
                    <td className="py-2.5 pr-3 font-medium text-slate-800">
                      {product.name}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-blue-600">
                      ${product.price.toLocaleString("es-CO")}
                    </td>
                    <td className="py-2.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          product.stock <= 5
                            ? "bg-red-100 text-red-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {product.stock}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-400">
                      No se encontraron productos.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}