import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { cartFeature } from './state/cart/cart.feature';
import { noticeDismissed, uiFeature } from './state/ui/ui.feature';

/** Shell de la aplicación: navegación global (Ley de Jakob y Hick) y avisos de retroalimentación. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip" href="#contenido">Saltar al contenido</a>
    <header class="topbar">
      <a routerLink="/catalogo" class="brand" aria-label="Inicio">PapelNova<span>B2B</span></a>
      <nav aria-label="Principal" class="nav">
        <a routerLink="/catalogo" routerLinkActive="nav__link--active" class="nav__link">Catálogo</a>
        <a routerLink="/pedidos" routerLinkActive="nav__link--active" class="nav__link">Mis pedidos</a>
      </nav>
      <a routerLink="/catalogo" class="cart-pill" data-testid="cart-badge" [attr.aria-label]="'Carrito: ' + totals().items + ' unidades'">
        🛒 Carrito <strong>{{ totals().items }}</strong>
      </a>
    </header>
    @if (notice(); as n) {
      <div class="notice notice--{{ n.kind }}" [attr.role]="n.kind === 'error' ? 'alert' : 'status'" data-testid="notice">
        <span>{{ n.text }}</span>
        <button type="button" class="link" (click)="dismiss()" aria-label="Cerrar aviso">✕</button>
      </div>
    }
    <main id="contenido" class="content"><router-outlet /></main>
  `,
})
export class App {
  private readonly store = inject(Store);
  protected readonly totals = this.store.selectSignal(cartFeature.selectTotals);
  protected readonly notice = this.store.selectSignal(uiFeature.selectNotice);
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    // Los avisos de éxito se ocultan solos; los errores permanecen hasta que el usuario los cierre.
    effect(() => {
      const n = this.notice();
      clearTimeout(this.timer);
      if (n && n.kind === 'success') this.timer = setTimeout(() => this.dismiss(), 3500);
    });
  }

  protected dismiss() { this.store.dispatch(noticeDismissed()); }
}
