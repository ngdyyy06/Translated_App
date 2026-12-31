import fs from 'node:fs';
import path from 'node:path';
import { parseEnv } from 'node:util';
import { spawnSync } from 'node:child_process';
import { inspectToolchain, reportIssues, projectRoot } from './toolchain.mjs';

const issues = inspectToolchain();
reportIssues(issues);
if (issues.length) process.exitCode = 1;
else {
  function node(args, env = process.env) {
    const result = spawnSync(process.execPath, args, { cwd: projectRoot, env, windowsHide: true, stdio: 'inherit' });
    if (result.error || result.status !== 0) throw new Error('Verification step failed; see the command output above.');
  }
  let started = false;
  try {
    node(['node_modules/typescript/bin/tsc', '--project', 'apps/api/tsconfig.json']);
    const unitTests = fs.readdirSync(path.join(projectRoot, 'apps/api/test/unit')).filter(file => file.endsWith('.test.mjs'));
    node(['--experimental-strip-types', '--test', ...unitTests.map(file => `apps/api/test/unit/${file}`)]);
    node(['scripts/local-postgres.mjs', 'start']);
    started = true;
    const env = parseEnv(fs.readFileSync(path.join(projectRoot, '.env'), 'utf8'));
    const state = JSON.parse(fs.readFileSync(path.join(projectRoot, '.local/postgres/state.json'), 'utf8'));
    const url = new URL(env.DATABASE_URL);
    const inheritedUrl = process.env.DATABASE_URL;
    if (url.hostname !== '127.0.0.1' || url.port !== String(state.port) ||
        decodeURIComponent(url.username) !== state.user || decodeURIComponent(url.password) !== state.password ||
        decodeURIComponent(url.pathname) !== `/${state.database}` || (inheritedUrl && inheritedUrl !== env.DATABASE_URL)) {
      throw new Error('Local verification requires the owned local database in .env; existing configuration was preserved.');
    }
    node(['scripts/local-postgres.mjs', 'check']);
    node(['apps/api/dist/database/check.js']);
    node(['--test', 'apps/api/test/e2e/health.test.mjs'], { ...process.env, RUN_DATABASE_SMOKE: '1' });
    console.log('Local backend verification: OK');
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Local verification failed.');
    process.exitCode = 1;
  } finally {
    if (started) {
      try { node(['scripts/local-postgres.mjs', 'stop']); }
      catch { console.error('Check the owned local PostgreSQL status; stop was not confirmed.'); process.exitCode = 1; }
    }
  }
}
