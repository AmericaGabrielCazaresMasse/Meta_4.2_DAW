import { expect, test } from '@playwright/test'
import {
  asignarApi,
  crearJugadorApi,
  crearRosterApi,
  elegirEnSelect,
  eliminarJugadorApi,
  eliminarRosterApi,
  filaCon,
  loginApi,
  type SesionApi,
  unico,
} from './helpers'

// Rol Público (sin sesión): solo lectura. Los datos se crean por API y se
// limpian al final; ningún test depende de datos previos de la base.
test.describe('Rol Público (sin sesión)', () => {
  let api: SesionApi
  let nickTop: string
  let nickSupport: string
  let nombreRoster: string
  let idRoster: number
  let idTop: number
  let idSupport: number

  test.beforeAll(async () => {
    api = await loginApi()
    nickTop = unico('e2e-top')
    nickSupport = unico('e2e-sup')
    nombreRoster = unico('e2e-roster')
    const jTop = await crearJugadorApi(api, { nickname: nickTop, rol: 'Top' })
    const jSup = await crearJugadorApi(api, { nickname: nickSupport, rol: 'Support' })
    const roster = await crearRosterApi(api, {
      nombre: nombreRoster,
      tipo: 'Principal',
      temporada: '2026',
    })
    idTop = jTop.id
    idSupport = jSup.id
    idRoster = roster.id
    await asignarApi(api, idRoster, idTop, 'Titular')
  })

  test.afterAll(async () => {
    if (!api) {
      return
    } // beforeAll falló: no hay nada que limpiar
    await eliminarRosterApi(api, idRoster)
    await eliminarJugadorApi(api, idTop)
    await eliminarJugadorApi(api, idSupport)
    await api.ctx.dispose()
  })

  test('la portada muestra enlaces a Jugadores y Rosters', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Rosters eSports' })).toBeVisible()
    await expect(page.getByText('Estás navegando como visitante')).toBeVisible()
    await expect(page.getByTestId('btn-login')).toBeVisible()
  })

  test('ver lista de jugadores', async ({ page }) => {
    await page.goto('/jugadores')
    await expect(filaCon(page, nickTop)).toBeVisible()
    await expect(filaCon(page, nickSupport)).toBeVisible()
  })

  test('filtrar jugadores por rol', async ({ page }) => {
    await page.goto('/jugadores')
    await elegirEnSelect(page, 'Rol', 'Top')
    await expect(filaCon(page, nickTop)).toBeVisible()
    await expect(filaCon(page, nickSupport)).toHaveCount(0)
  })

  test('buscar jugador por nickname', async ({ page }) => {
    await page.goto('/jugadores')
    // exact: el botón "Clear Buscar por nickname" también contiene ese texto
    await page.getByLabel('Buscar por nickname', { exact: true }).fill(nickTop)
    await expect(filaCon(page, nickTop)).toBeVisible()
    await expect(filaCon(page, nickSupport)).toHaveCount(0)
  })

  test('ver lista de rosters', async ({ page }) => {
    await page.goto('/rosters')
    await expect(filaCon(page, nombreRoster)).toBeVisible()
  })

  test('filtrar rosters por tipo', async ({ page }) => {
    await page.goto('/rosters')
    await elegirEnSelect(page, 'Tipo', 'Academy')
    await expect(filaCon(page, nombreRoster)).toHaveCount(0)
    await elegirEnSelect(page, 'Tipo', 'Principal')
    await expect(filaCon(page, nombreRoster)).toBeVisible()
  })

  test('ver detalle de un roster con sus jugadores', async ({ page }) => {
    await page.goto('/rosters')
    // Es un v-btn con `to`: renderiza como enlace, no como botón
    await filaCon(page, nombreRoster)
      .getByLabel('Gestionar jugadores')
      .click()
    await expect(page).toHaveURL(`/rosters/${idRoster}`)
    await expect(page.getByRole('heading', { name: nombreRoster })).toBeVisible()
    await expect(filaCon(page, nickTop)).toBeVisible()
    await expect(filaCon(page, nickTop)).toContainText('Titular')
  })

  test('el visitante público no ve botones de escritura', async ({ page }) => {
    await page.goto('/jugadores')
    await expect(page.getByTestId('btn-nuevo-jugador')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Editar' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Eliminar' })).toHaveCount(0)

    await page.goto('/rosters')
    await expect(page.getByTestId('btn-nuevo-roster')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Editar' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Eliminar' })).toHaveCount(0)

    await page.goto(`/rosters/${idRoster}`)
    await expect(filaCon(page, nickTop)).toBeVisible()
    await expect(page.getByTestId('btn-asignar')).toHaveCount(0)
    await expect(page.getByRole('button', { name: /Pasar a/ })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Quitar del roster' })).toHaveCount(0)
  })
})
