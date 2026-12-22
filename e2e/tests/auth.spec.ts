import { randomUUID } from 'node:crypto';
import { test, expect, compose, ready, storedIdentity, login, signIn, label, layout, keyboardActivate, issuer, origin } from './fixtures';

test('login, reload and repeated login keep one stored identity and expose no secrets', async ({ page, identity }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Ingresar', exact: true })).toBeVisible();
  expect((await page.request.get('/api/v1/auth/me')).status()).toBe(401);
  await layout(page);
  const id = await login(page, identity);
  const stored = storedIdentity(identity);
  expect(stored.map(row => row.id)).toEqual([id]);
  await layout(page);
  await page.reload();
  await expect(page.getByText(label(identity), { exact: true })).toBeVisible();
  await page.goto('/oauth2/authorization/google');
  await signIn(page, identity);
  expect(storedIdentity(identity)).toEqual(stored);
  const exposure = await page.evaluate(() => ({
    cookies: document.cookie.split(';').filter(Boolean).map(item => item.trim().split('=')[0]),
    storage: localStorage.length + sessionStorage.length,
  }));
  expect(exposure).toEqual({ cookies: ['XSRF-TOKEN'], storage: 0 });
});

test('logout requires CSRF and kills the old session cookie', async ({ page, context, browser, identity }) => {
  const id = await login(page, identity);
  const old = (await context.cookies()).find(cookie => cookie.name === 'JSESSIONID')!;
  expect(old.httpOnly).toBe(true);
  expect((await page.request.post('/logout')).status()).toBe(403);
  expect((await (await page.request.get('/api/v1/auth/me')).json()).id).toBe(id);
  const logout = page.waitForResponse(response => new URL(response.url()).pathname === '/logout');
  await keyboardActivate(page, 'button', 'Cerrar sesión');
  expect((await logout).status()).toBe(204);
  await expect(page).toHaveURL(`${origin}/login`);
  await expect(page.getByText(label(identity), { exact: true })).toHaveCount(0);
  const stale = await browser.newContext({ baseURL: origin });
  try {
    await stale.addCookies([old]);
    expect((await stale.request.get('/api/v1/auth/me')).status()).toBe(401);
  } finally { await stale.close(); }
  await layout(page);
});

test('cancelled or orphan callbacks show only the fixed error and allow a retry', async ({ page, identity }) => {
  const start = await page.request.get('/oauth2/authorization/google', { maxRedirects: 0 });
  const authorization = new URL(start.headers().location);
  expect(authorization.origin + authorization.pathname).toBe(`${issuer}/authorize`);
  expect(authorization.searchParams.get('redirect_uri')).toBe(`${origin}/login/oauth2/code/google`);
  const state = authorization.searchParams.get('state')!;
  for (const query of [
    { state, error: 'access_denied', error_description: 'UNTRUSTED_DESCRIPTION' },
    { state: 'orphan', code: 'orphan', error_description: 'UNTRUSTED_DESCRIPTION' },
  ]) {
    await page.goto(`/login/oauth2/code/google?${new URLSearchParams(query)}`);
    await expect(page).toHaveURL(`${origin}/login?error=authentication`);
    await expect(page.getByRole('alert')).toContainText('El ingreso con Google se canceló o no se pudo completar.');
    await expect(page.getByText('UNTRUSTED_DESCRIPTION')).toHaveCount(0);
    expect((await page.request.get('/api/v1/auth/me')).status()).toBe(401);
  }
  expect(storedIdentity(identity)).toEqual([]);
  await layout(page);
  await keyboardActivate(page, 'link', 'Reintentar');
  await signIn(page, identity);
});

test('a backend restart expires the session once; another identity replaces the old one @restart', async ({ page, identity }) => {
  const first = await login(page, identity);
  compose('restart', 'app');
  await ready(page);
  let navigations = 0;
  page.on('request', request => { if (request.isNavigationRequest()) navigations++; });
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })));
  await expect(page.getByRole('alert')).toContainText('La sesión terminó. Volvé a ingresar.');
  await expect(page.getByText(label(identity), { exact: true })).toHaveCount(0);
  expect(navigations).toBe(0);
  const second = randomUUID();
  expect(await login(page, second)).not.toBe(first);
  await expect(page.getByText(label(identity), { exact: true })).toHaveCount(0);
});
