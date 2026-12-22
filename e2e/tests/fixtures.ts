import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { test as base, expect, type Page } from '@playwright/test';

export const origin = process.env.E2E_ORIGIN!;
export const issuer = process.env.E2E_ISSUER!;

/** Operates the isolated Compose project that scripts/e2e.mjs created for this run. */
export function compose(...args: string[]): string {
  return execFileSync('docker', ['compose', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
}

/** Rows stored for a fictitious identity: proves persistence without trusting the API under test. */
export function storedIdentity(identity: string): { id: string; createdAt: string }[] {
  expect(identity).toMatch(/^[a-f0-9-]{36}$/);
  const rows = compose('exec', '-T', 'db', 'psql', '-U', 'app', '-d', 'app', '-Atc',
    `SELECT json_build_object('id', id, 'createdAt', created_at) FROM app_user WHERE subject = '${identity}'`);
  return rows ? rows.split('\n').map(row => JSON.parse(row)) : [];
}

export async function ready(page: Page) {
  await expect.poll(async () => {
    try { return (await page.request.get('/actuator/health/readiness', { timeout: 3000 })).status(); }
    catch { return 0; }
  }, { timeout: 60_000 }).toBe(200);
}

/** Every case gets its own fictitious person, so cases never share data. */
export const test = base.extend<{ identity: string }>({
  // eslint-disable-next-line no-empty-pattern
  identity: async ({}, use) => use(randomUUID()),
});
export { expect };

export const label = (identity: string) => `Persona ${identity.slice(0, 8)}`;

export async function keyboardActivate(page: Page, role: 'link' | 'button', name: string) {
  const target = page.getByRole(role, { name, exact: true });
  await expect(target).toBeEnabled();
  // Reach the control through tab order: focus() would hide a keyboard trap.
  for (let index = 0; index < 24; index++) {
    await page.keyboard.press('Tab');
    if (await target.evaluate(element => element === document.activeElement)) break;
  }
  await expect(target).toBeFocused();
  await page.keyboard.press('Enter');
}

export async function layout(page: Page) {
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'No horizontal overflow').toBe(true);
}

/** Completes the provider's own form: real authorize, callback, token exchange and session. */
export async function signIn(page: Page, identity: string) {
  await page.getByPlaceholder('Enter any user/subject').fill(identity);
  await page.locator('textarea[name="claims"]').fill(JSON.stringify({
    name: label(identity), email: `${identity}@example.invalid`, email_verified: true,
  }));
  await page.getByRole('button', { name: 'Sign-in', exact: true }).click();
  await expect(page).toHaveURL(`${origin}/`);
  await expect(page.getByRole('button', { name: 'Cerrar sesión', exact: true })).toBeEnabled();
  await expect(page.getByText(label(identity), { exact: true })).toBeVisible();
}

export async function login(page: Page, identity: string): Promise<string> {
  await page.goto('/login');
  await keyboardActivate(page, 'link', 'Continuar con Google');
  await signIn(page, identity);
  const me = await page.request.get('/api/v1/auth/me');
  expect(me.status()).toBe(200);
  const user = await me.json();
  expect(user).toEqual({ id: expect.any(String), displayName: label(identity), email: `${identity}@example.invalid`, emailVerified: true });
  return user.id;
}
