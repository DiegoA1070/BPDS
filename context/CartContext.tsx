"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { User, Product, CartItem, Debt } from "@/types";

interface POSContextType {
  user: User | null;
  login: (username: string, pin: string) => boolean;
  logout: () => void;
  products: Product[];
  addProduct: (product: Omit<Product, "id">) => void;
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  checkout: (paymentMethod: "efectivo" | "transferencia" | "fiado", customerName?: string) => void;
  debts: Debt[];
  payDebt: (debtId: string) => void;
  isLoaded: boolean;
}

const POSContext = createContext<POSContextType | undefined>(undefined);

const INITIAL_PRODUCTS: Product[] = [
  { id: "1", barcode: "7701001", name: "Arroz Diana 1kg", price: 4800, stock: 50 },
  { id: "2", barcode: "7701002", name: "Aceite Gourmet 1L", price: 11500, stock: 30 },
  { id: "3", barcode: "7701003", name: "Leche Entera 1L", price: 4200, stock: 40 },
];

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Cargar datos desde localStorage al iniciar en el cliente
  useEffect(() => {
    const savedUser = localStorage.getItem("pos_user");
    const savedProducts = localStorage.getItem("pos_products");
    const savedDebts = localStorage.getItem("pos_debts");

    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedProducts) setProducts(JSON.parse(savedProducts));
    if (savedDebts) setDebts(JSON.parse(savedDebts));
    setIsLoaded(true);
  }, []);

  // Sincronizar cambios con localStorage
  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem("pos_products", JSON.stringify(products));
  }, [products, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem("pos_debts", JSON.stringify(debts));
  }, [debts, isLoaded]);

  const login = (username: string, pin: string): boolean => {
    // Credenciales estáticas locales (puedes agregar más cajeros aquí)
    if (username.toLowerCase() === "admin" && pin === "1234") {
      const loggedUser: User = { username: "admin", name: "Administrador", role: "admin" };
      setUser(loggedUser);
      localStorage.setItem("pos_user", JSON.stringify(loggedUser));
      return true;
    }
    if (username.toLowerCase() === "caja1" && pin === "0000") {
      const loggedUser: User = { username: "caja1", name: "Cajero Principal", role: "cajero" };
      setUser(loggedUser);
      localStorage.setItem("pos_user", JSON.stringify(loggedUser));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("pos_user");
  };

  const addProduct = (newProd: Omit<Product, "id">) => {
    setProducts((prev) => [...prev, { ...newProd, id: Date.now().toString() }]);
  };

  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearCart = () => setCart([]);

  const checkout = (
    paymentMethod: "efectivo" | "transferencia" | "fiado",
    customerName = "Cliente General"
  ) => {
    if (cart.length === 0) return;

    const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

    // Descontar del inventario
    setProducts((prev) =>
      prev.map((prod) => {
        const sold = cart.find((c) => c.id === prod.id);
        return sold ? { ...prod, stock: Math.max(0, prod.stock - sold.quantity) } : prod;
      })
    );

    // Si es fiado, registrar en deudas
    if (paymentMethod === "fiado") {
      const newDebt: Debt = {
        id: Date.now().toString(),
        customerName,
        amount: total,
        date: new Date().toLocaleDateString("es-CO"),
        items: cart.map((i) => `${i.quantity}x ${i.name}`).join(", "),
        paid: false,
      };
      setDebts((prev) => [newDebt, ...prev]);
    }

    clearCart();
  };

  const payDebt = (debtId: string) => {
    setDebts((prev) =>
      prev.map((d) => (d.id === debtId ? { ...d, paid: true } : d))
    );
  };

  return (
    <POSContext.Provider
      value={{
        user,
        login,
        logout,
        products,
        addProduct,
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        checkout,
        debts,
        payDebt,
        isLoaded,
      }}
    >
      {children}
    </POSContext.Provider>
  );
}

export const usePOS = () => {
  const context = useContext(POSContext);
  if (!context) throw new Error("usePOS debe usarse dentro de CartProvider");
  return context;
};