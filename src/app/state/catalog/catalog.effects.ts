import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, filter, map, of, switchMap, withLatestFrom } from 'rxjs';
import { CatalogApi } from '../../core/api/catalog.api';
import { CatalogApiActions, CatalogPageActions } from './catalog.actions';
import { catalogFeature } from './catalog.feature';

/** Efecto: único punto donde el catálogo habla con el API. */
export const loadCatalog = createEffect(
  (actions$ = inject(Actions), api = inject(CatalogApi), store = inject(Store)) =>
    actions$.pipe(
      ofType(CatalogPageActions.opened),
      withLatestFrom(store.select(catalogFeature.selectStatus)),
      filter(([, status]) => status === 'loading'),
      switchMap(() =>
        api.getProducts().pipe(
          map(products => CatalogApiActions.loadSuccess({ products })),
          catchError((e: Error) => of(CatalogApiActions.loadFailure({ error: e.message }))),
        ),
      ),
    ),
  { functional: true },
);
