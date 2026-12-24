// Verificación local: lo mismo que corre la CI, en paralelo y solo sobre lo que cambió respecto de main.
//   npm run check                  documentos + las capas tocadas
//   npm run check -- all           todo
//   npm run check -- server        una capa: server | client | docs
//   npm run check -- server "-Dit.test=ReferenceItemIT" "-Djacoco.skip=true"   opciones extra para Maven
import { join } from 'node:path';
import { ROOT, capture, installDependencies, main, run } from './lib.mjs';

const LAYERS = ['docs', 'server', 'client'];

function changedLayers() {
  const base = capture('git', ['merge-base', 'HEAD', 'origin/main']);
  const tracked = base && capture('git', ['diff', '--name-only', base]);
  if (tracked === null) return LAYERS; // Sin base para comparar: verificar todo.
  const files = [...tracked.split('\n'), ...(capture('git', ['ls-files', '--others', '--exclude-standard']) ?? '').split('\n')];
  return LAYERS.filter(layer => layer === 'docs' || files.some(file => file.startsWith(`${layer}/`)));
}

const suites = {
  docs: () => run(process.execPath, ['--test', 'scripts/*.test.mjs'], { quiet: true })
    .then(async tests => tests.code ? tests : run(process.execPath, ['scripts/docs-check.mjs'], { quiet: true })),
  server: async extra => {
    if (!hasJdk21()) return { code: 1, output: 'Hace falta JDK 21 o mayor en el PATH y Docker abierto. Sin JDK, la CI del PR corre estas mismas pruebas.' };
    return run(process.platform === 'win32' ? 'mvnw.cmd' : './mvnw', ['-B', '-ntp', 'verify', ...extra], { cwd: join(ROOT, 'server'), quiet: true });
  },
  client: async () => {
    await installDependencies('client');
    return run('npm', ['run', 'verify'], { cwd: join(ROOT, 'client'), quiet: true });
  },
};

function hasJdk21() {
  return Number(capture('java', ['--version'])?.match(/\d+/)?.[0] ?? 0) >= 21;
}

main(async () => {
  const [first, ...extra] = process.argv.slice(2);
  const selected = !first ? changedLayers() : first === 'all' ? LAYERS : [first];
  if (selected.some(layer => !LAYERS.includes(layer))) throw new Error(`Uso: npm run check -- [all|${LAYERS.join('|')}]`);
  console.log(`check: ${selected.join(', ')}`);
  const codes = await Promise.all(selected.map(async layer => {
    const started = Date.now();
    const { code, output } = await suites[layer](layer === 'server' ? extra : []);
    // El final alcanza: Maven, Vitest y ESLint resumen ahí lo que falló.
    if (code !== 0) console.error(output.trimEnd().split('\n').slice(-60).join('\n'));
    console.log(`${code === 0 ? 'ok   ' : 'FALLÓ'} ${layer} (${Math.round((Date.now() - started) / 1000)} s)`);
    return code;
  }));
  return codes.some(Boolean) ? 1 : 0;
});
