import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Category, Product } from '../../core/models';
import { CartActions } from '../../state/cart/cart.actions';
import { cartFeature } from '../../state/cart/cart.feature';
import { CatalogPageActions } from '../../state/catalog/catalog.actions';
import { catalogFeature } from '../../state/catalog/catalog.feature';
import { OrderActions } from '../../state/orders/orders.actions';
import { ordersFeature } from '../../state/orders/orders.feature';
import { CartSummaryComponent } from '../cart/cart-summary.component';
import { CatalogFiltersComponent } from './catalog-filters.component';
import { ProductTableComponent } from './product-table.component';

/**
 * Componente contenedor (Container). Es el único de esta pantalla que conoce el Store:
 * lee estado con selectores (signals de solo lectura) y traduce eventos de UI en acciones.
 */
@Component({
  selector: 'app-catalog-page',
  imports: [CatalogFiltersComponent, ProductTableComponent, CartSummaryComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="layout">
      <section class="layout__main" aria-labelledby="cat-title">
        <h1 id="cat-title">Catálogo</h1>
        <app-catalog-filters [query]="query()" [category]="category()"
          (queryChange)="onQuery($event)" (categoryChange)="onCategory($event)" />
        @switch (status()) {
          @case ('loading') { <p class="muted" role="status">Cargando catálogo…</p> }
          @case ('error') { <p class="danger" role="alert">No fue posible cargar el catálogo.</p> }
          @default {
            <p class="muted small">{{ products().length }} resultados</p>
            <app-product-table [products]="products()" [pendingIds]="pending()" (add)="onAdd($event)" />
          }
        }
      </section>
      <aside class="layout__aside">
        <app-cart-summary [lines]="lines()" [totals]="totals()" [availableCredit]="credit()"
          [canCheckout]="canCheckout()" [submitting]="submitting()"
          (remove)="onRemove($event)" (checkout)="onCheckout()" />
      </aside>
    </div>
  `,
})
export class CatalogPage implements OnInit {
  private readonly store = inject(Store);

  protected readonly products = this.store.selectSignal(catalogFeature.selectVisibleProducts);
  protected readonly status = this.store.selectSignal(catalogFeature.selectStatus);
  protected readonly query = this.store.selectSignal(catalogFeature.selectQuery);
  protected readonly category = this.store.selectSignal(catalogFeature.selectCategory);
  protected readonly lines = this.store.selectSignal(cartFeature.selectLines);
  protected readonly pending = this.store.selectSignal(cartFeature.selectPending);
  protected readonly totals = this.store.selectSignal(cartFeature.selectTotals);
  protected readonly credit = this.store.selectSignal(cartFeature.selectAvailableCredit);
  protected readonly canCheckout = this.store.selectSignal(cartFeature.selectCanCheckout);
  protected readonly submitting = this.store.selectSignal(ordersFeature.selectSubmitting);

  ngOnInit() { this.store.dispatch(CatalogPageActions.opened()); }

  protected onQuery(query: string) { this.store.dispatch(CatalogPageActions.queryChanged({ query })); }
  protected onCategory(category: Category | 'Todas') { this.store.dispatch(CatalogPageActions.categoryChanged({ category })); }
  protected onAdd({ product, quantity }: { product: Product; quantity: number }) {
    this.store.dispatch(CartActions.addRequested({
      line: { productId: product.id, ref: product.ref, name: product.name, unitPrice: product.price, quantity },
    }));
  }
  protected onRemove(productId: string) { this.store.dispatch(CartActions.lineRemoved({ productId })); }
  protected onCheckout() { this.store.dispatch(OrderActions.submitRequested()); }
}
