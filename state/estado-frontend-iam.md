# Estado — IAM

Autenticación, sesión y gestión de usuarios/roles.

## Domain

- `User`, `Role`, `AuthenticatedUser` (el usuario tras `sign-in`,
  incluye `token` y `stores: UserStoreRef[]`).
- `UserStoreRef` (`{ id, tradeName }`) — reemplazó al `storeIds:
  number[]` plano (pendiente #9). **Ojo:** `sign-in` y `GET /users`
  todavía no mandan `tradeName` real pese a que se asumió que sí — ver
  nota al final.

## Infrastructure

- `authentication-api.ts` — `POST /authentication/sign-in` y
  `GET /users/me` (hidratación de sesión). Si la respuesta no trae
  `stores`, arma refs de respaldo a partir de `storeIds` (`tradeName`
  vacío).
- `users-api-endpoint.ts` — CRUD + `PATCH .../status` + vínculo con
  tiendas (`POST/DELETE .../{id}/stores`) + `updateName()`. Mismo
  respaldo `stores`/`storeIds` que `authentication-api.ts` vía
  `UserAssembler`.
- `roles-api-endpoint.ts` — `GET /roles` (combo).
- `auth-storage.ts` — clave `AUTH_TOKEN_KEY` y acceso a
  `localStorage`.
- `auth-token.interceptor.ts` — adjunta `Authorization: Bearer <token>`
  a cada request saliente; registrado en `app.config.ts` vía
  `provideHttpClient(withInterceptors([authTokenInterceptor]))`.

## Application

- `auth.store.ts` — signals de sesión (`currentUser`, `isAuthenticated`,
  `role`), `login()`, `logout()`, `hydrate()`.
  - **Pendiente #1 resuelto:** ahora expone `activeStoreId` writable
    (no es un `storeIds[0]` fijo), `availableStoreIds`,
    `hasMultipleStores` y `setActiveStore(id)`. Se persiste con
    `ACTIVE_STORE_KEY` para sobrevivir recargas; si la guardada deja
    de estar vinculada, cae a la primera disponible.
- `iam.store.ts` — listado/CRUD de usuarios y catálogo de roles para
  el panel `SYSTEM_ADMIN`. **Pendiente #6 resuelto:** `updateName(id,
  firstName, lastName)`, `assignStore(userId, storeId)` y
  `unassignStore(userId, storeId)` (optimista: filtra la tienda del
  signal sin esperar un segundo fetch).

## Presentation

- `views/login` — US-14 pre-condición / UF-01.
- `views/users-list` — US-14, ruta `/app/system/users`, guard
  `roleGuard([SystemAdmin])`. **Pendiente #6 resuelto:** edición
  inline de nombre/apellido, columna "Tiendas" visible para todos los
  roles (antes solo `STORE_ADMIN`) con chip + botón "quitar" y selector
  "Agregar tienda" (filtra las ya asignadas contra
  `StoreManagementStore`). `storeName(s)` resuelve el nombre real
  contra `StoreManagementStore` cuando el backend no manda
  `tradeName`, con fallback a `Tienda #{id}`.
- `views/user-form` — US-14, rutas `/app/system/users/new` y
  (pendiente de registrar) `/app/system/users/:id/edit`.

**Eliminar usuario (hard-delete)** sigue sin método en `UsersApiEndpoint`
ni botón en `users-list`: `DELETE /api/v1/users/{id}` no existe todavía
en el backend (parte de pendiente #6).

## Rutas que aporta

- `''` → redirige a `login`.
- `login` → `LoginComponent`.
- `app` → `AppShellComponent` protegido por `authGuard`, con
  redirect por defecto hacia `system/users` (se reapunta a
  `store/dashboard` cuando aterrice `credit-management`).
- `app/system` → subgrupo con `roleGuard([SystemAdmin])` + hijos
  `users`, `users/new`.
- `**` → `login`.

## US / UF cubiertos

- US-14 — Administrar usuarios y roles.
- UF-01 — Login y enrutamiento por rol.
- UF-03 — Admin Sistema: gestión de usuarios.

## Tests

- `application/auth.store.spec.ts` — hidratación desde `localStorage`,
  `signIn` exitoso (token guardado + navegación por rol), `signIn`
  fallido (sin navegar, error expuesto), `signOut` limpia storage, y
  tabla de `landingFor()` para los 3 roles.
  - **Pendiente #1:** `activeStoreId` arranca en `storeIds[0]`,
    `setActiveStore()` cambia y persiste, rechaza una tienda ajena,
    rehidrata la guardada si sigue válida, cae a la primera si ya no
    está vinculada; `hasMultipleStores()` responde al conteo.
- `infrastructure/auth-token.interceptor.spec.ts` — agrega
  `Authorization: Bearer <token>` cuando hay token, no toca el header
  si no hay token, y respeta `Authorization` si ya venía seteado.
- `infrastructure/authentication-api.spec.ts` — mapeo de `signIn`:
  `fullName` del backend, fallback por `firstName + lastName`, y
  último fallback por `email` (regresión del bug `??` / `||`).

## Notas

- Shared importa `AUTH_TOKEN_KEY` y `AuthStore` de iam (dependencia
  conocida, ver `estado-frontend-shared.md`).
- **Deuda real con backend (confirmada, no es bug de frontend):**
  `POST /authentication/sign-in` y `GET /api/v1/users` siguen
  devolviendo solo `storeIds: number[]`, no `stores: [{id, tradeName}]`
  como asumieron los commits de pendiente #6 y #9. El frontend ya
  tolera ambos shapes (ver `authentication-api.ts` y
  `user-assembler.ts`), pero sin `tradeName` real del backend el
  topbar y `users-list` muestran `Tienda #{id}` en vez del nombre.
  Falta que backend: (a) agregue `tradeName` a esas dos respuestas, o
  (b) habilite `GET /api/v1/stores/{id}` para `STORE_ADMIN` sobre su
  propia tienda.
