import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import net from 'node:net';

const root = fileURLToPath(new URL('../', import.meta.url));
const local = path.join(root, '.local', 'postgres');
const data = path.join(local, 'data');
const stateFile = path.join(local, 'state.json');
const command = process.argv[2];
const port = 15432;
const user = 'translated_app_local';
const database = 'translated_app_local';
const bin = process.env.POSTGRES_BIN;
const executable = name => bin ? path.join(bin, name + (process.platform === 'win32' ? '.exe' : '')) : name;

function run(name, args, password, allowFailure = false) {
  const detachedOutput = name === 'pg_ctl' && args.includes('start')
    ? fs.openSync(path.join(local, 'pg_ctl-output.log'), 'a', 0o600) : undefined;
  let result;
  try {
    result = spawnSync(executable(name), args, {
      windowsHide: true, encoding: 'utf8', timeout: 20000,
      stdio: detachedOutput === undefined ? 'pipe' : ['ignore', detachedOutput, detachedOutput],
      env: { ...process.env, PGPASSWORD: password ?? '', PGCONNECT_TIMEOUT: '3', PSQL_HISTORY: '' },
    });
  } finally {
    if (detachedOutput !== undefined) fs.closeSync(detachedOutput);
  }
  if (!allowFailure && (result.error || result.status !== 0)) {
    if (fs.existsSync(local)) fs.writeFileSync(path.join(local, `${name}-error.log`), result.stderr ?? '', { mode: 0o600 });
    throw new Error(`${name} failed. Check tool availability, permissions and private .local/postgres logs.`);
  }
  return result;
}

function readState() {
  const state = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
  if (state.owner !== 'translated-app-local-v1' || state.port !== port || state.data !== data ||
      state.user !== user || state.database !== database || typeof state.password !== 'string') {
    throw new Error('Local PostgreSQL ownership/configuration mismatch. No changes made.');
  }
  return state;
}

async function assertFreePort() {
  await new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', () => reject(new Error('Local port 15432 is unavailable. Existing service left unchanged.')));
    server.listen(port, '127.0.0.1', () => server.close(resolve));
  });
}

function check(state) {
  const result = run('psql', ['-X', '-w', '-h', '127.0.0.1', '-p', String(port), '-U', user, '-d', database,
    '-A', '-t', '-c', "SELECT current_setting('server_encoding'), 1"], state.password);
  if (result.stdout.trim() !== 'UTF8|1') throw new Error('Local PostgreSQL UTF-8/query verification failed.');
  console.log('Local PostgreSQL SQL/UTF-8 check: OK (127.0.0.1:15432).');
}

try {
  if (!['start', 'stop', 'check'].includes(command)) throw new Error('Usage: node scripts/local-postgres.mjs start|stop|check');
  if (command === 'start') {
    let state;
    if (fs.existsSync(stateFile)) {
      state = readState();
    } else {
      if (fs.existsSync(local)) throw new Error('Unowned or incomplete .local/postgres exists; inspect it without deleting existing data.');
      await assertFreePort();
      execFileSync(executable('initdb'), ['--version'], { windowsHide: true, stdio: 'pipe', timeout: 5000 });
      fs.mkdirSync(local, { recursive: true });
      state = { owner: 'translated-app-local-v1', data, port, user, database, password: randomBytes(24).toString('base64url') };
      const passwordFile = path.join(local, 'init-password');
      fs.writeFileSync(passwordFile, state.password, { flag: 'wx', mode: 0o600 });
      try {
        run('initdb', ['-D', data, '-U', user, '--pwfile', passwordFile, '-A', 'scram-sha-256', '-E', 'UTF8', '--locale=C']);
        fs.writeFileSync(stateFile, JSON.stringify(state), { flag: 'wx', mode: 0o600 });
      } finally { fs.unlinkSync(passwordFile); }
    }
    if (run('pg_ctl', ['-D', data, 'status'], undefined, true).status !== 0) {
      await assertFreePort();
      run('pg_ctl', ['-D', data, '-l', path.join(local, 'server.log'), '-o', `-h 127.0.0.1 -p ${port} -c timezone=UTC`, '-w', '-t', '10', 'start']);
    }
    const connection = ['-X', '-w', '-h', '127.0.0.1', '-p', String(port), '-U', user];
    const exists = run('psql', [...connection, '-d', 'postgres', '-A', '-t', '-c', `SELECT 1 FROM pg_database WHERE datname = '${database}'`], state.password);
    if (exists.stdout.trim() !== '1') {
      run('createdb', ['-w', '-h', '127.0.0.1', '-p', String(port), '-U', user, '--encoding=UTF8', database], state.password);
    }
    const envFile = path.join(root, '.env');
    if (!fs.existsSync(envFile)) {
      const env = fs.readFileSync(path.join(root, '.env.example'), 'utf8').replace(/^DATABASE_URL=.*$/m,
        `DATABASE_URL=postgresql://${user}:${state.password}@127.0.0.1:${port}/${database}`);
      fs.writeFileSync(envFile, env, { flag: 'wx', mode: 0o600 });
      console.log('Private .env created for the dedicated local database. Credentials are not printed.');
    } else { console.log('Existing .env preserved.'); }
    check(state);
  } else {
    if (!fs.existsSync(stateFile)) throw new Error('No owned local PostgreSQL cluster; existing services left unchanged.');
    const state = readState();
    if (command === 'check') check(state);
    else {
      const status = run('pg_ctl', ['-D', data, 'status'], undefined, true);
      if (status.status === 0) run('pg_ctl', ['-D', data, '-w', '-t', '10', '-m', 'fast', 'stop']);
      else if (status.status !== 3) throw new Error('Cannot verify owned PostgreSQL status; no stop attempted.');
      console.log('Owned local PostgreSQL stopped or already stopped; data preserved.');
    }
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Local PostgreSQL operation failed.');
  process.exitCode = 1;
}
