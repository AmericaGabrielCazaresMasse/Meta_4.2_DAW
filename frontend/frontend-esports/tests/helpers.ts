import {
  type APIRequestContext,
  expect,
  type Page,
  request as pwRequest,
} from '@playwright/test'

// OJO: las peticiones usan la URL completa (API_URL + ruta). No se usa
// `baseURL` de Playwright porque una ruta con `/` inicial se resuelve contra
// el origen y perdería el `/api/v1` (p. ej. `/auth/login` → `:3000/auth/login`).
export const API_URL = (process.env.E2E_API_URL ?? 'http://localhost:3000/api/v1')
  .replace(/\/$/, '')
// Credenciales del Admin de pruebas. Se leen de variables de entorno y nunca
// se hardcodean contraseñas reales: los valores por defecto son solo para el
// entorno local de desarrollo (ver README raíz).
export const ADMIN_USER = process.env.E2E_ADMIN_USER ?? 'admin'
export const ADMIN_PASS = process.env.E2E_ADMIN_PASS ?? 'admin123'

// Sufijo único por corrida para no chocar con datos ya existentes
const SUFIJO = Date.now().toString(36)
let contador = 0
export function unico (prefijo: string): string {
  contador += 1
  return `${prefijo}-${SUFIJO}-${contador}`
}

// ---------- API ----------

export interface SesionApi {
  ctx: APIRequestContext
  csrf: string
}

export async function loginApi (): Promise<SesionApi> {
  const ctx = await pwRequest.newContext()
  const res = await ctx.post(`${API_URL}/auth/login`, {
    data: { username: ADMIN_USER, password: ADMIN_PASS },
  })
  if (!res.ok()) {
    throw new Error(
      `No se pudo iniciar sesión con el Admin de pruebas (${res.status()}). `
      + 'Revisa E2E_ADMIN_USER/E2E_ADMIN_PASS y que el backend esté corriendo.',
    )
  }
  const { csrfToken } = await res.json()
  return { ctx, csrf: csrfToken }
}

export interface JugadorDatos {
  nickname: string
  nombre_real?: string
  pais?: string
  rol: string
  estado?: string
}

export interface RosterDatos {
  nombre: string
  juego?: string
  tipo: string
  temporada: string
}

async function postApi (s: SesionApi, ruta: string, datos: unknown) {
  const res = await s.ctx.post(`${API_URL}${ruta}`, {
    data: datos,
    headers: { 'x-csrf-token': s.csrf },
  })
  if (!res.ok()) {
    throw new Error(`POST ${ruta} falló (${res.status()}): ${await res.text()}`)
  }
  return res.json()
}

async function deleteApi (s: SesionApi, ruta: string) {
  const res = await s.ctx.delete(`${API_URL}${ruta}`, { headers: { 'x-csrf-token': s.csrf } })
  // 404: ya no existe (por ejemplo, la prueba lo borró desde la UI)
  if (!res.ok() && res.status() !== 404) {
    throw new Error(`DELETE ${ruta} falló (${res.status()}): ${await res.text()}`)
  }
}

export async function crearJugadorApi (s: SesionApi, datos: JugadorDatos) {
  return postApi(s, '/jugadores', datos) as Promise<{ id: number, nickname: string }>
}

export async function crearRosterApi (s: SesionApi, datos: RosterDatos) {
  return postApi(s, '/rosters', datos) as Promise<{ id: number, nombre: string }>
}

export async function asignarApi (
  s: SesionApi,
  idRoster: number,
  idJugador: number,
  rolEnRoster: 'Titular' | 'Suplente',
) {
  return postApi(s, `/rosters/${idRoster}/jugadores`, {
    id_jugador: idJugador,
    rol_en_roster: rolEnRoster,
  })
}

export function eliminarJugadorApi (s: SesionApi, id: number) {
  return deleteApi(s, `/jugadores/${id}`)
}

export function eliminarRosterApi (s: SesionApi, id: number) {
  return deleteApi(s, `/rosters/${id}`)
}

// Limpieza de lo creado desde la UI (donde no se conoce el id)
export async function eliminarJugadorPorNickname (s: SesionApi, nickname: string) {
  const res = await s.ctx.get(`${API_URL}/jugadores?search=${encodeURIComponent(nickname)}`)
  if (!res.ok()) {
    return
  }
  for (const j of await res.json()) {
    await eliminarJugadorApi(s, j.id)
  }
}

export async function eliminarRosterPorNombre (s: SesionApi, nombre: string) {
  const res = await s.ctx.get(`${API_URL}/rosters`)
  if (!res.ok()) {
    return
  }
  for (const r of (await res.json()).filter((x: { nombre: string }) => x.nombre === nombre)) {
    await eliminarRosterApi(s, r.id)
  }
}

// ---------- UI ----------

export async function loginUi (page: Page, user = ADMIN_USER, pass = ADMIN_PASS) {
  await page.goto('/login')
  await page.getByLabel('Usuario').fill(user)
  await page.getByLabel('Contraseña').fill(pass)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByTestId('btn-salir')).toBeVisible()
}

export function filaCon (page: Page, texto: string) {
  return page.locator('tbody tr', { hasText: texto })
}

export async function esperarAviso (page: Page, texto: string) {
  await expect(page.locator('.v-snackbar')).toContainText(texto)
}

// Elige una opción de un v-select buscando por su etiqueta (ej. 'Rol *').
// No se hace clic en el input del select: en Vuetify está cubierto por
// `.v-field__input` y Playwright rechaza el clic; se hace clic en el campo
// (`.v-field`), que es lo que abre el menú de opciones.
export async function elegirEnSelect (page: Page, etiqueta: string, opcion: string) {
  const select = page.locator('.v-select', { has: page.getByLabel(etiqueta, { exact: true }) })
  await select.locator('.v-field').click()
  await page.getByRole('option', { name: opcion, exact: true }).click()
}
