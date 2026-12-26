import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

/**
 * Verify every authoritative .cfr model in src/examples/ (and the first-model edit)
 * against the locally installed `clafersg` toolchain so website examples and solver
 * summaries never drift from reality.
 */

const examplesDir = resolve('src/examples');

function runSolver(filePath, args = []) {
  return execFileSync('clafersg', ['--file', filePath, ...args], {
    encoding: 'utf8',
    timeout: 60_000,
  });
}

const version = execFileSync('clafersg', ['--version'], { encoding: 'utf8' }).trim();
console.log(`Verifying authoritative examples with ${version}...`);

// 1. Standalone Feature Model -> 8 instances
const fmPath = resolve(examplesDir, 'telematics-feature.cfr');
const fmOut = runSolver(fmPath, ['--n', '10']);
assert.match(fmOut, /Generated 8 instance\(s\) within the scope/, 'telematics-feature.cfr should have 8 instances');
console.log('  OK telematics-feature.cfr (8 instances)');

// 1b. First-Model guide edit ([ dual => extraDisplay ]) -> 6 instances
const tempDir = mkdtempSync(join(tmpdir(), 'clafer-verify-'));
try {
  const editedPath = join(tempDir, 'telematics-edited.cfr');
  const baseFm = readFileSync(fmPath, 'utf8').trimEnd();
  writeFileSync(editedPath, `${baseFm}\n  [ dual => extraDisplay ]\n`, 'utf8');
  const editedOut = runSolver(editedPath, ['--n', '10']);
  assert.match(editedOut, /Generated 6 instance\(s\) within the scope/, 'edited telematics-feature.cfr should have 6 instances');
  console.log('  OK telematics-feature.cfr + [ dual => extraDisplay ] (6 instances)');
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}

// 2. Standalone Meta + Class Architecture -> 6 instances, version = 3
const archOut = runSolver(resolve(examplesDir, 'telematics-architecture.cfr'), ['--prettify', '--n', '10']);
assert.match(archOut, /Generated 6 instance\(s\) within the scope/, 'telematics-architecture.cfr should have 6 instances');
assert.match(archOut, /server -> ECU1/, 'telematics-architecture.cfr should bind server -> ECU1');
assert.match(archOut, /version -> 3/, 'telematics-architecture.cfr should compute version = 3');
console.log('  OK telematics-architecture.cfr (6 instances, version = 3)');

// Concrete object configuration -> exactly one ECU with one display pointing to it.
const objectOut = runSolver(resolve(examplesDir, 'telematics-object.cfr'), ['--prettify', '--n', '5']);
assert.match(objectOut, /Generated 1 instance\(s\) within the scope/, 'the object model should fix one configuration');
assert.equal((objectOut.match(/\n  plaECU__display\n/g) ?? []).length, 1, 'the object diagram should have exactly one display');
assert.match(objectOut, /server -> ECU1/, 'the display should reference its containing ECU');
assert.match(objectOut, /version\$1 -> 3/, 'the display should have version = 3');
assert.match(objectOut, /\n  version -> 3/, 'the ECU should have version = 3');
console.log('  OK telematics-object.cfr (one ECU and one display, version = 3)');

// 3. Full Telematics_PLA.cfr -> 1 constrained instance, version = 1
const plaOut = runSolver(resolve(examplesDir, 'Telematics_PLA.cfr'), ['--n', '5']);
assert.match(plaOut, /Generated 1 instance\(s\) within the scope/, 'Telematics_PLA.cfr should have 1 instance');
assert.match(plaOut, /version -> int = 1/, 'Telematics_PLA.cfr constrains version = 1');
console.log('  OK Telematics_PLA.cfr (1 instance, version = 1)');

// 4. CoffeeMachine.cfr -> valid Alloy trace looping back to state 3
const cmOut = runSolver(resolve(examplesDir, 'CoffeeMachine.cfr'), ['--n', '1']);
assert.match(cmOut, /=== Trace 1 Begin ===/, 'CoffeeMachine.cfr should produce a trace');
assert.match(cmOut, /Loop back to state 3/, 'CoffeeMachine.cfr trace 1 should loop back to state 3');
console.log('  OK CoffeeMachine.cfr (Trace 1 verified, loops to state 3)');

// 5. BikeReal.cfr -> 1 Pareto-optimal Z3 instance with total = 326.8525 and weightPerFeature = 221/60
const bikeOut = runSolver(resolve(examplesDir, 'BikeReal.cfr'), ['--n', '1']);
assert.match(bikeOut, /total -> 326\.8525/, 'BikeReal.cfr optimal total should be 326.8525');
assert.match(bikeOut, /weightPerFeature -> 221\/60/, 'BikeReal.cfr weightPerFeature should be 221/60');
assert.match(bikeOut, /Generated 1 Pareto-optimal instance\(s\)/, 'BikeReal.cfr should prove 1 Pareto-optimal instance');
console.log('  OK BikeReal.cfr (Z3 proven optimal: total = 326.8525, weightPerFeature = 221/60)');

console.log('All authoritative Clafer examples verified successfully.');
