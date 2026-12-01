import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { CartLine } from '../../core/models';

export const CartActions = createActionGroup({
  source: 'Cart',
  events: {
    'Add Requested': props<{ line: CartLine }>(),
    'Line Removed': props<{ productId: string }>(),
    'Cleared': emptyProps(),
  },
});

export const CartApiActions = createActionGroup({
  source: 'Cart API',
  events: {
    'Add Confirmed': props<{ productId: string; quantity: number }>(),
    'Add Rejected': props<{ productId: string; quantity: number; error: string }>(),
    'Credit Loaded': props<{ creditLimit: number }>(),
  },
});
