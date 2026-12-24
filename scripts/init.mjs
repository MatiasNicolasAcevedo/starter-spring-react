// Convierte una copia recién creada de la plantilla en una aplicación con nombre propio. Se usa una sola vez.
//   npm run init -- --name "Agenda Demo" --slug agenda-demo --package org.demo.agenda [--holder "Titular"]
// No instala, no usa red ni toca GitHub. Exige Git limpio, así que `git restore . && git clean -fd` lo deshace.
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { ROOT, capture, main } from './lib.mjs';

const TEMPLATE_PACKAGE = 'com.example.starter';
const TEMPLATE_REPOSITORY = /starter-spring-react(\.git)?$/;
const usage = 'Uso: npm run init -- --name "Agenda Demo" --slug agenda-demo --package org.demo.agenda [--holder "Titular"]';

function identity() {
  const { values } = parseArgs({
    options: { name: { type: 'string' }, slug: { type: 'string' }, package: { type: 'string' }, holder: { type: 'string' } },
  });
  if (!/^[\p{L}\p{N}][\p{L}\p{N} ._-]{0,59}$/u.test(values.name ?? '')) throw new Error(`Nombre inválido.\n${usage}`);
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(values.slug ?? '')) throw new Error(`Slug inválido.\n${usage}`);
  if (!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(values.package ?? '')) throw new Error(`Paquete inválido.\n${usage}`);
  if (values.holder && !/^[\p{L}\p{N}][\p{L}\p{N} .,_-]{0,99}$/u.test(values.holder)) throw new Error(`Titular inválido.\n${usage}`);
  return values;
}

/** Spotless exige imports ordenados y el paquete nuevo cambia el orden alfabético de cada bloque. */
export function sortImports(source) {
  return source.replace(/(?:^import .+;\n)+/gm, block => {
    const key = line => line.replace(/^import (static )?/, '').replace(/;$/, '');
    const lines = block.trimEnd().split('\n').sort((a, b) => (key(a) < key(b) ? -1 : 1));
    return `${lines.join('\n')}\n`;
  });
}

main(async () => {
  const app = identity();
  if (!existsSync(join(ROOT, 'server/src/main/java/com/example/starter'))) throw new Error('Esta copia ya fue inicializada.');
  if (TEMPLATE_REPOSITORY.test(capture('git', ['remote', 'get-url', 'origin']) ?? '')) {
    throw new Error('Este es el repositorio de la plantilla. Crear antes un repositorio propio con «Use this template».');
  }
  if (capture('git', ['status', '--porcelain']) !== '') throw new Error('Hace falta un repositorio Git sin cambios pendientes.');

  const packagePath = app.package.replaceAll('.', '/');
  const group = app.package.slice(0, app.package.lastIndexOf('.'));
  const text = value => join(ROOT, value);
  for (const file of capture('git', ['ls-files']).split('\n')) {
    if (!/\.(java|xml|ya?ml|json|properties|md|toml)$/.test(file) || file.startsWith('scripts/')) continue;
    const before = readFileSync(text(file), 'utf8');
    let after = before
      .replaceAll(TEMPLATE_PACKAGE, app.package)
      .replaceAll('com/example/starter', packagePath)
      .replace('<groupId>com.example</groupId>', `<groupId>${group}</groupId>`)
      .replace(/\bstarter-(server|client)\b/g, `${app.slug}-$1`)
      .replace(/\bmi-app\b/g, app.slug)
      .replace('<name>Starter Server</name>', `<name>${app.name} Server</name>`)
      .replace(/^(\s*"?name"?: )"Starter"/m, `$1"${app.name}"`);
    if (file.endsWith('.java')) after = sortImports(after);
    if (after !== before) writeFileSync(text(file), after);
    const target = file.replace('/com/example/starter/', `/${packagePath}/`);
    if (target !== file) {
      mkdirSync(dirname(text(target)), { recursive: true });
      renameSync(text(file), text(target));
    }
  }
  for (const root of ['server/src/main/java', 'server/src/test/java']) {
    rmSync(text(`${root}/com/example/starter`), { recursive: true, force: true });
    if (!packagePath.startsWith('com/example/')) rmSync(text(`${root}/com/example`), { recursive: true, force: true });
  }
  if (app.holder) {
    const license = readFileSync(text('LICENSE'), 'utf8');
    writeFileSync(text('LICENSE'), license.replace(/^(Copyright \(c\) \d+ ).+$/m, `$1${app.holder}`));
  }
  // La aplicación empieza con su propio contexto y plan; el historial de la plantilla no le pertenece.
  for (const [template, target] of [['project-context', 'PROJECT_CONTEXT'], ['plan', 'docs/PLAN'], ['readme', 'README']]) {
    const content = readFileSync(text(`docs/templates/${template}.md`), 'utf8');
    writeFileSync(text(`${target}.md`), content.replaceAll('{{name}}', app.name));
  }
  for (const file of ['docs/templates/readme.md', 'docs/templates/plan.md', 'scripts/init.mjs', 'scripts/init.test.mjs']) rmSync(text(file));
  const manifest = JSON.parse(readFileSync(text('package.json'), 'utf8'));
  delete manifest.scripts.init;
  writeFileSync(text('package.json'), `${JSON.stringify({ ...manifest, name: app.slug }, null, 2)}\n`);

  console.log(`Listo: ${app.name} (${app.package}). Siguiente:
  1. npm run check -- all          comprueba que todo compila y pasa con el nombre nuevo
  2. docker compose up --build     abre http://localhost:8080
  3. Completar PROJECT_CONTEXT.md y pedirle al agente la primera spec.`);
});
