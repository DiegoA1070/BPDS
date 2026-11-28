'use client';

import { useState } from 'react';
import { useApp } from '@/context/CartContext';

export default function Cart() {
  const { cart, removeFromCart, clearCart, totalAmount, completeSale } = useApp();
  const [paymentMethod, setPaymentMethod] = useState<'efectivo' | 'transferencia' | 'fiado'>('efectivo');
  const [customerName, setCustomerName] = useState('');

  const handleCheckout = () => {
    if (cart.length === 0) return;

    if (paymentMethod === 'fiado') {
      if (!customerName.trim()) {
        alert('Ingresa el nombre del cliente para registrar el fiado.');
        return;
      }
      completeSale('Fiado / Crédito', { customerName });
      alert(`Fiado registrado a nombre de ${customerName}`);
    } else if (paymentMethod === 'transferencia') {
      completeSale('Transferencia');
      alert(`Venta completada por $${totalAmount.toLocaleString('es-CO')} (Transferencia)`);
    } else {
      completeSale('Efectivo', { cashReceived: totalAmount });
      alert(`Venta completada por $${totalAmount.toLocaleString('es-CO')} (Efectivo)`);
    }

    clearCart();
    setCustomerName('');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col h-full">
      <h2 className="font-bold text-lg text-slate-800 border-b pb-3">Ticket de Venta</h2>

      <div className="flex-1 overflow-y-auto my-4 space-y-3">
        {cart.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">No hay productos en el carrito</p>
        ) : (
          cart.map(({ product, quantity }) => (
            <div key={product.id} className="flex items-center justify-between text-sm border-b pb-2">
              <div>
                <p className="font-medium text-slate-800">{product.name}</p>
                <p className="text-xs text-slate-500">
                  {quantity} x ${product.price.toLocaleString('es-CO')}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-semibold">
                  ${(product.price * quantity).toLocaleString('es-CO')}
                </span>
                <button
                  onClick={() => removeFromCart(product.id)}
                  className="text-rose-500 hover:text-rose-700 font-bold"
                >
                  ×
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="border-t pt-4 space-y-3">
        <div className="flex justify-between text-lg font-bold text-slate-900">
          <span>Total:</span>
          <span>${totalAmount.toLocaleString('es-CO')}</span>
        </div>

        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value as 'efectivo' | 'transferencia' | 'fiado')}
          className="w-full border rounded-md p-2 text-sm bg-slate-50"
        >
          <option value="efectivo">Efectivo</option>
          <option value="transferencia">Transferencia / QR</option>
          <option value="fiado">Fiado (Crédito)</option>
        </select>

        {paymentMethod === 'fiado' && (
          <input
            type="text"
            placeholder="Nombre del cliente..."
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full border rounded-md p-2 text-sm"
          />
        )}

        <button
          onClick={handleCheckout}
          disabled={cart.length === 0}
          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-semibold py-2.5 rounded-md transition"
        >
          Cobrar Venta
        </button>
      </div>
    </div>
  );
}