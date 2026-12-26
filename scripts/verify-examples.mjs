import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

/**
 * Verify every authoritative .cfr model in src/examples/ against the locally installed
 * `clafersg` toolchain so website examples and solver summaries never drift from reality.
 */

const examplesDir = resolve('src/examples');

function runSolver(file, args = []) {
  const fullPath = resolve(examplesDir, file);
  return execFileSync('clafersg', ['--file', fullPath, ...args], {
    encoding: 'utf8',
    timeout: 60_000,
  });
}

const version = execFileSync('clafersg', ['--version'], { encoding: 'utf8' }).trim();
console.log(`Verifying authoritative examples with ${version}...`);

// 1. Standalone Feature Model -> 8 instances
const fmOut = runSolver('telematics-feature.cfr', ['--n', '10']);
assert.match(fmOut, /Generated 8 instance\(s\) within the scope/, 'telematics-feature.cfr should have 8 instances');
console.log('  OK telematics-feature.cfr (8 instances)');

// 2. Standalone Meta + Class Architecture -> 6 instances, version = 3
const archOut = runSolver('telematics-architecture.cfr', ['--n', '10']);
assert.match(archOut, /Generated 6 instance\(s\) within the scope/, 'telematics-architecture.cfr should have 6 instances');
assert.match(archOut, /version -> int = 3/, 'telematics-architecture.cfr should compute version = 3');
console.log('  OK telematics-architecture.cfr (6 instances, version = 3)');

// 3. Full Telematics_PLA.cfr -> 1 constrained instance, version = 1
const plaOut = runSolver('Telematics_PLA.cfr', ['--n', '5']);
assert.match(plaOut, /Generated 1 instance\(s\) within the scope/, 'Telematics_PLA.cfr should have 1 instance');
assert.match(plaOut, /version -> int = 1/, 'Telematics_PLA.cfr constrains version = 1');
console.log('  OK Telematics_PLA.cfr (1 instance, version = 1)');

// 4. CoffeeMachine.cfr -> valid Alloy trace looping back to state 3
const cmOut = runSolver('CoffeeMachine.cfr', ['--n', '1']);
assert.match(cmOut, /=== Trace 1 Begin ===/, 'CoffeeMachine.cfr should produce a trace');
assert.match(cmOut, /Loop back to state 3/, 'CoffeeMachine.cfr trace 1 should loop back to state 3');
console.log('  OK CoffeeMachine.cfr (Trace 1 verified, loops to state 3)');

// 5. BikeReal.cfr -> 1 Pareto-optimal Z3 instance with total = 326.8525 and weightPerFeature = 221/60
const bikeOut = runSolver('BikeReal.cfr', ['--n', '1']);
assert.match(bikeOut, /total -> 326\.8525/, 'BikeReal.cfr optimal total should be 326.8525');
assert.match(bikeOut, /weightPerFeature -> 221\/60/, 'BikeReal.cfr weightPerFeature should be 221/60');
assert.match(bikeOut, /Generated 1 Pareto-optimal instance\(s\)/, 'BikeReal.cfr should prove 1 Pareto-optimal instance');
console.log('  OK BikeReal.cfr (Z3 proven optimal: total = 326.8525, weightPerFeature = 221/60)');

console.log('All 5 authoritative Clafer examples verified successfully.');
