export interface User {
  username: string;
  name: string;
  role: "admin" | "cajero";
}

export interface Product {
  id: string;
  barcode: string;
  name: string;
  price: number;
  stock: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Debt {
  id: string;
  customerName: string;
  amount: number;
  date: string;
  items: string;
  paid: boolean;
}