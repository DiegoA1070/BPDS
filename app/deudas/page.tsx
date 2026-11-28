'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/CartContext';

export default function DeudasPage() {
  const { user, debts, payDebt } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (!user) router.push('/login');
  }, [user, router]);

  if (!user) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Control de Fiados / Deudas</h1>

      <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 border-b text-slate-600">
            <tr>
              <th className="p-3">Cliente</th>
              <th className="p-3">Fecha</th>
              <th className="p-3">Monto</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Acción</th>
            </tr>
          </thead>
          <tbody>
            {debts.map((d) => (
              <tr key={d.id} className="border-b last:border-none">
                <td className="p-3 font-medium">{d.customerName}</td>
                <td className="p-3 text-slate-500">{d.date}</td>
                <td className="p-3 font-semibold">${d.amount.toLocaleString('es-CO')}</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      d.status === 'pagado'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {d.status.toUpperCase()}
                  </span>
                </td>
                <td className="p-3">
                  {d.status === 'pendiente' && (
                    <button
                      onClick={() => payDebt(d.id)}
                      className="bg-slate-900 hover:bg-slate-700 text-white text-xs px-3 py-1.5 rounded"
                    >
                      Marcar Pagado
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}