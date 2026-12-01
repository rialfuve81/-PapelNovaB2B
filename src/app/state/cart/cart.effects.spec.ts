import { describe, expect, it } from 'vitest';
import { Action } from '@ngrx/store';
import { firstValueFrom, of, throwError } from 'rxjs';
import { CatalogApi } from '../../core/api/catalog.api';
import { CartActions, CartApiActions } from './cart.actions';
import { reserveStock } from './cart.effects';

const line = { productId: 'p6', ref: 'CC-604', name: 'Caja', unitPrice: 5400, quantity: 40 };

/** Los efectos funcionales se prueban inyectando dobles de prueba: sin red, sin DOM. */
describe('Efecto reserveStock', () => {
  it('despacha addConfirmed cuando el API acepta la reserva', async () => {
    const api = { reserve: () => of({ productId: 'p6', quantity: 40 }) } as unknown as CatalogApi;
    const result = await firstValueFrom(reserveStock(of(CartActions.addRequested({ line })) as any, api) as any);
    expect(result).toEqual(CartApiActions.addConfirmed({ productId: 'p6', quantity: 40 }));
  });

  it('despacha addRejected con el mensaje del servidor cuando falla', async () => {
    const api = { reserve: () => throwError(() => new Error('Stock insuficiente')) } as unknown as CatalogApi;
    const result = (await firstValueFrom(reserveStock(of(CartActions.addRequested({ line })) as any, api) as any)) as Action;
    expect(result).toEqual(CartApiActions.addRejected({ productId: 'p6', quantity: 40, error: 'Stock insuficiente' }));
  });
});
