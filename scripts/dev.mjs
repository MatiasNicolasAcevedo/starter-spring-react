// Desarrollo con recarga en caliente en http://localhost:5173, con login ficticio y sin credenciales.
//   npm run dev                   Vite + backend, base e identidad en Docker (repetir para reconstruir el backend)
//   npm run dev -- --ide          igual, pero el backend lo corrés vos en el puerto 8081 con el perfil `local`
//   npm run dev -- --down         detiene los contenedores y conserva los datos
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseEnv } from 'node:util';
import { ROOT, installDependencies, main, mustRun, run } from './lib.mjs';

main(async () => {
  const args = process.argv.slice(2);
  if (args.includes('--down')) return (await run('docker', ['compose', 'down'])).code;
  const ide = args.includes('--ide');
  const env = { APP_PUBLIC_URL: 'http://localhost:5173' };
  await installDependencies('client');
  await mustRun('docker', ['compose', 'up', '--detach', '--build', '--wait', ...(ide ? ['db', 'oidc'] : [])], { env });
  if (ide) console.log('Backend: perfil `local` desde el IDE, o en server/: ./mvnw spring-boot:run -Dspring-boot.run.profiles=local');
  // Compose lee el puerto del entorno o de .env; Vite tiene que apuntar al mismo. No se usa ningún otro valor de ese archivo.
  const file = join(ROOT, '.env');
  const port = process.env.APP_PORT ?? (existsSync(file) ? parseEnv(readFileSync(file, 'utf8')).APP_PORT : undefined) ?? 8080;
  const api = ide ? 'http://localhost:8081' : `http://localhost:${port}`;
  return (await run('npm', ['run', 'dev'], { cwd: join(ROOT, 'client'), env: { API_TARGET: api } })).code;
});
