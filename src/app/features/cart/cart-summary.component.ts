import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CartLine } from '../../core/models';
import { CopPipe } from '../../shared/cop.pipe';

/** Resumen del pedido (presentación pura). Agrupa los tres números clave (Ley de Miller). */
@Component({
  selector: 'app-cart-summary',
  imports: [CopPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="summary" aria-labelledby="summary-title">
      <h2 id="summary-title">Resumen del pedido</h2>
      @if (lines().length === 0) {
        <p class="muted">Su carrito está vacío.</p>
      } @else {
        <ul class="summary__lines">
          @for (l of lines(); track l.productId) {
            <li>
              <span>{{ l.quantity }} × {{ l.name }}</span>
              <span class="num">{{ l.unitPrice * l.quantity | cop }}</span>
              <button type="button" class="link" (click)="remove.emit(l.productId)" [attr.aria-label]="'Quitar ' + l.name">Quitar</button>
            </li>
          }
        </ul>
      }
      <dl class="summary__totals">
        <dt>Subtotal</dt><dd>{{ totals().subtotal | cop }}</dd>
        <dt>IVA (19 %)</dt><dd>{{ totals().iva | cop }}</dd>
        <dt class="strong">Total</dt><dd class="strong" data-testid="total">{{ totals().total | cop }}</dd>
        <dt>Cupo disponible</dt>
        <dd [class.danger]="availableCredit() < 0" data-testid="credit">{{ availableCredit() | cop }}</dd>
      </dl>
      <button type="button" class="btn btn--cta" data-testid="checkout" [disabled]="!canCheckout() || submitting()"
              (click)="checkout.emit()">
        {{ submitting() ? 'Enviando pedido…' : 'Confirmar pedido' }}
      </button>
      @if (availableCredit() < 0) {
        <p class="danger small" role="alert">El total supera su cupo de crédito.</p>
      }
    </section>
  `,
})
export class CartSummaryComponent {
  readonly lines = input.required<CartLine[]>();
  readonly totals = input.required<{ subtotal: number; iva: number; total: number; items: number }>();
  readonly availableCredit = input.required<number>();
  readonly canCheckout = input.required<boolean>();
  readonly submitting = input(false);
  readonly remove = output<string>();
  readonly checkout = output<void>();
}
