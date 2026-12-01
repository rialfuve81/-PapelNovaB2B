import { createFeature, createReducer, on } from '@ngrx/store';
import { Order } from '../../core/models';
import { OrderActions } from './orders.actions';

export interface OrdersState {
  orders: Order[];
  submitting: boolean;
}

export const initialOrdersState: OrdersState = { orders: [], submitting: false };

export const ordersFeature = createFeature({
  name: 'orders',
  reducer: createReducer(
    initialOrdersState,
    on(OrderActions.submitRequested, s => ({ ...s, submitting: true })),
    on(OrderActions.submitSucceeded, (s, { order }) => ({ orders: [order, ...s.orders], submitting: false })),
    on(OrderActions.submitFailed, s => ({ ...s, submitting: false })),
  ),
});
