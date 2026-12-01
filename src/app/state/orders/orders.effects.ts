import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, exhaustMap, map, of, tap, withLatestFrom } from 'rxjs';
import { OrdersApi } from '../../core/api/catalog.api';
import { cartFeature } from '../cart/cart.feature';
import { OrderActions } from './orders.actions';

/** exhaustMap ignora clics repetidos mientras el pedido se está enviando. */
export const submitOrder = createEffect(
  (actions$ = inject(Actions), api = inject(OrdersApi), store = inject(Store)) =>
    actions$.pipe(
      ofType(OrderActions.submitRequested),
      withLatestFrom(store.select(cartFeature.selectLines), store.select(cartFeature.selectCreditLimit)),
      exhaustMap(([, lines, credit]) =>
        api.submit(lines, credit).pipe(
          map(order => OrderActions.submitSucceeded({ order })),
          catchError((e: Error) => of(OrderActions.submitFailed({ error: e.message }))),
        ),
      ),
    ),
  { functional: true },
);

export const goToOrdersAfterSubmit = createEffect(
  (actions$ = inject(Actions), router = inject(Router)) =>
    actions$.pipe(
      ofType(OrderActions.submitSucceeded),
      tap(() => router.navigate(['/pedidos'])),
    ),
  { functional: true, dispatch: false },
);
