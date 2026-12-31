import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
const result = spawnSync('git', [
  '-c', `safe.directory=${root.replaceAll('\\', '/').replace(/\/$/, '')}`,
  ...(args.length ? args : ['status', '--short', '--branch']),
], { cwd: root, stdio: 'inherit', windowsHide: true });
if (result.error) console.error('Git could not be started. Check the Git installation and execution permissions.');
process.exitCode = result.status ?? 1;
