# PapelNova B2B · Prototipo Front-End con patrón Flux

Prototipo funcional del **portal de pedidos B2B** de un distribuidor de papel, empaques y suministros de oficina (empresa ficticia), desarrollado para la **Entrega 2 – Unidad 3** del módulo *Arquitectura Front-End*.

Continúa la propuesta de la Entrega 1 (Angular, tokens de diseño y leyes UX) e incorpora el **patrón arquitectónico Flux**, implementado con **Angular 21 + NgRx 21**.

## Funcionalidades demostradas

| Funcionalidad | Qué muestra del patrón |
|---|---|
| Catálogo con carga asíncrona | Ciclo completo: `Opened` → Effect → API → `Load Success` → Store → Vista |
| Búsqueda y filtro por categoría | Acciones de UI + **selector derivado** (`selectVisibleProducts`); la vista no filtra |
| Agregar al carrito | **Actualización optimista** y estado `pending` ("Reservando…") |
| Reserva rechazada por falta de stock | **Reversión** determinista (`Add Rejected`) y aviso de error |
| Cupo de crédito | Regla de negocio en selectores (`selectAvailableCredit`, `selectCanCheckout`) |
| Confirmar pedido | Effect con `exhaustMap` (ignora doble clic), navegación y descuento del cupo |
| Avisos de retroalimentación | Store `ui` que traduce acciones de negocio en mensajes accesibles (`role="status"/"alert"`) |

## Arquitectura

```
Vista (Container) ──dispatch(acción)──▶ Store/Dispatcher ──▶ Reducer (puro) ──▶ Estado
      ▲                                       │                                     │
      │                                       ▼                                     │
      └──────── selectSignal(selector) ◀── Effects ◀──▶ API (simulado)  ◀───────────┘
```

```
src/app/
├── core/                 Modelo: tipos de dominio, reglas puras (calcTotals) y API simulado
│   ├── models.ts
│   └── api/              CatalogApi, OrdersApi, mock-db (latencia y reglas del servidor)
├── state/                Flux: acciones, reducers (createFeature), selectores y effects
│   ├── catalog/
│   ├── cart/
│   ├── orders/
│   └── ui/
├── features/             Vistas
│   ├── catalog/          catalog.page (contenedor) + product-table, catalog-filters (presentación)
│   ├── cart/             cart-summary (presentación)
│   └── orders/           orders.page
├── shared/               cop.pipe (formato de moneda)
├── app.ts                Shell: navegación, carrito, avisos
├── app.routes.ts         Rutas con carga diferida
└── app.config.ts         Registro de stores, effects y devtools
```

Reglas del proyecto:

1. Solo los **componentes contenedor** (`*.page.ts`) inyectan el `Store`.
2. Los **componentes de presentación** solo usan `input()` / `output()`.
3. El estado cambia **únicamente** con acciones procesadas por reducers puros.
4. Los efectos secundarios (API, navegación) viven **solo** en Effects.
5. Los datos derivados se calculan en **selectores**, nunca en plantillas.

## Requisitos y ejecución

- Node.js 22.22+ (o 24.15+) y npm 10+

```bash
npm install          # el archivo .npmrc activa legacy-peer-deps
npm start            # http://localhost:4200
npm test -- --watch=false   # 13 pruebas unitarias con Vitest
npm run build
```

Para inspeccionar el flujo de acciones instale la extensión **Redux DevTools** en el navegador: cada acción y cada estado intermedio quedan registrados.

### Escenarios para probar

- Agregar `RC-075` (resmas) con cualquier cantidad → se confirma.
- Agregar 40 unidades de `CC-604` (solo hay 25) → el carrito sube y luego se revierte con mensaje de error.
- Agregar 150 de `RO-075` → el total supera el cupo y el botón **Confirmar pedido** se bloquea.

## Pruebas

| Archivo | Qué prueba |
|---|---|
| `state/cart/cart.feature.spec.ts` | Reducer del carrito (optimista, confirmación, reversión, inmutabilidad) y selectores |
| `state/catalog/catalog.feature.spec.ts` | Estados de carga y selector de filtrado |
| `state/cart/cart.effects.spec.ts` | Effect de reserva con dobles de prueba del API (sin red ni DOM) |

## Enlaces

- Video de demostración: _[agregar enlace]_
- Documento de la entrega: _[agregar enlace]_
