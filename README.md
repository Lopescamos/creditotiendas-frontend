# CreditoTiendas Frontend (Admin Web)

Frontend **Angular 21** para los administradores de **CreditoTiendas** — plataforma multi-tenant de crédito fiado (SI642 Finanzas e Ingeniería Económica, UPC 2026-20, NRC 7691, Grupo 4).

Este frontend cubre **solo la parte admin** (SYSTEM_ADMIN y STORE_ADMIN). La app del cliente va aparte como app Android nativa (Kotlin + Jetpack Compose), ambas consumiendo el mismo backend Spring Boot 4.

## Stack

- Angular 21 (standalone components, signals)
- Angular Material + Material Symbols
- DDD por bounded contexts: `iam`, `store-management`, `credit-management`, `billing`, `audit`, `shared`
- Interfaz basada en el Figma del equipo — verde oscuro primario (`#0E3C2A`), acento lima (`#BEF264`), tipografía Inter

## Alcance por rol

### SYSTEM_ADMIN — `/app/system/*`
- **Comercios** (US-13): alta, edición, activar/desactivar — RUC único, 11 dígitos.
- **Usuarios y roles** (US-14): crear admin de tienda (vinculado a una tienda activa) o cliente. Contraseña hasheada en backend.
- **Bitácora** (US-16): logs append-only con filtros por usuario, acción, entidad y fecha.

### STORE_ADMIN — `/app/store/*`
- **Inicio** (US-01): KPIs reales (total por cobrar, cobrado, en mora), gráfico mensual, breakdown por estado, movimientos recientes.
- **Clientes y condiciones** (US-04): perfil crediticio con todas las condiciones — tasa + tipo (nominal/efectiva) + período capitalización + tasa moratoria + plazo máx. + día corte + día pago.
- **Catálogo** (US-11): productos/servicios con precio contado + precio crédito, imagen (upload multipart), activar/desactivar.
- **Ventas a crédito** (US-02): wizard con selección cliente → productos → modalidad → plazo/gracia → simulación del plan (método francés) → confirmar. Valida que el total no exceda el crédito disponible.
- **Solicitudes de compra** (US-12): bandeja filtrable, aprobar (genera venta automáticamente) o rechazar con motivo.
- **Pagos y mora** (US-05): bandeja de vencimientos del día. Seleccionar cuotas de UN cliente → pantalla de desglose → confirmar. **No hay pagos parciales** (el backend lo rechaza) y aplica prelación mora → interés → capital.
- **Estados de cuenta** (US-06): listado por perfil, se generan automáticamente en el día de corte.

## Arquitectura DDD

```
src/app/<bounded-context>/
├── domain/model/         → entidades (clases), enums de dominio
├── infrastructure/       → response/resource DTOs, assemblers, api-endpoints
├── application/          → stores con Angular Signals (loading/error/state)
└── presentation/         → views y components Angular standalone
```

Base reutilizable en `shared/infrastructure/`: `BaseEntity`, `BaseResource`, `BaseResponse`, `BaseAssembler`, `BaseApiEndpoint` (CRUD HTTP genérico con manejo de 403/404/422).

## Endpoints consumidos (del backend Spring Boot 4)

| Contexto | Endpoints |
|---|---|
| **IAM** | `POST /api/v1/authentication/sign-in` · `GET/POST/PUT/PATCH /api/v1/users` · `POST /users/{id}/stores` · `DELETE /users/{id}/stores/{storeId}` · `GET /api/v1/users/me` · `GET /api/v1/roles` |
| **Store Management** | `GET/POST/PUT /api/v1/stores`, `PATCH /stores/{id}/status` · `GET/POST /api/v1/stores/{storeId}/products` · `GET/PUT /api/v1/products/{id}`, `PATCH /products/{id}/status`, `POST /products/{id}/image` (multipart) · `GET /api/v1/currencies`, `/measurement-units` |
| **Credit Management** | `GET/POST /api/v1/stores/{storeId}/credit-profiles` · `GET/PUT /api/v1/credit-profiles/{id}`, `PATCH .../status` · `POST /credit-profiles/{id}/credit-sale-simulations` · `POST/GET /credit-profiles/{id}/credit-sales` · `GET /api/v1/credit-sales/{id}`, `.../payment-plan` · `GET /credit-profiles/{id}/purchase-request-eligibility` · `GET /api/v1/stores/{storeId}/purchase-requests?status=` · `POST /api/v1/purchase-requests/{id}/approval|rejection` |
| **Billing** | `GET /api/v1/credit-sales/{id}/installments` · `GET /api/v1/stores/{id}/installments-due` · `GET /credit-profiles/{id}/payment-due?installmentIds=` · `POST /credit-profiles/{id}/payments` (sin monto — backend lo calcula) · `GET /credit-profiles/{id}/payments` · `GET /credit-profiles/{id}/account-statements`, `GET /api/v1/account-statements/{id}` |
| **Audit** | `GET /api/v1/operation-logs?userId=&action=&entity=&from=&to=` |

