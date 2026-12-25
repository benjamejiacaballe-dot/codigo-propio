#!/usr/bin/env node
/**
 * Gate de cierre (Stop hook). Ejecuta `npm run check` y `node scripts/secret-scan.mjs`.
 * Responde JSON compatible con hooks de Antigravity y sale con código 0.
 */
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function respond(decision, reason) {
  const payload = reason ? { decision, reason } : { decision };
  process.stdout.write(`${JSON.stringify(payload)}\n`);
  process.exit(0);
}

const failures = [];

try {
  execFileSync('npm', ['run', 'check'], {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
    encoding: 'utf8',
  });
} catch (err) {
  const detail = String(err.stderr || err.stdout || err.message || 'fallo desconocido').trim().slice(0, 400);
  failures.push(`npm run check falló: ${detail}`);
}

try {
  execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'secret-scan.mjs')], {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
    encoding: 'utf8',
  });
} catch (err) {
  const detail = String(err.stderr || err.stdout || err.message || 'secreto detectado').trim().slice(0, 400);
  failures.push(`secret-scan falló: ${detail}`);
}

if (failures.length > 0) {
  respond('continue', failures.join(' | '));
}

respond('allow');
