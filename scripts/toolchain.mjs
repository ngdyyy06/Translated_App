import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

export const projectRoot = fileURLToPath(new URL('../', import.meta.url));

export function inspectToolchain({ root = projectRoot, requireBuild = false } = {}) {
  const appFile = path.join(root, 'apps', 'api', 'package.json');
  const app = JSON.parse(fs.readFileSync(appFile, 'utf8'));
  const require = createRequire(appFile);
  const issues = [];
  if (Number(process.versions.node.split('.')[0]) !== 26) {
    issues.push({ code: 'NODE_VERSION', message: 'Use the Node.js 26 LTS runtime declared in .nvmrc.' });
  }
  for (const [name, expected] of Object.entries({ ...app.dependencies, ...app.devDependencies })) {
    try {
      let entry;
      try { entry = require.resolve(`${name}/package.json`); }
      catch { entry = require.resolve(name); }
      let directory = path.dirname(entry);
      let actual;
      while (true) {
        const file = path.join(directory, 'package.json');
        if (fs.existsSync(file)) {
          const candidate = JSON.parse(fs.readFileSync(file, 'utf8'));
          if (candidate.name === name) { actual = candidate.version; break; }
        }
        const parent = path.dirname(directory);
        if (parent === directory) break;
        directory = parent;
      }
      if (actual !== expected) issues.push({ code: 'DEPENDENCY_VERSION', message: `${name}: expected ${expected}; reinstall from the project lockfile.` });
    } catch {
      issues.push({ code: 'DEPENDENCY_MISSING', message: `${name} is not installed. Run npm install --ignore-scripts from the project root.` });
    }
  }
  const lockPath = path.join(root, 'package-lock.json');
  if (!fs.existsSync(lockPath)) {
    issues.push({ code: 'LOCKFILE_MISSING', message: 'package-lock.json is missing. A successful first npm install must generate it; do not fabricate it.' });
  } else {
    try {
      const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
      const lockedApp = lock.packages?.['apps/api'];
      for (const group of ['dependencies', 'devDependencies']) {
        if (JSON.stringify(Object.entries(lockedApp?.[group] ?? {}).sort()) !== JSON.stringify(Object.entries(app[group] ?? {}).sort())) {
          issues.push({ code: 'LOCKFILE_STALE', message: 'The workspace manifest and package-lock.json differ. Run npm install and review the lockfile.' });
          break;
        }
      }
    } catch {
      issues.push({ code: 'LOCKFILE_INVALID', message: 'package-lock.json cannot be parsed.' });
    }
  }
  if (requireBuild && !fs.existsSync(path.join(root, 'apps', 'api', 'dist', 'application.js'))) {
    issues.push({ code: 'BUILD_MISSING', message: 'The API has not been built. Install dependencies, then run npm run build.' });
  }
  return issues;
}

export function reportIssues(issues) {
  for (const issue of issues) console.error(`[${issue.code}] ${issue.message}`);
  if (issues.some(issue => issue.code.startsWith('DEPENDENCY'))) {
    console.error('If npm reports ENOTFOUND, check network access for the executing session. When DNS queries return Access denied, session permissions must be corrected before installation.');
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const issues = inspectToolchain({ requireBuild: process.argv.includes('--require-build') });
  reportIssues(issues);
  if (issues.length) process.exitCode = 1;
  else console.log('Toolchain and lockfile: OK');
}
