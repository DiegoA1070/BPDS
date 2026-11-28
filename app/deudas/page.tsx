"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePOS } from "@/context/CartContext";

interface LegacyDebtItem {
  id?: string;
  name?: string;
  code?: string;
  price?: number;
  quantity?: number;
}

export default function DeudasPage() {
  const { user, isLoaded, debts, payDebt } = usePOS();
  const [filter, setFilter] = useState<"pendientes" | "pagadas" | "todas">("pendientes");
  const [searchCustomer, setSearchCustomer] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && !user) {
      router.replace("/login/");
    }
  }, [user, isLoaded, router]);

  if (!isLoaded || !user) return null;

  const formatItems = (items: string | LegacyDebtItem[] | unknown): string => {
    if (typeof items === "string") return items;
    if (Array.isArray(items)) {
      return items
        .map((item) => {
          if (typeof item === "string") return item;
          if (item && typeof item === "object") {
            const qty = item.quantity ?? 1;
            const name = item.name ?? "Producto";
            return `${qty}x ${name}`;
          }
          return "";
        })
        .filter(Boolean)
        .join(", ");
    }
    return "Sin detalle de productos";
  };

  const totalPendiente = debts
    .filter((d) => !d.paid)
    .reduce((acc, d) => acc + d.amount, 0);

  const totalRecuperado = debts
    .filter((d) => d.paid)
    .reduce((acc, d) => acc + d.amount, 0);

  const filteredDebts = debts.filter((debt) => {
    const matchesStatus =
      filter === "todas" ? true : filter === "pendientes" ? !debt.paid : debt.paid;
    const matchesName = (debt.customerName || "")
      .toLowerCase()
      .includes(searchCustomer.toLowerCase());
    return matchesStatus && matchesName;
  });

  const handleMarkPaid = (id: string, customerName: string, amount: number) => {
    const confirmed = window.confirm(
      `¿Confirmar abono/pago total de $${amount.toLocaleString("es-CO")} por parte de ${customerName}?`
    );
    if (confirmed) {
      payDebt(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Control de Fiados y Deudas</h1>
          <p className="text-sm text-slate-500">
            Ventas a crédito registradas en este dispositivo
          </p>
        </div>

        <div className="flex gap-3">
          <div className="bg-white border rounded-xl px-4 py-2.5 shadow-sm">
            <span className="text-xs text-slate-500 block">Por cobrar</span>
            <span className="text-lg font-bold text-amber-600">
              ${totalPendiente.toLocaleString("es-CO")}
            </span>
          </div>
          <div className="bg-white border rounded-xl px-4 py-2.5 shadow-sm">
            <span className="text-xs text-slate-500 block">Pagadas</span>
            <span className="text-lg font-bold text-emerald-600">
              ${totalRecuperado.toLocaleString("es-CO")}
            </span>
          </div>
        </div>
      </div>

      {/* Filtros y búsqueda */}
      <div className="bg-white p-4 rounded-xl border shadow-sm flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setFilter("pendientes")}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition ${
              filter === "pendientes"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            Pendientes
          </button>
          <button
            onClick={() => setFilter("pagadas")}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition ${
              filter === "pagadas"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            Pagadas
          </button>
          <button
            onClick={() => setFilter("todas")}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition ${
              filter === "todas"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            Todas ({debts.length})
          </button>
        </div>

        <input
          type="text"
          value={searchCustomer}
          onChange={(e) => setSearchCustomer(e.target.value)}
          placeholder="Buscar por nombre de cliente..."
          className="border rounded-lg px-3 py-1.5 text-sm w-full sm:w-64"
        />
      </div>

      {/* Listado de deudas */}
      {filteredDebts.length === 0 ? (
        <div className="bg-white p-10 rounded-xl border text-center text-slate-400">
          No hay registros de deudas con este filtro.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredDebts.map((debt) => (
            <div
              key={debt.id}
              className="bg-white p-5 rounded-xl border shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-bold text-lg text-slate-800">{debt.customerName}</h2>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      debt.paid
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {debt.paid ? "Pagada" : "Pendiente"}
                  </span>
                </div>
                <p className="text-xs text-slate-400">Fecha: {debt.date}</p>
                <p className="text-sm text-slate-600 pt-1">{formatItems(debt.items)}</p>
              </div>

              <div className="border-t pt-3 flex items-center justify-between">
                <span className="text-lg font-bold text-slate-900">
                  ${Number(debt.amount || 0).toLocaleString("es-CO")}
                </span>

                {!debt.paid && (
                  <button
                    onClick={() => handleMarkPaid(debt.id, debt.customerName, debt.amount)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
                  >
                    Marcar Pagada
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}