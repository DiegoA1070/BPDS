"use client";

import { useState } from "react";
import { usePOS } from "@/context/CartContext";

export default function Cart() {
  const { cart, removeFromCart, checkout } = usePOS();
  const [method, setMethod] = useState<"efectivo" | "transferencia" | "fiado">("efectivo");
  const [customer, setCustomer] = useState("");

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handleCheckout = () => {
    if (method === "fiado" && !customer.trim()) {
      alert("Ingresa el nombre del cliente para fiar.");
      return;
    }
    checkout(method, customer);
    setCustomer("");
  };

  return (
    <div className="bg-white p-5 rounded-xl shadow-sm border space-y-4">
      <h2 className="font-bold text-lg border-b pb-2">Venta Actual</h2>
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {cart.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-4">Carrito vacío</p>
        )}
        {cart.map((item) => (
          <div key={item.id} className="flex justify-between items-center text-sm">
            <div>
              <p className="font-medium">{item.name}</p>
              <p className="text-slate-500">
                {item.quantity} x ${item.price.toLocaleString("es-CO")}
              </p>
            </div>
            <button
              onClick={() => removeFromCart(item.id)}
              className="text-red-500 hover:underline text-xs"
            >
              Quitar
            </button>
          </div>
        ))}
      </div>

      <div className="border-t pt-3 space-y-3">
        <div className="flex justify-between font-bold text-lg">
          <span>Total:</span>
          <span>${total.toLocaleString("es-CO")}</span>
        </div>

        <select
          value={method}
          onChange={(e) => setMethod(e.target.value as "efectivo" | "transferencia" | "fiado")}
          className="w-full border rounded-lg p-2 text-sm"
        >
          <option value="efectivo">Efectivo</option>
          <option value="transferencia">Transferencia / QR</option>
          <option value="fiado">Fiado (Crédito)</option>
        </select>

        {method === "fiado" && (
          <input
            type="text"
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
            placeholder="Nombre del cliente..."
            className="w-full border rounded-lg p-2 text-sm"
          />
        )}

        <button
          onClick={handleCheckout}
          disabled={cart.length === 0}
          className="w-full bg-green-600 hover:bg-green-700 disabled:bg-slate-300 text-white font-semibold py-2.5 rounded-lg"
        >
          Cobrar Venta
        </button>
      </div>
    </div>
  );
}