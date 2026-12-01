import { inject } from '@angular/core';
import { Actions, createEffect, ofType, ROOT_EFFECTS_INIT } from '@ngrx/effects';
import { catchError, map, mergeMap, of, switchMap } from 'rxjs';
import { CatalogApi } from '../../core/api/catalog.api';
import { CartActions, CartApiActions } from './cart.actions';

/** Confirma con el servidor cada adición optimista; si falla, despacha la reversión. */
export const reserveStock = createEffect(
  (actions$ = inject(Actions), api = inject(CatalogApi)) =>
    actions$.pipe(
      ofType(CartActions.addRequested),
      mergeMap(({ line }) =>
        api.reserve(line.productId, line.quantity).pipe(
          map(r => CartApiActions.addConfirmed(r)),
          catchError((e: Error) =>
            of(CartApiActions.addRejected({ productId: line.productId, quantity: line.quantity, error: e.message })),
          ),
        ),
      ),
    ),
  { functional: true },
);

/** Carga el cupo de crédito del cliente al iniciar la aplicación. */
export const loadCredit = createEffect(
  (actions$ = inject(Actions), api = inject(CatalogApi)) =>
    actions$.pipe(
      ofType(ROOT_EFFECTS_INIT),
      switchMap(() => api.getCreditLimit().pipe(map(creditLimit => CartApiActions.creditLoaded({ creditLimit })))),
    ),
  { functional: true },
);
