#!/usr/bin/env node
/**
 * Gate de seguridad PreToolUse (fail-closed, siempre sale con código 0).
 * Bloquea patrones críticos: acceso a archivos .env reales, rm -rf, service_role y USING (true).
 */
import fs from 'node:fs';

function respond(decision, reason) {
  const payload = reason ? { decision, reason } : { decision };
  process.stdout.write(`${JSON.stringify(payload)}\n`);
  process.exit(0);
}

try {
  const raw = fs.readFileSync(0, 'utf8');
  if (!raw || !raw.trim()) {
    respond('deny', 'Entrada vacía en safety gate (fail-closed).');
  }

  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object') {
    respond('deny', 'Formato JSON inválido en safety gate (fail-closed).');
  }

  const inputObj = parsed.tool_input ?? parsed.input ?? parsed.args ?? parsed;
  const serialized = typeof inputObj === 'string' ? inputObj : JSON.stringify(inputObj);

  // Detectar acceso a .env real sin bloquear .env.example
  const envTokens = serialized.match(/(?:^|[\s/'"=\\])\.env(?:\.[A-Za-z0-9_-]+)?(?=$|[\s/'"\\,;:])/g) || [];
  const touchesRealEnv = envTokens.some((tok) => {
    const cleaned = tok.replace(/^[\s/'"=\\]+/, '');
    return cleaned === '.env' || (cleaned.startsWith('.env.') && cleaned !== '.env.example');
  });

  if (touchesRealEnv) {
    respond('deny', 'Bloqueado: acceso o modificación de archivo .env real.');
  }

  const checks = [
    {
      pattern: /\brm\s+(?:-[a-zA-Z]*r[a-zA-Z]*f|-[a-zA-Z]*f[a-zA-Z]*r|--recursive\s+--force|--force\s+--recursive|-[a-zA-Z]*r\s+-[a-zA-Z]*f|-[a-zA-Z]*f\s+-[a-zA-Z]*r)\b/i,
      reason: 'Bloqueado: comando destructivo rm -rf detectado.',
    },
    {
      pattern: /\bservice_role\b/i,
      reason: 'Bloqueado: referencia a credencial privilegiada service_role.',
    },
    {
      pattern: /\bUSING\s*\(\s*true\s*\)/i,
      reason: 'Bloqueado: política RLS permisiva USING (true) detectada.',
    },
  ];

  for (const rule of checks) {
    if (rule.pattern.test(serialized)) {
      respond('deny', rule.reason);
    }
  }

  respond('allow');
} catch (_err) {
  respond('deny', 'Error al analizar la solicitud en safety gate (fail-closed).');
}
