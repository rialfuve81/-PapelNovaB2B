import { Routes } from '@angular/router';

/** Pocas rutas de primer nivel, cada una cargada de forma diferida (lazy loading). */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'catalogo' },
  { path: 'catalogo', title: 'Catálogo · PapelNova B2B', loadComponent: () => import('./features/catalog/catalog.page').then(m => m.CatalogPage) },
  { path: 'pedidos', title: 'Mis pedidos · PapelNova B2B', loadComponent: () => import('./features/orders/orders.page').then(m => m.OrdersPage) },
  { path: '**', redirectTo: 'catalogo' },
];
