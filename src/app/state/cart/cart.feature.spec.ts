import { describe, expect, it } from 'vitest';
import { CartLine } from '../../core/models';
import { CartActions, CartApiActions } from './cart.actions';
import { cartFeature, initialCartState } from './cart.feature';

const resma: CartLine = { productId: 'p1', ref: 'RC-075', name: 'Resma carta 75 g', unitPrice: 18500, quantity: 10 };
const reducer = cartFeature.reducer;

describe('Store del carrito (reducer puro)', () => {
  it('agrega la línea de forma optimista y la marca como pendiente', () => {
    const s = reducer(initialCartState, CartActions.addRequested({ line: resma }));
    expect(s.lines).toEqual([resma]);
    expect(s.pending).toEqual(['p1']);
  });

  it('acumula cantidades cuando el producto ya está en el carrito', () => {
    let s = reducer(initialCartState, CartActions.addRequested({ line: resma }));
    s = reducer(s, CartActions.addRequested({ line: { ...resma, quantity: 5 } }));
    expect(s.lines[0].quantity).toBe(15);
  });

  it('al confirmar, quita la marca de pendiente sin cambiar las líneas', () => {
    let s = reducer(initialCartState, CartActions.addRequested({ line: resma }));
    s = reducer(s, CartApiActions.addConfirmed({ productId: 'p1', quantity: 10 }));
    expect(s.pending).toEqual([]);
    expect(s.lines[0].quantity).toBe(10);
  });

  it('al rechazar, revierte exactamente la cantidad agregada', () => {
    let s = reducer(initialCartState, CartActions.addRequested({ line: resma }));
    s = reducer(s, CartApiActions.addConfirmed({ productId: 'p1', quantity: 10 }));
    s = reducer(s, CartActions.addRequested({ line: { ...resma, quantity: 3 } }));
    s = reducer(s, CartApiActions.addRejected({ productId: 'p1', quantity: 3, error: 'sin stock' }));
    expect(s.lines[0].quantity).toBe(10);
    expect(s.pending).toEqual([]);
  });

  it('no muta el estado anterior (inmutabilidad)', () => {
    const before = structuredClone(initialCartState);
    reducer(initialCartState, CartActions.addRequested({ line: resma }));
    expect(initialCartState).toEqual(before);
  });
});

describe('Selectores derivados del carrito', () => {
  const state = { ...initialCartState, lines: [resma], creditLimit: 3_000_000 };

  it('calcula subtotal, IVA y total', () => {
    expect(cartFeature.selectTotals.projector(state.lines)).toEqual({ subtotal: 185000, iva: 35150, total: 220150, items: 10 });
  });

  it('calcula el cupo disponible', () => {
    const totals = cartFeature.selectTotals.projector(state.lines);
    expect(cartFeature.selectAvailableCredit.projector(3_000_000, totals)).toBe(2_779_850);
  });

  it('bloquea el pedido si hay reservas pendientes o se supera el cupo', () => {
    const totals = cartFeature.selectTotals.projector(state.lines);
    expect(cartFeature.selectCanCheckout.projector(totals, 3_000_000, [])).toBe(true);
    expect(cartFeature.selectCanCheckout.projector(totals, 3_000_000, ['p1'])).toBe(false);
    expect(cartFeature.selectCanCheckout.projector(totals, 100_000, [])).toBe(false);
  });
});
