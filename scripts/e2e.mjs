// E2E con Playwright contra la imagen real de la aplicación, en un proyecto Compose propio que siempre se limpia.
//   npm run e2e                               suite completa
//   npm run e2e -- --grep "logout"            solo lo afectado (acepta cualquier opción de Playwright)
//   npm run e2e -- --keep --grep "logout"     deja el stack levantado para repetir rápido
import { join } from 'node:path';
import { ROOT, installDependencies, main, mustRun, run } from './lib.mjs';

main(async () => {
  const args = process.argv.slice(2);
  const keep = args.includes('--keep');
  const app = process.env.E2E_APP_PORT ?? '18080';
  const oidc = process.env.E2E_OIDC_PORT ?? '18090';
  const env = {
    COMPOSE_PROJECT_NAME: process.env.E2E_PROJECT ?? 'app-e2e',
    COMPOSE_FILE: join(ROOT, 'compose.yaml'),
    // No leer el .env del desarrollador: puede tener Google real u otros puertos.
    COMPOSE_DISABLE_ENV_FILE: '1',
    APP_PORT: app, OIDC_PORT: oidc, DB_PORT: '0',
    APP_PUBLIC_URL: `http://localhost:${app}`, SPRING_PROFILES_ACTIVE: 'local', APP_API_DOCS_ENABLED: 'true',
    POSTGRES_PASSWORD: 'app-e2e-only', GOOGLE_CLIENT_ID: '', GOOGLE_CLIENT_SECRET: '',
    E2E_ORIGIN: `http://localhost:${app}`, E2E_ISSUER: `http://localhost:${oidc}/default`,
  };
  // Una sola limpieza, aunque la pidan a la vez una interrupción y el final normal.
  let cleaning;
  const clean = () => (cleaning ??= keep
    ? Promise.resolve()
    : run('docker', ['compose', 'down', '--volumes', '--timeout', '5'], { env, quiet: true, detached: true }));
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => clean().then(() => process.exit(130)));
  await installDependencies('e2e');
  // No hace nada si el navegador de esta versión ya está instalado.
  if (!process.env.CHROMIUM_PATH) await mustRun('npx', ['playwright', 'install', 'chromium'], { cwd: join(ROOT, 'e2e') });
  try {
    // E2E_SKIP_BUILD usa una imagen app-e2e-app ya construida, para repetir sin esperar el build.
    const build = process.env.E2E_SKIP_BUILD ? ['--no-build'] : ['--build'];
    await mustRun('docker', ['compose', 'up', '--detach', ...build, '--wait', '--wait-timeout', '180'], { env });
    const { code } = await run('npx', ['playwright', 'test', ...args.filter(arg => arg !== '--keep')], { cwd: join(ROOT, 'e2e'), env });
    if (code !== 0) await run('docker', ['compose', 'logs', '--no-color', '--tail', '80', 'app'], { env });
    return code;
  } finally {
    await clean();
  }
});
