// Comprueba en segundos lo que se rompe solo: enlaces, tamaño de AGENTS, skills duplicadas y versiones repetidas.
//   node scripts/docs-check.mjs          verifica
//   node scripts/docs-check.mjs --sync   copia .agents/skills (fuente) a .claude/skills
import { cpSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ROOT, capture, main } from './lib.mjs';

const SOURCE = '.agents/skills/';
const MIRROR = '.claude/skills/';
const AGENTS_MAX_LINES = 100;

main(async () => {
  if (process.argv.includes('--sync')) {
    rmSync(join(ROOT, MIRROR), { recursive: true, force: true });
    cpSync(join(ROOT, SOURCE), join(ROOT, MIRROR), { recursive: true });
  }
  const files = capture('git', ['ls-files', '--cached', '--others', '--exclude-standard']).split('\n')
    .filter(file => existsSync(join(ROOT, file)));
  const read = file => readFileSync(join(ROOT, file), 'utf8');
  const problems = [];

  for (const file of files.filter(name => name.endsWith('.md') && !name.startsWith('docs/templates/'))) {
    const prose = read(file).replace(/```[\s\S]*?```/g, '');
    for (const [, target] of prose.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      if (!existsSync(join(ROOT, dirname(file), decodeURI(target.split('#')[0])))) problems.push(`${file}: enlace roto a ${target}`);
    }
  }
  for (const file of files.filter(name => name.endsWith('AGENTS.md'))) {
    if (read(file).split('\n').length > AGENTS_MAX_LINES) problems.push(`${file}: más de ${AGENTS_MAX_LINES} líneas; se carga entero en cada sesión`);
    const claude = file.replace('AGENTS.md', 'CLAUDE.md');
    if (!existsSync(join(ROOT, claude)) || read(claude).trim() !== '@AGENTS.md') problems.push(`${claude}: debe contener solo @AGENTS.md`);
  }

  const relative = prefix => files.filter(name => name.startsWith(prefix)).map(name => name.slice(prefix.length));
  const skills = new Set([...relative(SOURCE), ...relative(MIRROR)]);
  for (const name of skills) {
    const both = [SOURCE, MIRROR].every(prefix => existsSync(join(ROOT, prefix, name)));
    if (!both || read(SOURCE + name) !== read(MIRROR + name)) problems.push(`Skill ${name} distinta entre agentes: node scripts/docs-check.mjs --sync`);
  }

  const testcontainers = files.find(name => name.endsWith('/TestcontainersConfiguration.java'));
  const used = read(testcontainers).match(/postgres:[\d.]+/)?.[0];
  if (!read('compose.yaml').includes(`image: ${used}\n`)) problems.push(`PostgreSQL distinto entre compose.yaml y las pruebas (${used})`);

  for (const problem of problems) console.error(`- ${problem}`);
  console.log(problems.length ? `docs-check: ${problems.length} problema(s)` : 'docs-check: ok');
  return problems.length ? 1 : 0;
});
