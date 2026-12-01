import { Product } from '../models';

/** Datos simulados del catálogo (reemplazan al API/ERP en el prototipo). */
export const PRODUCTS: Product[] = [
  { id: 'p1', ref: 'RC-075', name: 'Resma carta 75 g', category: 'Papelería', price: 18500, stock: 1240 },
  { id: 'p2', ref: 'RO-075', name: 'Resma oficio 75 g', category: 'Papelería', price: 21900, stock: 830 },
  { id: 'p3', ref: 'CT-180', name: 'Cartulina blanca 180 g (100 h)', category: 'Papelería', price: 42000, stock: 0 },
  { id: 'p4', ref: 'PB-060', name: 'Papel bond pliego 60 g', category: 'Papelería', price: 950, stock: 5600 },
  { id: 'p5', ref: 'CC-430', name: 'Caja corrugada 40×30×30', category: 'Empaques', price: 3200, stock: 312 },
  { id: 'p6', ref: 'CC-604', name: 'Caja corrugada 60×40×40', category: 'Empaques', price: 5400, stock: 25 },
  { id: 'p7', ref: 'CE-048', name: 'Cinta de embalaje 48 mm', category: 'Empaques', price: 4300, stock: 980 },
  { id: 'p8', ref: 'SB-030', name: 'Sobre manila carta (×100)', category: 'Oficina', price: 26800, stock: 140 },
  { id: 'p9', ref: 'CL-001', name: 'Clips metálicos (caja ×100)', category: 'Oficina', price: 2100, stock: 760 },
  { id: 'p10', ref: 'AZ-010', name: 'Archivador AZ oficio', category: 'Oficina', price: 9800, stock: 210 },
];

/** Cupo de crédito disponible del cliente (COP). */
export const CREDIT_LIMIT = 3_000_000;

/** Latencia simulada de red (ms). */
export const LATENCY = 900;
