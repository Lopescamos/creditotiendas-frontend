# Pendientes — Frontend Web

Backlog real del frontend (no incluye nada de la app mobile, que es otro
repo). Cuando tomes uno de estos, trátalo como un bounded context chico:
pasa por los 5 agentes en orden y deja tu resumen en
`state/estado-frontend-<item>.md`.

## Backlog

> Todos los pendientes de la primera iteración (#1–#5) están resueltos
> y mergeados a `develop`. Este archivo se deja con los ítems en la
> sección `## Completado` para no perder trazabilidad. Si surgen
> nuevos pendientes, van arriba de esta nota.

6. **Gestión completa de usuario existente (`iam`)** — resuelto en
   parte, queda un ítem real pendiente de backend.
   - ✅ **Editar nombre/apellido** — `PUT /api/v1/users/{id}`.
     `UsersApiEndpoint.updateName()` +
     `IamStore.updateName()` + edición inline en `users-list`.
   - ✅ **Asignar/quitar tienda a un admin ya creado** —
     `POST/DELETE /api/v1/users/{id}/stores`. `IamStore.unassignStore()`
     agregado (ya existía `assignStore`); `users-list` ahora tiene
     selector "Agregar tienda" y chip con botón "quitar" por tienda
     asignada.
   - ✅ **Ver a qué tienda(s) pertenece un admin o cliente** —
     `users-list` ya no resuelve nada contra `StoreManagementStore`;
     `GET /users` devuelve `stores: [{ id, tradeName }]` por usuario y
     la tabla lo muestra directo (solo el nombre, sin el id), también
     para `CLIENT` (antes solo se veía para `STORE_ADMIN`).
   - **Eliminar usuario (hard-delete)** — `DELETE /api/v1/users/{id}`
     **no existe todavía en el backend** (confirmado). Sigue pendiente
     de punta a punta: backend primero, luego frontend
     (`UsersApiEndpoint.delete()`, método en `IamStore`, botón de
     eliminar en `users-list` con confirmación).

7. **Credit profiles — faltaba el toggle activar/desactivar** —
   resuelto. `credit-management.store.ts` ya tenía el endpoint
   `updateStatus` sin usar; se agregó `toggleProfileStatus()` y el
   `mat-slide-toggle` en `credit-profiles-list` (antes el estado solo
   se mostraba como badge de solo lectura).

8. **Pantalla "Pagos" no mostraba el historial real** — resuelto.
   `BillingStore` nunca llamaba a `GET /credit-profiles/{id}/payments`
   (la ruta `/app/store/payments` solo mostraba cuotas por vencer/
   vencidas vía `loadDueByStore`, nunca pagos ya registrados). Se
   agregó `BillingStore.loadPayments()` y una vista nueva
   `payment-history` en `/app/store/credit-profiles/:id/payments`,
   enlazada desde `credit-profiles-list`.

> `stores` y `products` ya tenían editar + activar/desactivar
> conectados de punta a punta (verificado); no requirieron cambios.

9. **Topbar de `STORE_ADMIN` mostraba `Tienda #{{id}}` en vez del nombre**
   — resuelto de punta a punta (backend + frontend). Hubo idas y
   vueltas de diagnóstico antes de confirmarlo, se deja la traza:
   - Un commit anterior (`feat(iam): expone el nombre de tienda en
     sign-in y /users/me`) migró `AuthenticatedUser`, `User`,
     `auth.store.ts` y los assemblers de `iam` para leer
     `stores: [{ id, tradeName }]` en vez de `storeIds: number[]`,
     asumiendo (sin verificarlo con un request real) que backend ya
     mandaba ese shape.
   - Primer diagnóstico (erróneo): se reportó topbar y `users-list` sin
     tiendas; se le preguntó al equipo de backend "¿cambiaron el
     dataset?" y la respuesta fue "no" — lo que en ese momento se
     interpretó como "`storeIds` sigue siendo la única forma". Se
     agregó un fallback defensivo (`fix(iam)` / `fix(shared)`, rama
     `feature/iam-visibilidad-tiendas`) que arma `UserStoreRef[]` a
     partir de `storeIds` cuando `stores` no viene, y muestra
     `Tienda #{id}` si falta `tradeName`.
   - Diagnóstico real (backend, con request directo a `/sign-in`):
     el endpoint **sí** manda `stores: [{ id, tradeName }]` con el
     nombre real (p. ej. `{"id":11,"tradeName":"Bodega Don Mario"}`);
     el "no cambiamos el dataset" se refería a otra cosa. El síntoma
     que se venía viendo no era el shape en sí sino que el frontend
     seguía sin desplegar el fix en producción (vivía en
     `release/v1.1.0`, sin mergear a `master`).
   - Con el fallback ya en el código (tolera ambos shapes) y backend
     confirmando que manda `tradeName` real, el topbar y `users-list`
     muestran el nombre comercial verdadero; `Tienda #{id}` queda solo
     como defensivo para una respuesta que por algún motivo no lo
     traiga, no como el camino esperado.

## Completado

Los 6 bounded contexts (`shared`, `iam`, `store-management`,
`credit-management`, `billing`, `audit`) están implementados de punta a
punta — ver `docs/user-stories.md` para el detalle de qué US cubre cada
uno. Cada BC tiene cobertura de prueba sobre su *store*, sus
endpoints críticos y las piezas transversales de infraestructura (ver
sección `## Tests` en cada `state/estado-frontend-<bc>.md`).

### Backlog cerrado en esta iteración

1. **Selector multi-tienda para `STORE_ADMIN`** — resuelto.
   - Rama: `feature/multi-tenant-store-selector` (iam + shared).
   - `AuthStore` expone `activeStoreId` writable + `setActiveStore()`
     con persistencia en `localStorage` (`ACTIVE_STORE_KEY`).
   - El `app-shell` muestra un selector en el topbar cuando el usuario
     tiene 2+ tiendas vinculadas.

2. **Detalle de venta con `payment-plan` real** — resuelto.
   - Rama: `feature/credit-sale-detail` (credit-management + billing).
   - Nueva vista `credit-sale-detail` en `/app/store/credit-sales/:id`
     que combina el snapshot del cronograma (`payment-plan`) con el
     estado real de cada cuota (`billing.saleInstallments`).
   - `credit-sales-list` enlaza el id de venta al nuevo detalle.

3. **Progreso/error en subida Cloudinary** — resuelto.
   - Rama: `feature/store-management` (reutilizada).
   - `ProductsApiEndpoint.uploadImageWithProgress` usa
     `reportProgress: true, observe: 'events'` y publica `UploadEvent`.
   - `store-management.store` expone `uploadProgress` y `uploadError`.
   - `product-form` muestra barra de progreso + bloqueo local de 5 MB.

4. **Pantalla triggers manuales `BillingScheduler`** — resuelto.
   - Rama: `feature/billing` (reutilizada).
   - `BillingJobsApiEndpoint` + `BillingStore.runOverdueSweep()` /
     `runAccountStatements()`.
   - Nueva vista `billing-jobs` en `/app/system/billing-jobs` (solo
     `SYSTEM_ADMIN`) + link en el sidebar.

5. **Ampliar cobertura de pruebas** — resuelto.
   - Rama: `test/coverage-extended`.
   - Specs nuevos por recurso:
     `iam/infrastructure/authentication-api.spec.ts`,
     `billing/infrastructure/installments-api-endpoint.spec.ts`,
     `billing/infrastructure/billing-jobs-api-endpoint.spec.ts`,
     `credit-management/infrastructure/credit-sales-api-endpoint.spec.ts`.
