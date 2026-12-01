import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Order } from '../../core/models';

export const OrderActions = createActionGroup({
  source: 'Orders',
  events: {
    'Submit Requested': emptyProps(),
    'Submit Succeeded': props<{ order: Order }>(),
    'Submit Failed': props<{ error: string }>(),
  },
});
