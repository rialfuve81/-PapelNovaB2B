import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { Product } from '../../core/models';
import { CopPipe } from '../../shared/cop.pipe';

/**
 * Componente de presentación (Vista en Flux). Su único estado es local y efímero:
 * la cantidad escrita en cada fila. Todo lo demás llega por input().
 */
@Component({
  selector: 'app-product-table',
  imports: [CopPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <table class="ptable">
      <caption class="visually-hidden">Productos del catálogo</caption>
      <thead>
        <tr><th scope="col">Producto</th><th scope="col">Ref.</th><th scope="col">Stock</th>
            <th scope="col" class="num">Precio</th><th scope="col">Cant.</th><th scope="col"><span class="visually-hidden">Acción</span></th></tr>
      </thead>
      <tbody>
        @for (p of products(); track p.id) {
          <tr [class.ptable__row--out]="p.stock === 0">
            <td>{{ p.name }}</td>
            <td class="mono">{{ p.ref }}</td>
            <td>
              @if (p.stock > 0) { <span class="stock stock--ok">✔ {{ p.stock }}</span> }
              @else { <span class="stock stock--out">✖ Agotado</span> }
            </td>
            <td class="num">{{ p.price | cop }}</td>
            <td>
              <label class="visually-hidden" [for]="'q-' + p.id">Cantidad de {{ p.name }}</label>
              <input class="qty" type="number" min="1" [id]="'q-' + p.id" [value]="qty(p.id)"
                     [disabled]="p.stock === 0" (input)="setQty(p.id, $any($event.target).valueAsNumber)" />
            </td>
            <td>
              <button type="button" class="btn btn--primary" [disabled]="p.stock === 0 || pendingIds().includes(p.id)"
                      [attr.data-testid]="'add-' + p.ref" (click)="add.emit({ product: p, quantity: qty(p.id) })">
                {{ pendingIds().includes(p.id) ? 'Reservando…' : 'Agregar' }}
              </button>
            </td>
          </tr>
        } @empty {
          <tr><td colspan="6" class="empty">No hay productos que coincidan con la búsqueda.</td></tr>
        }
      </tbody>
    </table>
  `,
})
export class ProductTableComponent {
  readonly products = input.required<Product[]>();
  readonly pendingIds = input<string[]>([]);
  readonly add = output<{ product: Product; quantity: number }>();

  private readonly quantities = signal<Record<string, number>>({});
  protected qty(id: string) { return this.quantities()[id] ?? 1; }
  protected setQty(id: string, n: number) {
    this.quantities.update(q => ({ ...q, [id]: Number.isFinite(n) && n > 0 ? Math.floor(n) : 1 }));
  }
}
