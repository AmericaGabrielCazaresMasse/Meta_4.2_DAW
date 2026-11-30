import { expect, test } from '@playwright/test'
import {
  crearJugadorApi,
  elegirEnSelect,
  eliminarJugadorApi,
  eliminarJugadorPorNickname,
  esperarAviso,
  filaCon,
  loginApi,
  loginUi,
  type SesionApi,
  unico,
} from './helpers'

test.describe('Admin: jugadores', () => {
  let api: SesionApi
  const nicksCreados: string[] = []
  const idsCreados: number[] = []

  test.beforeAll(async () => {
    api = await loginApi()
  })

  test.afterAll(async () => {
    if (!api) {
      return
    } // beforeAll falló: no hay nada que limpiar
    for (const nick of nicksCreados) {
      await eliminarJugadorPorNickname(api, nick)
    }
    for (const id of idsCreados) {
      await eliminarJugadorApi(api, id)
    }
    await api.ctx.dispose()
  })

  test.beforeEach(async ({ page }) => {
    await loginUi(page)
  })

  test('crear jugador', async ({ page }) => {
    const nick = unico('e2e-nuevo')
    nicksCreados.push(nick)

    await page.goto('/jugadores')
    await page.getByTestId('btn-nuevo-jugador').click()
    const dialogo = page.locator('.v-dialog')
    await dialogo.getByLabel('Nickname *').fill(nick)
    await dialogo.getByLabel('Nombre real').fill('Nombre Prueba')
    await dialogo.getByLabel('País').fill('México')
    await elegirEnSelect(page, 'Rol *', 'Mid')
    await dialogo.getByRole('button', { name: 'Guardar' }).click()

    await esperarAviso(page, 'Jugador creado')
    await expect(filaCon(page, nick)).toBeVisible()
  })

  test('editar jugador', async ({ page }) => {
    const nick = unico('e2e-edit')
    const j = await crearJugadorApi(api, { nickname: nick, nombre_real: 'Original', rol: 'Top' })
    idsCreados.push(j.id)

    await page.goto('/jugadores')
    await filaCon(page, nick).getByRole('button', { name: 'Editar' }).click()
    const dialogo = page.locator('.v-dialog')
    await dialogo.getByLabel('Nombre real').fill('Editado')
    await dialogo.getByRole('button', { name: 'Guardar' }).click()

    await esperarAviso(page, 'Jugador actualizado')
    await expect(filaCon(page, nick)).toContainText('Editado')
  })

  test('eliminar jugador con confirmación', async ({ page }) => {
    const nick = unico('e2e-del')
    const j = await crearJugadorApi(api, { nickname: nick, rol: 'ADC' })
    idsCreados.push(j.id)

    await page.goto('/jugadores')
    await filaCon(page, nick).getByRole('button', { name: 'Eliminar' }).click()
    const dialogo = page.locator('.v-dialog')
    await expect(dialogo).toContainText(nick)
    await dialogo.getByRole('button', { name: 'Eliminar', exact: true }).click()

    await esperarAviso(page, 'Jugador eliminado')
    await expect(filaCon(page, nick)).toHaveCount(0)
  })

  test('nickname duplicado muestra error 409', async ({ page }) => {
    const nick = unico('e2e-dup')
    const j = await crearJugadorApi(api, { nickname: nick, rol: 'Mid' })
    idsCreados.push(j.id)

    await page.goto('/jugadores')
    await page.getByTestId('btn-nuevo-jugador').click()
    const dialogo = page.locator('.v-dialog')
    await dialogo.getByLabel('Nickname *').fill(nick)
    await elegirEnSelect(page, 'Rol *', 'Jungle')
    await dialogo.getByRole('button', { name: 'Guardar' }).click()

    await esperarAviso(page, 'ya está en uso')
    await dialogo.getByRole('button', { name: 'Cancelar' }).click()
  })

  test('validación de campos obligatorios', async ({ page }) => {
    await page.goto('/jugadores')
    await page.getByTestId('btn-nuevo-jugador').click()
    const dialogo = page.locator('.v-dialog')
    await dialogo.getByRole('button', { name: 'Guardar' }).click()

    await expect(dialogo.getByText('El nickname es obligatorio')).toBeVisible()
    await expect(dialogo.getByText('Selecciona un rol')).toBeVisible()
    await dialogo.getByRole('button', { name: 'Cancelar' }).click()
  })
})
