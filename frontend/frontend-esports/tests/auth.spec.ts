import { expect, test } from '@playwright/test'
import { ADMIN_USER, loginUi } from './helpers'

test.describe('Autenticación', () => {
  test('login correcto lleva al panel y muestra el usuario', async ({ page }) => {
    await loginUi(page)
    await expect(page.getByText(`Sesión iniciada como`)).toBeVisible()
    await expect(page.locator('header')).toContainText(ADMIN_USER)
  })

  test('login con credenciales incorrectas muestra error', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Usuario').fill(ADMIN_USER)
    await page.getByLabel('Contraseña').fill('contrasena-incorrecta')
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page.locator('.v-alert')).toContainText('Usuario o contraseña incorrectos')
    await expect(page).toHaveURL('/login')
  })

  test('logout vuelve a vista pública', async ({ page }) => {
    await loginUi(page)
    await page.getByTestId('btn-salir').click()
    await expect(page).toHaveURL('/')
    await expect(page.getByTestId('btn-login')).toBeVisible()
    await expect(page.getByTestId('btn-salir')).toHaveCount(0)
    await expect(page.getByText('Estás navegando como visitante')).toBeVisible()
  })

  test('la sesión persiste al recargar la página', async ({ page }) => {
    await loginUi(page)
    await page.reload()
    await expect(page.getByTestId('btn-salir')).toBeVisible()
    await expect(page.locator('header')).toContainText(ADMIN_USER)
  })

  test('con sesión, visitar /login redirige a la portada', async ({ page }) => {
    await loginUi(page)
    await page.goto('/login')
    await expect(page).toHaveURL('/')
  })
})
