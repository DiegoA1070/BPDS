"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";

export default function DeudasPage() {
  const { debts, registerDebtPayment } = useCart();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"Pendiente" | "Pagado" | "Todas">("Pendiente");
  const [abonoInputs, setAbonoInputs] = useState<Record<string, string>>({});

  const filteredDebts = debts.filter((d) => {
    const matchesQuery =
      d.customerName.toLowerCase().includes(query.toLowerCase()) ||
      d.id.toLowerCase().includes(query.toLowerCase()) ||
      (d.customerPhone && d.customerPhone.includes(query));
    const matchesStatus = filter === "Todas" || d.status === filter;
    return matchesQuery && matchesStatus;
  });

  const totalPending = debts
    .filter((d) => d.status === "Pendiente")
    .reduce((acc, d) => acc + d.remainingBalance, 0);

  const pendingCount = debts.filter((d) => d.status === "Pendiente").length;

  const handleAbono = (debtId: string, remaining: number) => {
    const raw = Number(abonoInputs[debtId] || 0);
    if (raw <= 0) return;
    registerDebtPayment(debtId, Math.min(raw, remaining));
    setAbonoInputs((prev) => ({ ...prev, [debtId]: "" }));
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm">
          <p className="text-sm text-slate-500">Cartera Pendiente por Cobrar</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">
            ${totalPending.toLocaleString("es-CO")}
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm">
          <p className="text-sm text-slate-500">Cuentas Pendientes</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">
            {pendingCount}
          </p>
        </div>
      </div>

      {/* Filtros y búsqueda */}
      <div className="bg-white p-4 rounded-xl shadow-sm flex flex-col sm:flex-row gap-3 justify-between">
        <input
          type="text"
          placeholder="Buscar cliente, teléfono o código de deuda..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 border border-slate-300 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <div className="flex gap-2">
          {(["Pendiente", "Pagado", "Todas"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filter === tab
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Listado de deudas */}
      <div className="space-y-4">
        {filteredDebts.length === 0 ? (
          <div className="bg-white p-10 rounded-xl text-center text-slate-400 text-sm">
            No hay registros para este filtro.
          </div>
        ) : (
          filteredDebts.map((debt) => (
            <div
              key={debt.id}
              className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-lg text-slate-900">
                    {debt.customerName}
                  </span>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                      debt.status === "Pendiente"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {debt.status}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    {debt.id} · Venta {debt.saleId}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Fecha: {debt.date}
                  {debt.customerPhone ? ` · Tel: ${debt.customerPhone}` : ""}
                </p>
                <p className="text-sm text-slate-700 pt-1">
                  Total fiado:{" "}
                  <strong>${debt.totalDebt.toLocaleString("es-CO")}</strong> ·
                  Saldo pendiente:{" "}
                  <strong className="text-amber-600">
                    ${debt.remainingBalance.toLocaleString("es-CO")}
                  </strong>
                </p>
                {debt.payments.length > 0 && (
                  <div className="text-xs text-slate-500 pt-1">
                    Abonos:{" "}
                    {debt.payments
                      .map(
                        (p) =>
                          `$${p.amount.toLocaleString("es-CO")} (${p.date})`
                      )
                      .join(" · ")}
                  </div>
                )}
              </div>

              {debt.status === "Pendiente" && (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    placeholder="Monto abono"
                    value={abonoInputs[debt.id] || ""}
                    onChange={(e) =>
                      setAbonoInputs((prev) => ({
                        ...prev,
                        [debt.id]: e.target.value,
                      }))
                    }
                    className="w-36 border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                  <button
                    onClick={() =>
                      handleAbono(debt.id, debt.remainingBalance)
                    }
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-semibold"
                  >
                    Abonar
                  </button>
                  <button
                    onClick={() =>
                      registerDebtPayment(debt.id, debt.remainingBalance)
                    }
                    className="bg-slate-800 hover:bg-slate-900 text-white px-3 py-2 rounded-lg text-sm font-medium"
                  >
                    Saldar Todo
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}