## Reglas de negocio reflejadas

- **Roles fijos**: `SYSTEM_ADMIN`, `STORE_ADMIN`, `CLIENT` (CLIENT usa la app móvil Android).
- **Snapshot de tasas** (`Venta_Credito`): 5 columnas `*_snapshot` cargadas al registrar la venta — editar el perfil nunca modifica ventas existentes.
- **Método francés**: cuota fija R = C' × i / (1 − (1+i)^−n), con gracia total que capitaliza C' = C₀(1+TED)^dg.
- **Validación de línea**: no permite venta cuyo total exceda el crédito disponible.
- **Pagos sin monto**: la UI envía solo `installmentIds`; el backend calcula el monto exigible y rechaza pagos parciales.
- **Prelación obligatoria**: mora → interés → capital, aplicada en backend; la UI lo comunica al usuario.
- **Multi-tenant**: todas las vistas del STORE_ADMIN filtran por su `storeId` activo (del JWT).
- **Elegibilidad para solicitud de compra** (US-08): perfil activo + al menos una compra pagada a tiempo + sin cuotas vencidas + dentro de disponible. Se valida en backend; la app móvil consulta `purchase-request-eligibility` antes de dejar enviar.
- **Aprobación automática** (US-12): al aprobar una solicitud, backend genera la `Venta_Credito` con `Detalle_Venta` en una sola transacción.
- **Bitácora append-only** (US-16): escrita por Spring AOP; la UI solo lee y filtra.

## Correr en local

```bash
npm install
npm start               # http://localhost:4200
```

En local se usa `src/environments/environment.development.ts`, que apunta a
`http://localhost:8080` (reemplazo automático de Angular por configuración
`development`, sin tocar nada a mano). CORS en el backend debe permitir
`http://localhost:4200` (perfil `dev` ya lo trae por defecto).

## Despliegue

- **Backend**: desplegado en Render — `https://credito-tiendas.onrender.com`.
- **Frontend**: pensado para Vercel. `src/environments/environment.ts`
  (configuración `production`) ya apunta a esa URL de Render, y
  `vercel.json` trae el rewrite SPA (`/* → /index.html`) para que las rutas
  internas no den 404 al recargar.
- El backend en Render debe permitir como origin el dominio de Vercel una
  vez asignado (CORS + header `Authorization`).

## Decisiones

- Nombres de entidades en TypeScript en inglés (`CreditProfile`, `CreditSale`) aunque las tablas en BD estén en español — el backend expone los recursos en inglés (la naming strategy mapea `CreditSalePersistenceEntity → credit_sales`).
- Login persiste JWT y user en `localStorage` bajo `ct.auth.token` / `ct.auth.user`. Logout limpia ambos.
- Cada STORE_ADMIN tiene una `storeId` activa (persistida en `localStorage`); si el admin tiene 2+ tiendas vinculadas, el topbar muestra un selector (`AuthStore.setActiveStore()`). El nombre comercial que se ve ahí (`tradeName`) todavía no lo manda el backend en `sign-in`/`GET /users` — se muestra `Tienda #{id}` como fallback hasta que se resuelva (ver pendiente #9 en `state/pendientes.md`).
- La vista de Clientes crea el perfil de crédito (US-04), **no** crea el usuario cliente — eso se hace desde Usuarios (US-14) con `POST /api/v1/users`, rol `CLIENT`, y luego el Store Admin abre el perfil para ese `clientUserId` en su tienda.

## Estado del proyecto

Los 6 bounded contexts (`shared`, `iam`, `store-management`,
`credit-management`, `billing`, `audit`) están implementados de punta a
punta, con cobertura de pruebas sobre sus *stores* y endpoints críticos.
El backlog de la primera iteración (#1–#5, ver `state/pendientes.md`) está
cerrado: selector multi-tienda, detalle de venta con cronograma real,
progreso/error en subida de imagen a Cloudinary, triggers manuales de
`BillingScheduler` y ampliación de cobertura de tests.

Segunda iteración (#6–#9) también cerrada del lado de frontend: edición
de nombre/tienda de un admin ya creado, toggle activar/desactivar en
perfiles de crédito, historial de pagos por cliente. Queda un pendiente
real de **backend**: `sign-in` y `GET /api/v1/users` todavía no mandan
el nombre comercial (`tradeName`) de las tiendas de un usuario, solo su
`id` — el frontend ya tolera ambos shapes pero muestra `Tienda #{id}`
mientras tanto (detalle en pendiente #9 de `state/pendientes.md`).
También sigue pendiente de backend el hard-delete de usuarios
(`DELETE /api/v1/users/{id}`, pendiente #6).

Detalle por contexto en `state/estado-frontend-<bc>.md`; backlog y nuevos
pendientes en `state/pendientes.md`.
