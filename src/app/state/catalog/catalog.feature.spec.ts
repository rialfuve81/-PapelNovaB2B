import { describe, expect, it } from 'vitest';
import { PRODUCTS } from '../../core/api/mock-db';
import { CatalogApiActions, CatalogPageActions } from './catalog.actions';
import { catalogFeature, initialCatalogState } from './catalog.feature';

describe('Store del catálogo', () => {
  it('pasa a "loading" al abrir la página y a "loaded" al recibir productos', () => {
    let s = catalogFeature.reducer(initialCatalogState, CatalogPageActions.opened());
    expect(s.status).toBe('loading');
    s = catalogFeature.reducer(s, CatalogApiActions.loadSuccess({ products: PRODUCTS }));
    expect(s.status).toBe('loaded');
    expect(s.products.length).toBe(PRODUCTS.length);
  });

  it('no vuelve a cargar si el catálogo ya está en memoria', () => {
    const loaded = { ...initialCatalogState, status: 'loaded' as const };
    expect(catalogFeature.reducer(loaded, CatalogPageActions.opened())).toBe(loaded);
  });

  it('filtra por texto (nombre o referencia) y por categoría', () => {
    const visible = catalogFeature.selectVisibleProducts.projector;
    expect(visible(PRODUCTS, 'resma', 'Todas').map(p => p.ref)).toEqual(['RC-075', 'RO-075']);
    expect(visible(PRODUCTS, 'cc-', 'Todas').length).toBe(2);
    expect(visible(PRODUCTS, '', 'Oficina').every(p => p.category === 'Oficina')).toBe(true);
  });
});
