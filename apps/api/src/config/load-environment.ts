import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { fileURLToPath } from 'node:url';
import { parseEnvironment } from './environment.js';

export function loadEnvironment() {
  const envFile = fileURLToPath(new URL('../../../../.env', import.meta.url));
  if (existsSync(envFile)) loadEnvFile(envFile);
  return parseEnvironment(process.env);
}
