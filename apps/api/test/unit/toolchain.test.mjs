import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { inspectToolchain } from '../../../../scripts/toolchain.mjs';

function fixture(run) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'translated-app-toolchain-'));
  const manifest = { name: 'test-api', dependencies: { 'toolchain-test-types': '1.0.0' } };
  const put = (name, contents) => {
    const file = path.join(root, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, typeof contents === 'string' ? contents : JSON.stringify(contents));
  };
  put('apps/api/package.json', manifest);
  const install = (version = '1.0.0') => {
    put('node_modules/toolchain-test-types/package.json', { name: 'toolchain-test-types', version, types: 'index.d.ts' });
    put('node_modules/toolchain-test-types/index.d.ts', 'export type TestValue = string;');
  };
  const lock = () => put('package-lock.json', { lockfileVersion: 3, packages: { 'apps/api': manifest } });
  try { run({ root, put, install, lock }); }
  finally {
    const resolved = path.resolve(root);
    if (path.dirname(resolved) !== path.resolve(os.tmpdir()) || !path.basename(resolved).startsWith('translated-app-toolchain-')) {
      throw new Error('Refusing cleanup outside the test fixture directory.');
    }
    fs.rmSync(resolved, { recursive: true });
  }
}

test('toolchain identifies missing dependencies and lockfile before attempting build', () => fixture(({ root }) => {
  const issues = inspectToolchain({ root });
  assert.ok(issues.some(issue => issue.code === 'DEPENDENCY_MISSING'));
  assert.ok(issues.some(issue => issue.code === 'LOCKFILE_MISSING'));
  assert.ok(issues.every(issue => !issue.message.includes(root)));
}));

test('type-only packages resolve through metadata without requiring JavaScript entry points', () => fixture(({ root, install, lock }) => {
  install(); lock();
  assert.deepEqual(inspectToolchain({ root }), []);
}));

test('toolchain refuses installed versions that differ from the declared version', () => fixture(({ root, install, lock }) => {
  install('2.0.0'); lock();
  assert.ok(inspectToolchain({ root }).some(issue => issue.code === 'DEPENDENCY_VERSION'));
}));

test('toolchain distinguishes stale or malformed lockfiles', () => fixture(({ root, install, put }) => {
  install();
  put('package-lock.json', { packages: { 'apps/api': { dependencies: { 'toolchain-test-types': '2.0.0' } } } });
  assert.ok(inspectToolchain({ root }).some(issue => issue.code === 'LOCKFILE_STALE'));
  put('package-lock.json', '{broken');
  assert.ok(inspectToolchain({ root }).some(issue => issue.code === 'LOCKFILE_INVALID'));
}));

test('start and HTTP tests require a built application but compilation itself does not', () => fixture(({ root, install, lock, put }) => {
  install(); lock();
  assert.deepEqual(inspectToolchain({ root }), []);
  assert.ok(inspectToolchain({ root, requireBuild: true }).some(issue => issue.code === 'BUILD_MISSING'));
  put('apps/api/dist/application.js', 'export {};');
  assert.deepEqual(inspectToolchain({ root, requireBuild: true }), []);
}));
