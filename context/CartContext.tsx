"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Product, CartItem, Sale, Debt } from "@/types";

interface CartContextType {
  products: Product[];
  cart: CartItem[];
  sales: Sale[];
  debts: Debt[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  completeSale: (
    paymentMethod: Sale["paymentMethod"],
    options?: {
      cashReceived?: number;
      customerName?: string;
      customerPhone?: string;
    }
  ) => Sale | null;
  registerDebtPayment: (debtId: string, amount: number) => void;
  addProduct: (product: Omit<Product, "id">) => void;
  updateProductStock: (productId: string, newStock: number) => void;
  deleteProduct: (productId: string) => void;
  totalAmount: number;
}

const INITIAL_PRODUCTS: Product[] = [
  { id: "1", barcode: "7702001001", name: "Arroz Diana 500g", category: "Granos", price: 2400, stock: 45 },
  { id: "2", barcode: "7702001002", name: "Aceite Gourmet 1L", category: "Despensa", price: 11500, stock: 20 },
  { id: "3", barcode: "7702001003", name: "Leche Alquería Entera 1L", category: "Lácteos", price: 4800, stock: 30 },
  { id: "4", barcode: "7702001004", name: "Huevos AA x30", category: "Frescos", price: 16500, stock: 15 },
  { id: "5", barcode: "7702001005", name: "Azúcar Incauca 1kg", category: "Despensa", price: 4900, stock: 25 },
  { id: "6", barcode: "7702001006", name: "Café Sello Rojo 250g", category: "Bebidas", price: 8200, stock: 18 },
];

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedProducts = localStorage.getItem("bpds_products");
    const savedSales = localStorage.getItem("bpds_sales");
    const savedDebts = localStorage.getItem("bpds_debts");

    setProducts(savedProducts ? JSON.parse(savedProducts) : INITIAL_PRODUCTS);
    setSales(savedSales ? JSON.parse(savedSales) : []);
    setDebts(savedDebts ? JSON.parse(savedDebts) : []);
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("bpds_products", JSON.stringify(products));
    }
  }, [products, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("bpds_sales", JSON.stringify(sales));
    }
  }, [sales, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("bpds_debts", JSON.stringify(debts));
    }
  }, [debts, isLoaded]);

  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.product.id === productId) {
          return { ...item, quantity: Math.min(quantity, item.product.stock) };
        }
        return item;
      })
    );
  };

  const clearCart = () => setCart([]);

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const completeSale = (
    paymentMethod: Sale["paymentMethod"],
    options?: {
      cashReceived?: number;
      customerName?: string;
      customerPhone?: string;
    }
  ): Sale | null => {
    if (cart.length === 0) return null;

    const saleId = `V-${Date.now().toString().slice(-6)}`;
    const dateStr = new Date().toLocaleString("es-CO");

    const received =
      paymentMethod === "Efectivo" ? options?.cashReceived ?? totalAmount : 0;

    const newSale: Sale = {
      id: saleId,
      date: dateStr,
      items: [...cart],
      total: totalAmount,
      paymentMethod,
      cashReceived: paymentMethod === "Efectivo" ? received : undefined,
      change:
        paymentMethod === "Efectivo"
          ? Math.max(0, received - totalAmount)
          : 0,
      customerName: options?.customerName?.trim() || undefined,
    };

    // Descontar inventario
    setProducts((prev) =>
      prev.map((prod) => {
        const soldItem = cart.find((c) => c.product.id === prod.id);
        return soldItem
          ? { ...prod, stock: Math.max(0, prod.stock - soldItem.quantity) }
          : prod;
      })
    );

    // Si es fiado/crédito, crear registro en cartera de deudas
    if (paymentMethod === "Fiado / Crédito" && options?.customerName?.trim()) {
      const newDebt: Debt = {
        id: `D-${Date.now().toString().slice(-6)}`,
        saleId,
        customerName: options.customerName.trim(),
        customerPhone: options.customerPhone?.trim() || undefined,
        date: dateStr,
        totalDebt: totalAmount,
        remainingBalance: totalAmount,
        status: "Pendiente",
        payments: [],
      };
      setDebts((prev) => [newDebt, ...prev]);
    }

    setSales((prev) => [newSale, ...prev]);
    clearCart();
    return newSale;
  };

  const registerDebtPayment = (debtId: string, amount: number) => {
    if (amount <= 0) return;
    setDebts((prev) =>
      prev.map((debt) => {
        if (debt.id !== debtId || debt.status === "Pagado") return debt;
        const applied = Math.min(amount, debt.remainingBalance);
        const nextBalance = Math.max(0, debt.remainingBalance - applied);
        return {
          ...debt,
          remainingBalance: nextBalance,
          status: nextBalance === 0 ? "Pagado" : "Pendiente",
          payments: [
            {
              id: `AB-${Date.now().toString().slice(-5)}`,
              date: new Date().toLocaleString("es-CO"),
              amount: applied,
            },
            ...debt.payments,
          ],
        };
      })
    );
  };

  const addProduct = (newProd: Omit<Product, "id">) => {
    const product: Product = {
      ...newProd,
      id: Date.now().toString(),
    };
    setProducts((prev) => [product, ...prev]);
  };

  const updateProductStock = (productId: string, newStock: number) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, newStock) } : p
      )
    );
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  return (
    <CartContext.Provider
      value={{
        products,
        cart,
        sales,
        debts,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        completeSale,
        registerDebtPayment,
        addProduct,
        updateProductStock,
        deleteProduct,
        totalAmount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart debe usarse dentro de CartProvider");
  return context;
}

export const useApp = useCart;
