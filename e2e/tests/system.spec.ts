import { test, expect, compose, layout, ready } from './fixtures';

test('the shell shows real API data and recovers from a database outage @restart', async ({ page }) => {
  await page.goto('/');
  const data = await (await page.request.get('/api/v1/system/info')).json();
  await expect(page).toHaveTitle(data.name);
  await expect(page.getByRole('status')).toContainText(`${data.name} · versión ${data.version}`);
  await layout(page);
  compose('stop', 'db');
  try {
    const error = page.getByRole('alert').filter({ hasText: 'No se pudo obtener el estado del servidor' });
    await expect(error).toBeVisible({ timeout: 20_000 });
    await layout(page);
  } finally { compose('start', 'db'); }
  await ready(page);
  await expect(page.getByText('Servidor conectado', { exact: true })).toBeVisible({ timeout: 20_000 });
});

test('unknown routes reach the SPA not-found page, unknown API routes do not', async ({ page }) => {
  await page.goto('/no/existe');
  await expect(page.getByRole('main')).toContainText('no existe');
  const api = await page.request.get('/api/no/existe');
  expect(api.status()).toBe(401);
  expect(api.headers()['content-type']).toContain('application/problem+json');
});
