import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { CartLine, calcTotals } from '../../core/models';
import { OrderActions } from '../orders/orders.actions';
import { CartActions, CartApiActions } from './cart.actions';

export interface CartState {
  lines: CartLine[];
  /** Ids con una reserva en curso (actualización optimista pendiente de confirmar). */
  pending: string[];
  creditLimit: number;
}

export const initialCartState: CartState = { lines: [], pending: [], creditLimit: 0 };

function addQuantity(lines: CartLine[], line: CartLine): CartLine[] {
  const existing = lines.find(l => l.productId === line.productId);
  return existing
    ? lines.map(l => (l.productId === line.productId ? { ...l, quantity: l.quantity + line.quantity } : l))
    : [...lines, line];
}

function subtractQuantity(lines: CartLine[], productId: string, quantity: number): CartLine[] {
  return lines
    .map(l => (l.productId === productId ? { ...l, quantity: l.quantity - quantity } : l))
    .filter(l => l.quantity > 0);
}

/** Store del carrito (estado global compartido por encabezado, catálogo y resumen). */
export const cartFeature = createFeature({
  name: 'cart',
  reducer: createReducer(
    initialCartState,
    // Actualización optimista: el carrito cambia antes de que responda el servidor.
    on(CartActions.addRequested, (s, { line }) => ({
      ...s,
      lines: addQuantity(s.lines, line),
      pending: [...s.pending, line.productId],
    })),
    on(CartApiActions.addConfirmed, (s, { productId }) => ({
      ...s,
      pending: s.pending.filter(id => id !== productId),
    })),
    // Reversión: si el servidor rechaza, se deshace exactamente lo agregado.
    on(CartApiActions.addRejected, (s, { productId, quantity }) => ({
      ...s,
      lines: subtractQuantity(s.lines, productId, quantity),
      pending: s.pending.filter(id => id !== productId),
    })),
    on(CartActions.lineRemoved, (s, { productId }) => ({ ...s, lines: s.lines.filter(l => l.productId !== productId) })),
    on(CartActions.cleared, s => ({ ...s, lines: [], pending: [] })),
    on(CartApiActions.creditLoaded, (s, { creditLimit }) => ({ ...s, creditLimit })),
    on(OrderActions.submitSucceeded, (s, { order }) => ({ ...s, lines: [], pending: [], creditLimit: s.creditLimit - order.total })),
  ),
  extraSelectors: ({ selectLines, selectCreditLimit, selectPending }) => {
    const selectTotals = createSelector(selectLines, calcTotals);
    return {
      selectTotals,
      selectAvailableCredit: createSelector(selectCreditLimit, selectTotals, (limit, t) => limit - t.total),
      selectCanCheckout: createSelector(selectTotals, selectCreditLimit, selectPending,
        (t, limit, pending) => t.items > 0 && t.total <= limit && pending.length === 0),
    };
  },
});
