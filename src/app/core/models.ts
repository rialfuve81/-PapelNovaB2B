/** Modelo de dominio (capa Model): tipos puros, sin dependencias de Angular. */

export interface Product {
  id: string;
  ref: string;
  name: string;
  category: Category;
  price: number; // precio negociado para el cliente, en COP, sin IVA
  stock: number;
}

export type Category = 'Papelería' | 'Empaques' | 'Oficina';

export interface CartLine {
  productId: string;
  ref: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  createdAt: string; // ISO
  lines: CartLine[];
  subtotal: number;
  iva: number;
  total: number;
  status: 'Recibido' | 'En alistamiento' | 'Despachado';
}

export const IVA_RATE = 0.19;

/** Reglas de negocio puras: se prueban sin framework. */
export function calcTotals(lines: CartLine[]) {
  const subtotal = lines.reduce((acc, l) => acc + l.unitPrice * l.quantity, 0);
  const iva = Math.round(subtotal * IVA_RATE);
  return { subtotal, iva, total: subtotal + iva, items: lines.reduce((a, l) => a + l.quantity, 0) };
}
