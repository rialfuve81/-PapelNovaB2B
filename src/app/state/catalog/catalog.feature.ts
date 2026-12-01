import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { Category, Product } from '../../core/models';
import { CatalogApiActions, CatalogPageActions } from './catalog.actions';

export interface CatalogState {
  products: Product[];
  status: 'idle' | 'loading' | 'loaded' | 'error';
  error: string | null;
  query: string;
  category: Category | 'Todas';
}

export const initialCatalogState: CatalogState = {
  products: [],
  status: 'idle',
  error: null,
  query: '',
  category: 'Todas',
};

/** Store del catálogo: reducer puro (estado anterior + acción → estado nuevo). */
export const catalogFeature = createFeature({
  name: 'catalog',
  reducer: createReducer(
    initialCatalogState,
    on(CatalogPageActions.opened, s => (s.status === 'loaded' ? s : { ...s, status: 'loading' as const, error: null })),
    on(CatalogPageActions.queryChanged, (s, { query }) => ({ ...s, query })),
    on(CatalogPageActions.categoryChanged, (s, { category }) => ({ ...s, category })),
    on(CatalogApiActions.loadSuccess, (s, { products }) => ({ ...s, products, status: 'loaded' as const })),
    on(CatalogApiActions.loadFailure, (s, { error }) => ({ ...s, status: 'error' as const, error })),
  ),
  extraSelectors: ({ selectProducts, selectQuery, selectCategory }) => ({
    /** Selector derivado: la vista nunca filtra por su cuenta. */
    selectVisibleProducts: createSelector(selectProducts, selectQuery, selectCategory, (products, query, category) => {
      const q = query.trim().toLowerCase();
      return products.filter(
        p => (category === 'Todas' || p.category === category) &&
          (!q || p.name.toLowerCase().includes(q) || p.ref.toLowerCase().includes(q)),
      );
    }),
  }),
});
