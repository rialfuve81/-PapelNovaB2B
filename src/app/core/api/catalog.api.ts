import { Injectable } from '@angular/core';
import { Observable, delay, mergeMap, of, throwError, timer } from 'rxjs';

import { CartLine, Order, Product, calcTotals } from '../models';
import { CREDIT_LIMIT, LATENCY, PRODUCTS } from './mock-db';

/** Error simulado con la misma latencia que una respuesta exitosa (delay() no retrasa errores). */
const failAfterLatency = (msg: string) => timer(LATENCY).pipe(mergeMap(() => throwError(() => new Error(msg))));

/**
 * Servicio de acceso a datos (capa Model / infraestructura).
 * En producción usaría HttpClient contra el BFF; aquí simula latencia y reglas del servidor.
 * Solo los Effects lo invocan: las vistas nunca hablan con el API.
 */
@Injectable({ providedIn: 'root' })
export class CatalogApi {
  private stock = new Map(PRODUCTS.map(p => [p.id, p.stock]));

  getProducts(): Observable<Product[]> {
    return of(PRODUCTS.map(p => ({ ...p, stock: this.stock.get(p.id)! }))).pipe(delay(LATENCY));
  }

  /** Reserva inventario. El servidor rechaza si no hay stock suficiente. */
  reserve(productId: string, quantity: number): Observable<{ productId: string; quantity: number }> {
    const available = this.stock.get(productId) ?? 0;
    if (quantity > available) {
      return failAfterLatency(`Stock insuficiente: solo hay ${available} unidades disponibles.`);
    }
    return of({ productId, quantity }).pipe(delay(LATENCY));
  }

  getCreditLimit(): Observable<number> {
    return of(CREDIT_LIMIT).pipe(delay(LATENCY));
  }
}

@Injectable({ providedIn: 'root' })
export class OrdersApi {
  private seq = 1040;

  submit(lines: CartLine[], availableCredit: number): Observable<Order> {
    const totals = calcTotals(lines);
    if (totals.total > availableCredit) {
      return failAfterLatency('El total supera el cupo de crédito disponible.');
    }
    const order: Order = {
      id: `PED-${++this.seq}`,
      createdAt: new Date().toISOString(),
      lines,
      subtotal: totals.subtotal,
      iva: totals.iva,
      total: totals.total,
      status: 'Recibido',
    };
    return of(order).pipe(delay(LATENCY));
  }
}
