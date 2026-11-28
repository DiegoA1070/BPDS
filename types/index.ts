export interface Product {
  id: string;
  barcode: string;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Sale {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  paymentMethod: "Efectivo" | "Nequi / QR" | "Transferencia" | "Fiado / Crédito";
  cashReceived?: number;
  change?: number;
  customerName?: string;
}

export interface DebtPayment {
  id: string;
  date: string;
  amount: number;
}

export interface Debt {
  id: string;
  saleId: string;
  customerName: string;
  customerPhone?: string;
  date: string;
  totalDebt: number;
  remainingBalance: number;
  status: "Pendiente" | "Pagado";
  payments: DebtPayment[];
}

export interface UserSession {
  username: string;
  role: "admin" | "cajero";
}