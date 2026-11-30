import { defineConfig, devices } from '@playwright/test'

/**
 * Suite de pruebas de validación (Meta 3.4).
 *
 * Antes de correr las pruebas el backend debe estar listo: MySQL corriendo,
 * base de datos `esports_db` creada, migraciones aplicadas y usuario Admin
 * creado (`npm run crear-admin` en backend/esports-api). La propia suite
 * levanta el frontend y el backend si no están corriendo (ver `webServer`).
 *
 * Credenciales del Admin de pruebas (nunca se hardcodean contraseñas reales):
 *   E2E_ADMIN_USER (por defecto: admin)
 *   E2E_ADMIN_PASS (por defecto: admin123)
 */
export default defineConfig({
  testDir: './tests',
  // Las pruebas comparten la misma base de datos: se corren en serie.
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'npm run dev',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: 'npm --prefix ../../backend/esports-api run start',
      url: 'http://localhost:3000/api/v1/health',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
})
