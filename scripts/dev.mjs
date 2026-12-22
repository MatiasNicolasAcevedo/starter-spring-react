// Desarrollo con recarga en caliente en http://localhost:5173, con login ficticio y sin credenciales.
//   npm run dev                   Vite + backend, base e identidad en Docker (repetir para reconstruir el backend)
//   npm run dev -- --ide          igual, pero el backend lo corrés vos en el puerto 8081 con el perfil `local`
//   npm run dev -- --down         detiene los contenedores y conserva los datos
import { join } from 'node:path';
import { ROOT, installDependencies, main, mustRun, run } from './lib.mjs';

main(async () => {
  const args = process.argv.slice(2);
  if (args.includes('--down')) return (await run('docker', ['compose', 'down'])).code;
  const ide = args.includes('--ide');
  const env = { APP_PUBLIC_URL: 'http://localhost:5173' };
  await installDependencies('client');
  await mustRun('docker', ['compose', 'up', '--detach', '--build', '--wait', ...(ide ? ['db', 'oidc'] : [])], { env });
  if (ide) console.log('Backend: perfil `local` desde el IDE, o en server/: ./mvnw spring-boot:run -Dspring-boot.run.profiles=local');
  const api = ide ? 'http://localhost:8081' : `http://localhost:${process.env.APP_PORT ?? 8080}`;
  return (await run('npm', ['run', 'dev'], { cwd: join(ROOT, 'client'), env: { API_TARGET: api } })).code;
});
