'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, User, Debt } from '@/types';

interface AppContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  total: number;
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  debts: Debt[];
  addDebt: (debt: Omit<Debt, 'id' | 'date' | 'status'>) => void;
  payDebt: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const INITIAL_PRODUCTS: Product[] = [
  { id: '1', barcode: '7701001', name: 'Arroz Blanco 1kg', price: 4500, stock: 40, category: 'Granos' },
  { id: '2', barcode: '7701002', name: 'Aceite Vegetal 1L', price: 11200, stock: 25, category: 'Abarrotes' },
  { id: '3', barcode: '7701003', name: 'Leche Entera 1L', price: 4800, stock: 30, category: 'Lácteos' },
  { id: '4', barcode: '7701004', name: 'Café Molido 500g', price: 14500, stock: 15, category: 'Bebidas' },
];

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [debts, setDebts] = useState<Debt[]>([
    { id: '1', customerName: 'Carlos Mendoza', phone: '3001234567', amount: 25000, date: '2026-11-25', status: 'pendiente' },
  ]);

  useEffect(() => {
    const savedUser = localStorage.getItem('saas_pos_user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem('saas_pos_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('saas_pos_user');
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => setCart([]);

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const addProduct = (newProd: Omit<Product, 'id'>) => {
    setProducts((prev) => [...prev, { ...newProd, id: crypto.randomUUID() }]);
  };

  const addDebt = (newDebt: Omit<Debt, 'id' | 'date' | 'status'>) => {
    setDebts((prev) => [
      ...prev,
      {
        ...newDebt,
        id: crypto.randomUUID(),
        date: new Date().toISOString().split('T')[0],
        status: 'pendiente',
      },
    ]);
  };

  const payDebt = (id: string) => {
    setDebts((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: 'pagado' } : d))
    );
  };

  return (
    <AppContext.Provider
      value={{
        user,
        login,
        logout,
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        total,
        products,
        addProduct,
        debts,
        addDebt,
        payDebt,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp debe usarse dentro de CartProvider');
  return context;
};