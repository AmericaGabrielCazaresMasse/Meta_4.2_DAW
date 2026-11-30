import { expect, type Page, test } from '@playwright/test'
import {
  asignarApi,
  crearJugadorApi,
  crearRosterApi,
  elegirEnSelect,
  eliminarJugadorApi,
  eliminarRosterApi,
  esperarAviso,
  filaCon,
  loginApi,
  loginUi,
  type SesionApi,
  unico,
} from './helpers'

// Cada prueba crea su propio roster y jugadores por API para no depender
// del estado que dejen otras pruebas.
test.describe('Admin: asignaciones en el roster', () => {
  let api: SesionApi
  const idsJugadores: number[] = []
  const idsRosters: number[] = []

  test.beforeAll(async () => {
    api = await loginApi()
  })

  test.afterAll(async () => {
    if (!api) {
      return
    } // beforeAll falló: no hay nada que limpiar
    for (const id of idsRosters) {
      await eliminarRosterApi(api, id)
    }
    for (const id of idsJugadores) {
      await eliminarJugadorApi(api, id)
    }
    await api.ctx.dispose()
  })

  test.beforeEach(async ({ page }) => {
    await loginUi(page)
  })

  async function nuevoRoster () {
    const r = await crearRosterApi(api, {
      nombre: unico('e2e-roster'),
      tipo: 'Principal',
      temporada: '2026',
    })
    idsRosters.push(r.id)
    return r
  }

  async function nuevoJugador (rol: string) {
    const j = await crearJugadorApi(api, { nickname: unico('e2e-jug'), rol })
    idsJugadores.push(j.id)
    return j
  }

  // Flujo de asignación desde la UI (diálogo "Asignar jugador")
  async function asignarPorUi (
    page: Page,
    nick: string,
    rol: string,
    rolEnRoster: 'Titular' | 'Suplente',
  ) {
    await page.getByTestId('btn-asignar').click()
    const dialogo = page.locator('.v-dialog')
    await elegirEnSelect(page, 'Jugador *', `${nick} (${rol})`)
    await dialogo.getByRole('radio', { name: rolEnRoster }).click()
    await dialogo.getByRole('button', { name: 'Asignar', exact: true }).click()
  }

  test('asignar jugador como Titular', async ({ page }) => {
    const r = await nuevoRoster()
    const j = await nuevoJugador('Mid')

    await page.goto(`/rosters/${r.id}`)
    await asignarPorUi(page, j.nickname, 'Mid', 'Titular')

    await esperarAviso(page, 'Jugador asignado')
    await expect(filaCon(page, j.nickname)).toBeVisible()
    await expect(filaCon(page, j.nickname)).toContainText('Titular')
  })

  test('asignar jugador como Suplente', async ({ page }) => {
    const r = await nuevoRoster()
    const j = await nuevoJugador('Support')

    await page.goto(`/rosters/${r.id}`)
    await asignarPorUi(page, j.nickname, 'Support', 'Suplente')

    await esperarAviso(page, 'Jugador asignado')
    await expect(filaCon(page, j.nickname)).toBeVisible()
    await expect(filaCon(page, j.nickname)).toContainText('Suplente')
  })

  test('cambiar Titular a Suplente y de vuelta a Titular', async ({ page }) => {
    const r = await nuevoRoster()
    const j = await nuevoJugador('ADC')
    await asignarApi(api, r.id, j.id, 'Titular')

    await page.goto(`/rosters/${r.id}`)
    await filaCon(page, j.nickname).getByRole('button', { name: 'Pasar a Suplente' }).click()
    await esperarAviso(page, `${j.nickname} ahora es Suplente`)
    await expect(filaCon(page, j.nickname)).toContainText('Suplente')

    await filaCon(page, j.nickname).getByRole('button', { name: 'Pasar a Titular' }).click()
    await esperarAviso(page, `${j.nickname} ahora es Titular`)
    await expect(filaCon(page, j.nickname)).toContainText('Titular')
  })

  test('quitar jugador del roster con confirmación', async ({ page }) => {
    const r = await nuevoRoster()
    const j = await nuevoJugador('Jungle')
    await asignarApi(api, r.id, j.id, 'Titular')

    await page.goto(`/rosters/${r.id}`)
    await filaCon(page, j.nickname).getByRole('button', { name: 'Quitar del roster' }).click()
    const dialogo = page.locator('.v-dialog')
    await expect(dialogo).toContainText(j.nickname)
    await dialogo.getByRole('button', { name: 'Quitar', exact: true }).click()

    await esperarAviso(page, 'Jugador quitado del roster')
    await expect(filaCon(page, j.nickname)).toHaveCount(0)
  })

  test('regla: máximo 5 titulares por roster (409)', async ({ page }) => {
    const r = await nuevoRoster()
    for (const rol of ['Top', 'Jungle', 'Mid', 'ADC', 'Support']) {
      const j = await nuevoJugador(rol)
      await asignarApi(api, r.id, j.id, 'Titular')
    }
    const extra = await nuevoJugador('Top')

    await page.goto(`/rosters/${r.id}`)
    await page.getByTestId('btn-asignar').click()
    const dialogo = page.locator('.v-dialog')
    await elegirEnSelect(page, 'Jugador *', `${extra.nickname} (Top)`)
    await dialogo.getByRole('radio', { name: 'Titular' }).click()
    await dialogo.getByRole('button', { name: 'Asignar', exact: true }).click()

    await expect(dialogo.locator('.v-alert')).toContainText('ya tiene 5 titulares')
    await dialogo.getByRole('button', { name: 'Cancelar' }).click()
  })

  test('regla: sin dos titulares con el mismo rol (409)', async ({ page }) => {
    const r = await nuevoRoster()
    const j1 = await nuevoJugador('Top')
    const j2 = await nuevoJugador('Top')
    await asignarApi(api, r.id, j1.id, 'Titular')

    await page.goto(`/rosters/${r.id}`)
    await page.getByTestId('btn-asignar').click()
    const dialogo = page.locator('.v-dialog')
    await elegirEnSelect(page, 'Jugador *', `${j2.nickname} (Top)`)
    await dialogo.getByRole('radio', { name: 'Titular' }).click()
    await dialogo.getByRole('button', { name: 'Asignar', exact: true }).click()

    await expect(dialogo.locator('.v-alert')).toContainText('Ya existe un titular con el rol Top')
    await dialogo.getByRole('button', { name: 'Cancelar' }).click()
  })
})
