export type Role = 'admin' | 'empleado';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  tenantId: string; // ID de la tienda en el entorno SaaS
}

export interface Product {
  id: string;
  barcode: string;
  name: string;
  price: number;
  stock: number;
  category: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Debt {
  id: string;
  customerName: string;
  phone: string;
  amount: number;
  date: string;
  status: 'pendiente' | 'pagado';
}