import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Category, Product } from '../../core/models';

/** Acciones originadas por el usuario en la vista del catálogo. */
export const CatalogPageActions = createActionGroup({
  source: 'Catalog Page',
  events: {
    Opened: emptyProps(),
    'Query Changed': props<{ query: string }>(),
    'Category Changed': props<{ category: Category | 'Todas' }>(),
  },
});

/** Acciones originadas por respuestas del API (las despachan los Effects). */
export const CatalogApiActions = createActionGroup({
  source: 'Catalog API',
  events: {
    'Load Success': props<{ products: Product[] }>(),
    'Load Failure': props<{ error: string }>(),
  },
});
