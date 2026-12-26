import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

/**
 * Verify supply-chain dependency locking for this repository:
 * - package.json pins exact semver versions (no ranges, wildcards, git/URL/file specs)
 * - package-lock.json (v3+) pins every non-bundled package to npmjs.org with a sha512 integrity hash
 * - no unreviewed packages declare install lifecycle scripts
 * - .npmrc disables install scripts and enforces exact saves and lockfile usage
 * - GitHub Actions workflows pin every external action to a full 40-char commit SHA
 */

const EXACT_SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const ALLOWED_REGISTRY_PREFIX = 'https://registry.npmjs.org/';
const ALLOWED_INSTALL_SCRIPT_PACKAGES = new Set([
  // Optional macOS file-watcher transitive dependency (unused on Linux CI and blocked by ignore-scripts=true).
  'node_modules/fsevents',
]);

function checkExactMap(map, section, errors) {
  if (!map || typeof map !== 'object') return;
  for (const [name, spec] of Object.entries(map)) {
    if (typeof spec === 'string') {
      if (!EXACT_SEMVER.test(spec)) {
        errors.push(`package.json ${section}.${name} must be an exact semver version, got "${spec}"`);
      }
    } else if (spec && typeof spec === 'object') {
      checkExactMap(spec, `${section}.${name}`, errors);
    }
  }
}

const errors = [];

// 1. Verify package.json exact version pinning
const pkg = JSON.parse(await readFile(resolve('package.json'), 'utf8'));
for (const section of ['dependencies', 'devDependencies', 'optionalDependencies', 'overrides']) {
  checkExactMap(pkg[section], section, errors);
}

// 2. Verify package-lock.json completeness and cryptographic SHA-512 integrity
const lock = JSON.parse(await readFile(resolve('package-lock.json'), 'utf8'));
assert.ok(lock.lockfileVersion >= 3, `Expected lockfileVersion >= 3, got ${lock.lockfileVersion}`);
assert.ok(lock.packages && typeof lock.packages === 'object', 'package-lock.json missing packages map');

const rootEntry = lock.packages[''];
assert.ok(rootEntry, 'package-lock.json missing root "" package entry');

for (const section of ['dependencies', 'devDependencies', 'optionalDependencies']) {
  for (const [name, expectedVersion] of Object.entries(pkg[section] || {})) {
    const lockRootSpec = rootEntry[section]?.[name];
    if (lockRootSpec !== expectedVersion) {
      errors.push(
        `package-lock.json root ${section}.${name} ("${lockRootSpec}") does not match package.json ("${expectedVersion}")`
      );
    }
    const resolvedEntry = lock.packages[`node_modules/${name}`];
    if (!resolvedEntry) {
      errors.push(`package-lock.json missing resolved entry for direct dependency "${name}"`);
    } else if (resolvedEntry.version !== expectedVersion) {
      errors.push(
        `package-lock.json resolved ${name}@${resolvedEntry.version} does not match package.json (${expectedVersion})`
      );
    }
  }
}

let checkedPackages = 0;
let bundledPackages = 0;

for (const [pkgPath, entry] of Object.entries(lock.packages)) {
  if (!pkgPath) continue;
  if (entry.link) {
    errors.push(`Unexpected linked dependency in package-lock.json: ${pkgPath}`);
    continue;
  }
  if (entry.inBundle) {
    bundledPackages++;
    continue;
  }
  checkedPackages++;
  if (!entry.version) {
    errors.push(`package-lock.json entry missing version: ${pkgPath}`);
  }
  if (!entry.resolved || !entry.resolved.startsWith(ALLOWED_REGISTRY_PREFIX)) {
    errors.push(`package-lock.json entry missing trusted registry resolved URL: ${pkgPath} (${entry.resolved})`);
  }
  if (!entry.integrity || !entry.integrity.startsWith('sha512-')) {
    errors.push(`package-lock.json entry missing sha512 integrity hash: ${pkgPath} (${entry.integrity})`);
  }
  if (entry.hasInstallScript && !ALLOWED_INSTALL_SCRIPT_PACKAGES.has(pkgPath)) {
    errors.push(`Unreviewed package with install script in package-lock.json: ${pkgPath}@${entry.version}`);
  }
}

// 3. Verify .npmrc hardening
const npmrcRaw = await readFile(resolve('.npmrc'), 'utf8');
const npmrc = new Map();
for (const rawLine of npmrcRaw.split(/\r?\n/)) {
  const line = rawLine.trim();
  if (!line || line.startsWith('#') || line.startsWith(';')) continue;
  const eq = line.indexOf('=');
  if (eq === -1) continue;
  npmrc.set(line.slice(0, eq).trim(), line.slice(eq + 1).trim());
}

const requiredNpmrc = {
  'ignore-scripts': 'true',
  'save-exact': 'true',
  'package-lock': 'true',
  registry: ALLOWED_REGISTRY_PREFIX,
};

for (const [key, expected] of Object.entries(requiredNpmrc)) {
  if (npmrc.get(key) !== expected) {
    errors.push(`.npmrc must set ${key}=${expected} (found ${npmrc.get(key) ?? 'unset'})`);
  }
}

// 4. Verify GitHub Actions workflows pin every external action to a 40-char commit SHA
const workflowsDir = resolve('.github/workflows');
const workflowFiles = (await readdir(workflowsDir)).filter((f) => f.endsWith('.yml') || f.endsWith('.yaml')).sort();
let checkedActions = 0;

for (const file of workflowFiles) {
  const content = await readFile(resolve(workflowsDir, file), 'utf8');
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(/^\s*(?:-\s+)?uses:\s*([^\s#]+)/);
    if (!match) continue;
    const ref = match[1].replace(/^['"]|['"]$/g, '');
    if (ref.startsWith('./') || ref.startsWith('docker://')) continue;
    checkedActions++;
    if (!/@[0-9a-f]{40}$/.test(ref)) {
      errors.push(`.github/workflows/${file}:${i + 1} action "${ref}" must be pinned to a 40-char commit SHA`);
    }
  }
}

if (errors.length > 0) {
  console.error('Dependency supply-chain verification failed:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Dependency locks verified: ${checkedPackages} npm packages with sha512 integrity (${bundledPackages} bundled), ` +
    `.npmrc hardened, and ${checkedActions} GitHub Action references pinned to commit SHAs.`
);
