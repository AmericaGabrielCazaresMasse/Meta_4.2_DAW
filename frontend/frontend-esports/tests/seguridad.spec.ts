import { expect, request as pwRequest, test } from '@playwright/test'
import { ADMIN_PASS, ADMIN_USER, API_URL, unico } from './helpers'

// Seguridad JWT + CSRF a nivel API: la sesión viaja en la cookie httpOnly
// `jwt_token` y cada escritura exige el header `x-csrf-token`.
test.describe('Seguridad JWT + CSRF (API)', () => {
  test('POST sin sesión → 401', async () => {
    const ctx = await pwRequest.newContext()
    const res = await ctx.post(`${API_URL}/jugadores`, {
      data: { nickname: unico('e2e'), rol: 'Top' },
    })
    expect(res.status()).toBe(401)
    await ctx.dispose()
  })

  test('DELETE sin sesión → 401', async () => {
    const ctx = await pwRequest.newContext()
    const res = await ctx.delete(`${API_URL}/jugadores/999999`)
    expect(res.status()).toBe(401)
    await ctx.dispose()
  })

  test('POST con sesión pero sin header CSRF → 403', async () => {
    const ctx = await pwRequest.newContext()
    const login = await ctx.post(`${API_URL}/auth/login`, {
      data: { username: ADMIN_USER, password: ADMIN_PASS },
    })
    expect(login.ok()).toBeTruthy()

    const res = await ctx.post(`${API_URL}/jugadores`, {
      data: { nickname: unico('e2e'), rol: 'Top' },
    })
    expect(res.status()).toBe(403)
    await ctx.dispose()
  })

  test('POST con CSRF inválido → 403', async () => {
    const ctx = await pwRequest.newContext()
    const login = await ctx.post(`${API_URL}/auth/login`, {
      data: { username: ADMIN_USER, password: ADMIN_PASS },
    })
    expect(login.ok()).toBeTruthy()

    const res = await ctx.post(`${API_URL}/jugadores`, {
      data: { nickname: unico('e2e'), rol: 'Top' },
      headers: { 'x-csrf-token': 'token-invalido' },
    })
    expect(res.status()).toBe(403)
    await ctx.dispose()
  })

  test('POST con sesión y CSRF válido → 201', async () => {
    const ctx = await pwRequest.newContext()
    const login = await ctx.post(`${API_URL}/auth/login`, {
      data: { username: ADMIN_USER, password: ADMIN_PASS },
    })
    expect(login.ok()).toBeTruthy()
    const { csrfToken } = await login.json()

    const nick = unico('e2e')
    const res = await ctx.post(`${API_URL}/jugadores`, {
      data: { nickname: nick, rol: 'Top' },
      headers: { 'x-csrf-token': csrfToken },
    })
    expect(res.status()).toBe(201)
    const jugador = await res.json()
    expect(jugador.nickname).toBe(nick)

    const del = await ctx.delete(`${API_URL}/jugadores/${jugador.id}`, {
      headers: { 'x-csrf-token': csrfToken },
    })
    expect(del.status()).toBe(204)
    await ctx.dispose()
  })
})
