import { expect, test } from '@playwright/test'
import {
  crearRosterApi,
  elegirEnSelect,
  eliminarRosterApi,
  eliminarRosterPorNombre,
  esperarAviso,
  filaCon,
  loginApi,
  loginUi,
  type SesionApi,
  unico,
} from './helpers'

test.describe('Admin: rosters', () => {
  let api: SesionApi
  const nombresCreados: string[] = []
  const idsCreados: number[] = []

  test.beforeAll(async () => {
    api = await loginApi()
  })

  test.afterAll(async () => {
    if (!api) {
      return
    } // beforeAll falló: no hay nada que limpiar
    for (const nombre of nombresCreados) {
      await eliminarRosterPorNombre(api, nombre)
    }
    for (const id of idsCreados) {
      await eliminarRosterApi(api, id)
    }
    await api.ctx.dispose()
  })

  test.beforeEach(async ({ page }) => {
    await loginUi(page)
  })

  test('crear roster', async ({ page }) => {
    const nombre = unico('e2e-roster')
    nombresCreados.push(nombre)

    await page.goto('/rosters')
    await page.getByTestId('btn-nuevo-roster').click()
    const dialogo = page.locator('.v-dialog')
    await dialogo.getByLabel('Nombre *').fill(nombre)
    await elegirEnSelect(page, 'Tipo *', 'Academy')
    await dialogo.getByLabel('Temporada * (ej. 2026)').fill('2026')
    await dialogo.getByRole('button', { name: 'Guardar' }).click()

    await esperarAviso(page, 'Roster creado')
    await expect(filaCon(page, nombre)).toBeVisible()
  })

  test('editar roster', async ({ page }) => {
    const nombre = unico('e2e-roster')
    const r = await crearRosterApi(api, { nombre, tipo: 'Principal', temporada: '2026' })
    idsCreados.push(r.id)
    const nuevoNombre = `${nombre}-editado`

    await page.goto('/rosters')
    await filaCon(page, nombre).getByRole('button', { name: 'Editar' }).click()
    const dialogo = page.locator('.v-dialog')
    await dialogo.getByLabel('Nombre *').fill(nuevoNombre)
    await dialogo.getByRole('button', { name: 'Guardar' }).click()

    await esperarAviso(page, 'Roster actualizado')
    await expect(filaCon(page, nuevoNombre)).toBeVisible()
  })

  test('eliminar roster con confirmación', async ({ page }) => {
    const nombre = unico('e2e-roster')
    const r = await crearRosterApi(api, { nombre, tipo: 'Principal', temporada: '2026' })
    idsCreados.push(r.id)

    await page.goto('/rosters')
    await filaCon(page, nombre).getByRole('button', { name: 'Eliminar' }).click()
    const dialogo = page.locator('.v-dialog')
    await expect(dialogo).toContainText(nombre)
    await dialogo.getByRole('button', { name: 'Eliminar', exact: true }).click()

    await esperarAviso(page, 'Roster eliminado')
    await expect(filaCon(page, nombre)).toHaveCount(0)
  })

  test('validación de campos obligatorios', async ({ page }) => {
    await page.goto('/rosters')
    await page.getByTestId('btn-nuevo-roster').click()
    const dialogo = page.locator('.v-dialog')
    await dialogo.getByRole('button', { name: 'Guardar' }).click()

    await expect(dialogo.getByText('El nombre es obligatorio')).toBeVisible()
    await expect(dialogo.getByText('Selecciona un tipo')).toBeVisible()
    await expect(dialogo.getByText('La temporada es obligatoria')).toBeVisible()
    await dialogo.getByRole('button', { name: 'Cancelar' }).click()
  })
})
