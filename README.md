# Rosters eSports: Frontend y Backend

Aplicación para gestionar jugadores y rosters de League of Legends, con dos roles:

- **Público** (sin sesión): ve la lista de jugadores y rosters, usa los filtros
  y la búsqueda, y consulta el detalle de cada roster con sus jugadores.
- **Admin** (con sesión): todo lo del rol Público, además de crear, editar y
  eliminar jugadores y rosters, y asignar jugadores a los rosters
  (Titular/Suplente).

- **Backend:** Node.js, Express, Sequelize y MySQL (ES Modules) en `backend/esports-api`
- **Frontend:** Vue 3 y Vuetify (JavaScript) en `frontend/frontend-esports`
- **Autorización:** JWT en cookie HTTP-Only + token CSRF en el header `x-csrf-token`
- **Pruebas:** suite de validación en Playwright en `frontend/frontend-esports/tests`
- **Diseño:** tema propio oscuro esports en `frontend/frontend-esports/src/plugins/vuetify.ts` (azul noche `#091428`, dorado `#C8AA6E`, teal `#0AC8B9`), con chips de color por rol de juego y barra de titulares en el detalle del roster.

## Requisitos

Node.js 22.12 o superior, MySQL 8 (o MariaDB) y Git.

## Backend

```bash
cd backend/esports-api
npm install
```

1. Copia `.env.example` a `.env` y completa los valores (incluye `JWT_SECRET`, `ADMIN_USER` y `ADMIN_PASS`).
2. Crea la base de datos:

```sql
CREATE DATABASE esports_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

3. Migraciones, usuario Admin y servidor:

```bash
npx sequelize-cli db:migrate
npm run crear-admin
npm run dev
```

- API: `http://localhost:3000/api/v1`
- Swagger: `http://localhost:3000/api-docs`
- Pruebas REST Client: `backend/esports-api/tests/api.http` y `auth.http`

## Frontend

```bash
cd frontend/frontend-esports
npm install
npm run dev
```

Abre `http://localhost:5173` (usa `localhost`, no `127.0.0.1`). Sin sesión se
navega como Público; para administrar, inicia sesión con el Admin del `.env`.

## Autenticación

- `POST /api/v1/auth/login`: crea las cookies `jwt_token` (HTTP-Only) y `csrf_token`, y devuelve `csrfToken`.
- `POST /api/v1/auth/logout`: elimina las cookies.
- `GET /api/v1/auth/verify`: comprueba la sesión y devuelve `csrfToken`.
- POST, PUT y DELETE: requieren la cookie y el header `x-csrf-token` (401 sin sesión, 403 si el token CSRF es inválido).
- La autenticación es local (usuario y contraseña en la base de datos); no se usa OAuth de Google.

## Pantallas

- `/`: portada pública con enlaces a Jugadores y Rosters.
- `/login`: inicio de sesión del Admin.
- `/jugadores`: lista con filtros por rol/estado y búsqueda por nickname (crear, editar y eliminar solo con sesión).
- `/rosters`: lista con filtros por tipo y temporada (crear, editar y eliminar solo con sesión).
- `/rosters/:id`: detalle del roster con sus jugadores (asignar, cambiar Titular/Suplente y quitar solo con sesión).

## Reglas de negocio

Nickname único (409), máximo 5 titulares por roster (409), sin dos titulares con el mismo rol (409),
un jugador puede estar en varios rosters y al eliminar un roster los jugadores permanecen.

## Pruebas de validación (Playwright)

La suite cubre cada funcionalidad: navegación pública, autenticación, CRUD de
jugadores y rosters, asignaciones y reglas de negocio, y seguridad JWT + CSRF.
Los datos de prueba se crean por API con nombres únicos y se eliminan al final.

Requisitos previos: MySQL corriendo, base de datos creada, migraciones
aplicadas y usuario Admin creado (ver la sección Backend). La suite levanta
sola el frontend y el backend si no están corriendo.

```bash
cd frontend/frontend-esports
npm install
npx playwright install chromium   # solo la primera vez (descarga el navegador)
npm test
```

Las pruebas inician sesión con el Admin. Define las variables de entorno para tu Admin antes de correrlas:

```bash
E2E_ADMIN_USER=tu_usuario E2E_ADMIN_PASS=tu_contrasena npm test
```

En Windows (PowerShell):

```powershell
$env:E2E_ADMIN_USER="tu_usuario"; $env:E2E_ADMIN_PASS="tu_contrasena"; npm test
```

## Alumno(a)

Cazares Masse América Gabriel
