#!/usr/bin/env node
/**
 * Escáner de secretos en árbol de trabajo + historial git (git log --all -p).
 * Excluye node_modules, .git, binarios, PDFs, .env.example y este mismo script.
 * Sale con código != 0 si detecta un secreto real.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IGNORED_DIRS = new Set(['node_modules', '.git']);
const BINARY_EXTS = new Set([
  '.avif', '.webp', '.jpg', '.jpeg', '.png', '.gif', '.ico',
  '.woff', '.woff2', '.ttf', '.otf', '.eot',
  '.pdf', '.zip', '.gz', '.tar', '.mp4', '.mp3', '.wasm', '.map',
]);
const SKIP_FILES = new Set([
  '.env.example',
  'bun.lock',
  'package-lock.json',
  path.normalize('scripts/secret-scan.mjs'),
]);

const SECRET_RULES = [
  { name: 'Google API key', re: /AIza[0-9A-Za-z_-]{35}/ },
  { name: 'API key prefix sk-', re: /\bsk-(?:proj-|ant-|live-)?[A-Za-z0-9_-]{20,}/ },
  { name: 'GitHub classic token', re: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/ },
  { name: 'GitHub fine-grained token', re: /\bgithub_pat_[A-Za-z0-9_]{22,}\b/ },
  { name: 'Private key block', re: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----/ },
  { name: 'AWS access key ID', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Slack token', re: /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/ },
  { name: 'JWT literal token', re: /\beyJ[A-Za-z0-9_-]{20,}\.eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\b/ },
];

const findings = [];

function scanText(sourceLabel, content) {
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    for (const rule of SECRET_RULES) {
      if (rule.re.test(line)) {
        findings.push(`${sourceLabel}:${i + 1} [${rule.name}]`);
      }
    }
  }
}

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    const relPath = path.normalize(path.relative(ROOT, fullPath));

    if (entry.isDirectory()) {
      walk(fullPath);
      continue;
    }

    if (SKIP_FILES.has(entry.name) || SKIP_FILES.has(relPath)) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (BINARY_EXTS.has(ext)) continue;

    // Ignorar archivos muy grandes de vendor minificado sólo si son binarios; MapLibre JS sí se escanea con límite de 2 MB
    const stat = fs.statSync(fullPath);
    if (stat.size > 2 * 1024 * 1024) continue;

    let buf;
    try {
      buf = fs.readFileSync(fullPath);
    } catch (_err) {
      continue;
    }
    if (buf.includes(0)) continue;

    scanText(`tree:${relPath}`, buf.toString('utf8'));
  }
}

function scanGitHistory() {
  try {
    const inside = execFileSync('git', ['rev-parse', '--is-inside-work-tree'], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (inside !== 'true') return;

    const patch = execFileSync(
      'git',
      ['log', '--all', '-p', '--', '.', ':!*.pdf', ':!*.avif', ':!*.webp', ':!*.jpg', ':!*.png', ':!*.woff2', ':!bun.lock', ':!package-lock.json', ':!.env.example', ':!scripts/secret-scan.mjs'],
      {
        cwd: ROOT,
        encoding: 'utf8',
        maxBuffer: 32 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'ignore'],
      }
    );

    let currentCommit = 'unknown';
    let currentFile = 'unknown';
    const lines = patch.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      if (line.startsWith('commit ')) {
        currentCommit = line.slice(7, 14);
      } else if (line.startsWith('+++ b/')) {
        currentFile = line.slice(6);
      } else if (line.startsWith('+') && !line.startsWith('+++')) {
        const added = line.slice(1);
        for (const rule of SECRET_RULES) {
          if (rule.re.test(added)) {
            findings.push(`git:${currentCommit}:${currentFile} [${rule.name}]`);
          }
        }
      }
    }
  } catch (_err) {
    // Sin git o sin commits aún: omitir historial
  }
}

walk(ROOT);
scanGitHistory();

if (findings.length > 0) {
  process.stderr.write(`secret-scan: ${findings.length} hallazgo(s) detectado(s):\n`);
  for (const item of findings) {
    process.stderr.write(`  - ${item}\n`);
  }
  process.exit(1);
}

process.stdout.write('secret-scan: OK (árbol de trabajo e historial git limpios).\n');
process.exit(0);
