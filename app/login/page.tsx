"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePOS } from "@/context/CartContext";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const { login, user, isLoaded } = usePOS();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && user) {
      router.replace("/pos/");
    }
  }, [user, isLoaded, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(username, pin)) {
      router.push("/pos/");
    } else {
      setError("Usuario o PIN incorrecto");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow-md w-full max-w-sm space-y-4"
      >
        <h1 className="text-2xl font-bold text-center">Acceso POS</h1>
        {error && (
          <p className="bg-red-100 text-red-700 p-2 rounded text-sm text-center">
            {error}
          </p>
        )}
        <div>
          <label className="block text-sm font-medium mb-1">Usuario</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="admin o caja1"
            className="w-full border rounded-lg p-2"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">PIN / Contraseña</label>
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="••••"
            className="w-full border rounded-lg p-2"
            required
          />
        </div>
        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg"
        >
          Ingresar a Caja
        </button>
      </form>
    </div>
  );
}