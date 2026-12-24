// Utilidades compartidas por los comandos de la raíz. Solo Node: funcionan igual en PowerShell, Bash y CI.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const windows = process.platform === 'win32';

/** Resuelve al código de salida; con `quiet`, junta la salida y la devuelve en `output`. */
export function run(command, args, { cwd = ROOT, env = {}, quiet = false, detached = false } = {}) {
  return new Promise(done => {
    // npm, npx y mvnw son archivos .cmd en Windows: solo arrancan con shell y ahí los espacios se protegen a mano.
    const shell = windows && /^(npm|npx|mvnw\.cmd)$/.test(command);
    const safe = shell ? args.map(arg => (/[\s|&<>^"]/.test(arg) ? `"${arg.replaceAll('"', '')}"` : arg)) : args;
    const child = spawn(command, safe, { cwd, env: { ...process.env, ...env }, shell, detached, stdio: quiet ? 'pipe' : 'inherit' });
    let output = '';
    child.stdout?.on('data', chunk => { output += chunk; });
    child.stderr?.on('data', chunk => { output += chunk; });
    child.on('error', error => done({ code: 1, output: `${output}${error.message}\n` }));
    child.on('close', code => done({ code: code ?? 1, output }));
  });
}

export function capture(command, args, cwd = ROOT) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8' });
  return result.status === 0 ? result.stdout.trim() : null;
}

export async function mustRun(command, args, options) {
  const { code, output } = await run(command, args, options);
  if (code !== 0) {
    if (output) console.error(output);
    throw new Error(`Falló: ${command} ${args.join(' ')} (exit ${code})`);
  }
}

export async function installDependencies(directory) {
  if (!existsSync(join(ROOT, directory, 'node_modules'))) {
    await mustRun('npm', ['ci', '--no-audit', '--no-fund'], { cwd: join(ROOT, directory) });
  }
}

export function main(action) {
  // exitCode y no exit(): deja terminar de escribir la salida cuando va a un archivo o a otro proceso.
  action().then(code => { process.exitCode = code ?? 0; }, error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
