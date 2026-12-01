import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { ordersFeature } from '../../state/orders/orders.feature';
import { CopPipe } from '../../shared/cop.pipe';

@Component({
  selector: 'app-orders-page',
  imports: [CopPipe, DatePipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Mis pedidos</h1>
    @for (o of orders(); track o.id) {
      <article class="order">
        <header class="order__head">
          <h2>{{ o.id }}</h2>
          <span class="badge">{{ o.status }}</span>
          <span class="muted small">{{ o.createdAt | date: 'dd/MM/yyyy HH:mm' }}</span>
        </header>
        <ul>
          @for (l of o.lines; track l.productId) { <li>{{ l.quantity }} × {{ l.name }} ({{ l.ref }})</li> }
        </ul>
        <p class="strong">Total: {{ o.total | cop }}</p>
      </article>
    } @empty {
      <p class="muted">Aún no tiene pedidos. <a routerLink="/catalogo">Ir al catálogo</a></p>
    }
  `,
})
export class OrdersPage {
  protected readonly orders = inject(Store).selectSignal(ordersFeature.selectOrders);
}
