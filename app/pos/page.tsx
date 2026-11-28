"use client";

import { useState, useRef } from "react";
import { useCart } from "@/context/CartContext";
import { Sale } from "@/types";

export default function PosPage() {
  const {
    products,
    cart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    completeSale,
    totalAmount,
  } = useCart();

  const [search, setSearch] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<Sale["paymentMethod"]>("Efectivo");
  const [cashReceived, setCashReceived] = useState<string>("");
  const [customerName, setCustomerName] = useState<string>("");
  const [customerPhone, setCustomerPhone] = useState<string>("");
  const [lastReceipt, setLastReceipt] = useState<Sale | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode.includes(search)
  );

  // Soporta lector de código de barras (envía Enter al terminar)
  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = search.trim();
    if (!trimmed) return;

    const exactMatch = products.find((p) => p.barcode === trimmed);
    if (exactMatch) {
      addToCart(exactMatch);
      setSearch("");
    } else if (filteredProducts.length === 1) {
      addToCart(filteredProducts[0]);
      setSearch("");
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;

    if (paymentMethod === "Fiado / Crédito" && !customerName.trim()) {
      alert("Ingresa el nombre del cliente para registrar la deuda.");
      return;
    }

    const received =
      paymentMethod === "Efectivo" ? Number(cashReceived) : totalAmount;

    if (paymentMethod === "Efectivo" && received < totalAmount) {
      alert("El monto recibido es menor al total a pagar.");
      return;
    }

    const sale = completeSale(paymentMethod, {
      cashReceived: received,
      customerName,
      customerPhone,
    });

    if (sale) {
      setLastReceipt(sale);
      setCashReceived("");
      setCustomerName("");
      setCustomerPhone("");
      searchInputRef.current?.focus();
    }
  };

  const changeAmount =
    paymentMethod === "Efectivo" && Number(cashReceived) > totalAmount
      ? Number(cashReceived) - totalAmount
      : 0;

  return (
    <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Columna Izquierda: Catálogo y Escáner */}
      <div className="lg:col-span-2 space-y-4">
        <form
          onSubmit={handleBarcodeSubmit}
          className="bg-white p-4 rounded-xl shadow-sm"
        >
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Escanear código de barras o buscar producto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
            className="w-full px-4 py-3 border border-slate-300 rounded-lg text-lg focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </form>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {filteredProducts.map((product) => (
            <button
              key={product.id}
              onClick={() => addToCart(product)}
              disabled={product.stock === 0}
              className={`p-4 rounded-xl text-left border transition flex flex-col justify-between ${
                product.stock === 0
                  ? "bg-slate-200 border-slate-300 opacity-60 cursor-not-allowed"
                  : "bg-white border-slate-200 hover:border-emerald-500 hover:shadow-md"
              }`}
            >
              <div>
                <span className="text-xs text-slate-400 font-mono">
                  {product.barcode}
                </span>
                <h3 className="font-semibold text-slate-800 mt-1 line-clamp-2">
                  {product.name}
                </h3>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="font-bold text-emerald-600">
                  ${product.price.toLocaleString("es-CO")}
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    product.stock <= 5
                      ? "bg-amber-100 text-amber-800"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  Stock: {product.stock}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Columna Derecha: Ticket de Venta */}
      <div className="bg-white rounded-xl shadow-sm p-5 flex flex-col justify-between min-h-[calc(100vh-110px)] sticky top-4">
        <div>
          <div className="flex items-center justify-between border-b pb-3">
            <h2 className="font-bold text-lg">Ticket Actual</h2>
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-xs text-red-600 hover:underline"
              >
                Vaciar
              </button>
            )}
          </div>

          <div className="mt-3 space-y-3 max-h-60 overflow-y-auto pr-1">
            {cart.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-10">
                No hay productos en el carrito
              </p>
            ) : (
              cart.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between border-b border-slate-100 pb-2"
                >
                  <div className="flex-1 pr-2">
                    <p className="text-sm font-medium">{product.name}</p>
                    <p className="text-xs text-slate-500">
                      ${product.price.toLocaleString("es-CO")} c/u
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                      className="w-7 h-7 bg-slate-100 rounded font-bold hover:bg-slate-200"
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-sm font-semibold">
                      {quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                      className="w-7 h-7 bg-slate-100 rounded font-bold hover:bg-slate-200"
                    >
                      +
                    </button>
                    <button
                      onClick={() => removeFromCart(product.id)}
                      className="text-red-500 text-xs ml-1"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Resumen y Cobro */}
        <div className="border-t pt-4 space-y-3">
          <div className="flex justify-between items-center text-xl font-bold">
            <span>TOTAL:</span>
            <span className="text-emerald-600">
              ${totalAmount.toLocaleString("es-CO")}
            </span>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Método de Pago
            </label>
            <select
              value={paymentMethod}
              onChange={(e) =>
                setPaymentMethod(e.target.value as Sale["paymentMethod"])
              }
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="Efectivo">Efectivo</option>
              <option value="Nequi / QR">Nequi / QR</option>
              <option value="Transferencia">Transferencia</option>
              <option value="Fiado / Crédito">Fiado / Crédito</option>
            </select>
          </div>

          {paymentMethod === "Efectivo" && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Recibido
                </label>
                <input
                  type="number"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  placeholder="0"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Cambio / Devuelta
                </label>
                <div className="w-full bg-slate-100 rounded-lg px-3 py-2 text-sm font-bold text-slate-700">
                  ${changeAmount.toLocaleString("es-CO")}
                </div>
              </div>
            </div>
          )}

          {paymentMethod === "Fiado / Crédito" && (
            <div className="space-y-2 bg-amber-50 p-3 rounded-lg border border-amber-200">
              <input
                type="text"
                placeholder="Nombre del cliente *"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full border border-amber-300 bg-white rounded-lg px-3 py-1.5 text-sm"
              />
              <input
                type="tel"
                placeholder="Teléfono / WhatsApp (opcional)"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full border border-amber-300 bg-white rounded-lg px-3 py-1.5 text-sm"
              />
            </div>
          )}

          <button
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold py-3 rounded-xl transition"
          >
            Cobrar Venta
          </button>

          {lastReceipt && (
            <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg text-xs text-emerald-900">
              <p className="font-bold">Venta {lastReceipt.id} registrada</p>
              <p>
                Total: ${lastReceipt.total.toLocaleString("es-CO")} (
                {lastReceipt.paymentMethod})
              </p>
              {lastReceipt.customerName && (
                <p>Cliente: {lastReceipt.customerName}</p>
              )}
              {lastReceipt.paymentMethod === "Efectivo" && (
                <p>Cambio: ${lastReceipt.change?.toLocaleString("es-CO")}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}