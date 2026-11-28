'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/CartContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useApp();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error || 'Error al iniciar sesión');
      return;
    }

    login(data.user);
    router.push('/pos');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow-md border border-slate-200 w-full max-w-md space-y-5"
      >
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
            ControlPOS SaaS
          </span>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">Ingreso al Sistema</h1>
          <p className="text-sm text-slate-500 mt-1">Acceso para Administradores y Empleados</p>
        </div>

        {error && (
          <div className="bg-rose-50 text-rose-600 text-sm p-3 rounded border border-rose-200">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Correo</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@tienda.com o cajero@tienda.com"
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Contraseña</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-lg transition"
        >
          Iniciar Sesión
        </button>

        <div className="text-xs text-slate-400 bg-slate-50 p-3 rounded space-y-1">
          <p><strong>Admin:</strong> admin@tienda.com / admin123</p>
          <p><strong>Empleado:</strong> cajero@tienda.com / cajero123</p>
        </div>
      </form>
    </div>
  );
}