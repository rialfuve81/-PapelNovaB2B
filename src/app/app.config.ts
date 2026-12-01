import { ApplicationConfig, provideBrowserGlobalErrorListeners, isDevMode } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';

import { routes } from './app.routes';
import { catalogFeature } from './state/catalog/catalog.feature';
import { cartFeature } from './state/cart/cart.feature';
import { ordersFeature } from './state/orders/orders.feature';
import { uiFeature } from './state/ui/ui.feature';
import * as catalogEffects from './state/catalog/catalog.effects';
import * as cartEffects from './state/cart/cart.effects';
import * as ordersEffects from './state/orders/orders.effects';

/** Registro del ciclo Flux: Stores (reducers), Effects y herramientas de depuración. */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideStore({
      [catalogFeature.name]: catalogFeature.reducer,
      [cartFeature.name]: cartFeature.reducer,
      [ordersFeature.name]: ordersFeature.reducer,
      [uiFeature.name]: uiFeature.reducer,
    }, { runtimeChecks: { strictStateImmutability: true, strictActionImmutability: true } }),
    provideEffects(catalogEffects, cartEffects, ordersEffects),
    provideStoreDevtools({ maxAge: 50, logOnly: !isDevMode() }),
  ],
};
