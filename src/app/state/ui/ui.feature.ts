import { createAction, createFeature, createReducer, on } from '@ngrx/store';
import { CartActions, CartApiActions } from '../cart/cart.actions';
import { CatalogApiActions } from '../catalog/catalog.actions';
import { OrderActions } from '../orders/orders.actions';

export interface Notice {
  kind: 'success' | 'error' | 'info';
  text: string;
}

export interface UiState {
  notice: Notice | null;
}

export const noticeDismissed = createAction('[UI] Notice Dismissed');

/**
 * Store de retroalimentación: traduce acciones de negocio en mensajes para el usuario
 * (cambio de estado → feedback visual → confirmación → confianza).
 */
export const uiFeature = createFeature({
  name: 'ui',
  reducer: createReducer<UiState>(
    { notice: null },
    on(CartActions.addRequested, (_, { line }) => ({ notice: { kind: 'info', text: `Agregando ${line.quantity} × ${line.name}…` } })),
    on(CartApiActions.addConfirmed, () => ({ notice: { kind: 'success', text: 'Producto reservado y agregado al carrito.' } })),
    on(CartApiActions.addRejected, (_, { error }) => ({ notice: { kind: 'error', text: `No se pudo agregar. ${error}` } })),
    on(OrderActions.submitSucceeded, (_, { order }) => ({ notice: { kind: 'success', text: `Pedido ${order.id} confirmado.` } })),
    on(OrderActions.submitFailed, (_, { error }) => ({ notice: { kind: 'error', text: error } })),
    on(CatalogApiActions.loadFailure, (_, { error }) => ({ notice: { kind: 'error', text: error } })),
    on(noticeDismissed, () => ({ notice: null })),
  ),
});
