import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Category } from '../../core/models';

/** Componente de presentación: solo recibe datos y emite intenciones. No conoce el Store. */
@Component({
  selector: 'app-catalog-filters',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fieldset class="filters">
      <legend class="visually-hidden">Filtrar catálogo</legend>
      <label class="filters__search">
        <span class="visually-hidden">Buscar</span>
        <input type="search" placeholder="Buscar por nombre o referencia…" [value]="query()"
               (input)="queryChange.emit($any($event.target).value)" />
      </label>
      <div class="filters__chips" role="group" aria-label="Categoría">
        @for (c of categories; track c) {
          <button type="button" class="chip" [class.chip--active]="c === category()"
                  [attr.aria-pressed]="c === category()" (click)="categoryChange.emit(c)">{{ c }}</button>
        }
      </div>
    </fieldset>
  `,
})
export class CatalogFiltersComponent {
  readonly query = input.required<string>();
  readonly category = input.required<Category | 'Todas'>();
  readonly queryChange = output<string>();
  readonly categoryChange = output<Category | 'Todas'>();
  protected readonly categories: (Category | 'Todas')[] = ['Todas', 'Papelería', 'Empaques', 'Oficina'];
}
