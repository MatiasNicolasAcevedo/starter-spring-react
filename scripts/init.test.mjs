// Crea una aplicación desde una copia de los archivos actuales y comprueba que no queden rastros de la plantilla.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { ROOT } from './lib.mjs';

const args = ['scripts/init.mjs', '--name', 'Agenda Demo', '--slug', 'agenda-demo', '--package', 'org.demo.agenda', '--holder', 'Equipo Demo'];
const git = (cwd, ...rest) => execFileSync('git', ['-c', 'user.name=demo', '-c', 'user.email=demo@example.com', ...rest], { cwd, encoding: 'utf8' });

test('init renombra toda la copia una sola vez y nunca sobre la plantilla', t => {
  const copy = mkdtempSync(join(tmpdir(), 'app-init-'));
  t.after(() => rmSync(copy, { recursive: true, force: true }));
  for (const file of git(ROOT, 'ls-files', '--cached', '--others', '--exclude-standard').trim().split('\n')) {
    if (!existsSync(join(ROOT, file))) continue;
    mkdirSync(dirname(join(copy, file)), { recursive: true });
    copyFileSync(join(ROOT, file), join(copy, file));
  }
  const init = () => spawnSync(process.execPath, args, { cwd: copy, encoding: 'utf8' });
  git(copy, 'init', '-q');
  git(copy, 'add', '--all');
  git(copy, 'commit', '-qm', 'copy');
  git(copy, 'remote', 'add', 'origin', 'https://example.com/demo/starter-spring-react.git');
  assert.match(init().stderr, /repositorio de la plantilla/);
  git(copy, 'remote', 'set-url', 'origin', 'https://example.com/demo/agenda-demo.git');

  const result = init();
  assert.equal(result.status, 0, result.stderr);
  git(copy, 'add', '--all');
  const leftovers = spawnSync('git', ['grep', '-nE', 'com[./]example|starter-(server|client)|mi-app|"Starter"|Starter Server'], { cwd: copy, encoding: 'utf8' });
  assert.equal(leftovers.stdout, '');
  assert.ok(existsSync(join(copy, 'server/src/main/java/org/demo/agenda/ServerApplication.java')));
  assert.match(readFileSync(join(copy, 'LICENSE'), 'utf8'), /Equipo Demo/);
  assert.match(readFileSync(join(copy, 'README.md'), 'utf8'), /^# Agenda Demo/);
  const docs = spawnSync(process.execPath, ['scripts/docs-check.mjs'], { cwd: copy, encoding: 'utf8' });
  assert.equal(docs.status, 0, docs.stderr);
  assert.ok(!existsSync(join(copy, 'scripts/init.mjs')));
});
