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

// 2. Standalone Meta + Class Architecture -> 6 instances, version = 3, plaDisplay & master references
const archPath = resolve(examplesDir, 'telematics-architecture.cfr');
const archOut = runSolver(archPath, ['--prettify', '--n', '10']);
assert.match(archOut, /Generated 6 instance\(s\) within the scope/, 'telematics-architecture.cfr should have 6 instances');
assert.match(archOut, /plaDisplay/, 'telematics-architecture.cfr should use plaDisplay');
assert.match(archOut, /server -> ECU1/, 'telematics-architecture.cfr should bind server -> ECU1');
assert.match(archOut, /version -> 3/, 'telematics-architecture.cfr should compute version = 3');
const archJsonOut = runSolver(archPath, ['--json', '--n', '10']);
const archConfigs = archJsonOut.split('\n').filter((line) => line.startsWith('{')).map((line) => JSON.parse(line));
assert.equal(archConfigs.length, 6, 'telematics-architecture.cfr JSON should yield 6 configurations');
let configsWithEcu2 = 0;
for (const cfg of archConfigs) {
  const ecu1s = cfg.elements.filter((el) => el.ident === 'ECU1');
  const ecu2s = cfg.elements.filter((el) => el.ident === 'ECU2');
  assert.equal(ecu1s.length, 1, 'every configuration has exactly one ECU1');
  assert(ecu2s.length <= 1, 'ECU2 has cardinality 0..1');
  const ecu1 = ecu1s[0];
  for (const ecu of [...ecu1s, ...ecu2s]) {
    const displays = ecu.elements.filter((el) => el.ident === 'plaDisplay');
    assert(displays.length >= 1 && displays.length <= 2, `${ecu.ident} must own 1..2 plaDisplay`);
    for (const d of displays) {
      const servers = d.elements.filter((el) => el.ident === 'server');
      assert.equal(servers.length, 1, 'each plaDisplay must own exactly one server reference');
      assert.equal(servers[0].value, ecu.uid, 'each plaDisplay.server.dref must target its parent ECU');
    }
  }
  if (ecu2s.length === 1) {
    configsWithEcu2 += 1;
    const masters = ecu2s[0].elements.filter((el) => el.ident === 'master');
    assert.equal(masters.length, 1, 'ECU2 must own exactly one master reference');
    assert.equal(masters[0].value, ecu1.uid, 'ECU2.master.dref must target ECU1');
  }
}
assert.equal(configsWithEcu2, 4, '4 of the 6 configurations include ECU2 (1..2 displays each on ECU1 & ECU2)');
console.log('  OK telematics-architecture.cfr (6 instances, plaDisplay 1..2, server=parent, ECU2.master->ECU1, version=3)');

// Check the objects and relations actually rendered by ObjectModelDiagram.
// SoSyM §§4.1, 4.3, 5.3: a reference is a contained instance with a dref target.
// The Lean counterpart separates contains/Parents from deref/References in
// Clafer/Semantics/Structural.lean. Diagram names are aliases for solver identities.
const objectPath = resolve(examplesDir, 'telematics-object.cfr');
const objectOut = runSolver(objectPath, ['--json', '--n', '5']);
assert.match(objectOut, /Generated 1 instance\(s\) within the scope/, 'the object model should fix one configuration');
const configurations = objectOut.split('\n').filter((line) => line.startsWith('{')).map((line) => JSON.parse(line));
assert.equal(configurations.length, 1);
const { objects } = JSON.parse(readFileSync(resolve('src/data/objectDiagram.json'), 'utf8'));
const instances = [];
function collectInstances(elements, parent = null) {
  for (const element of elements) {
    instances.push({ ...element, parent });
    collectInstances(element.elements, element.uid);
  }
}
collectInstances(configurations[0].elements);
const aliases = new Map();
const represented = new Set();
for (const object of objects) {
  assert(!aliases.has(object.name), 'diagram instance names must be distinct');
  if (object.parent) assert(aliases.has(object.parent), 'parent must identify an existing diagram object');
  const parent = object.parent ? aliases.get(object.parent).uid : null;
  const matches = instances.filter((instance) => instance.ident === object.clafer && instance.parent === parent);
  assert.equal(matches.length, 1, `${object.name} must identify exactly one ${object.clafer} under its parent`);
  aliases.set(object.name, matches[0]);
  represented.add(matches[0].uid);
  for (const [name, value] of Object.entries(object.attributes)) {
    const slots = matches[0].elements.filter((child) => child.ident === name);
    assert.equal(slots.length, 1, `${object.name}.${name} must be a singleton attribute`);
    assert.equal(slots[0].value, value, `${object.name}.${name} must match the solved value`);
    represented.add(slots[0].uid);
  }
}
for (const object of objects) {
  const instance = aliases.get(object.name);
  if (object.dref) {
    assert(aliases.has(object.dref), 'dref must target an existing diagram object');
    assert.equal(instance.value, aliases.get(object.dref).uid, `${object.name}.dref must reach the actual solver target`);
  } else {
    assert.equal(instance.value, undefined, 'a reference object must show its dref');
  }
}
assert.equal(represented.size, instances.length, 'every instance must appear as an object or attribute slot');

const objectChecksDir = mkdtempSync(join(tmpdir(), 'clafer-object-'));
try {
  const source = readFileSync(objectPath, 'utf8');
  const secondEcu = '\nECU2 : plaECU\n  [ #plaDisplay = 1 ]\n';
  const probes = [
    ['two-ecus', source + secondEcu, 1],
    ['extra-display', source + '\n[ #ECU1.plaDisplay = 2 ]\n', 0],
    ['wrong-server', source + secondEcu + '\n[ ECU1.plaDisplay.server = ECU2 ]\n', 0],
  ];
  for (const [name, model, expected] of probes) {
    const path = join(objectChecksDir, `${name}.cfr`);
    writeFileSync(path, model);
    assert.match(runSolver(path, ['--n', '5']), new RegExp(`Generated ${expected} instance\\(s\\) within the scope`), name);
  }
} finally {
  rmSync(objectChecksDir, { recursive: true, force: true });
}
console.log('  OK object diagram identities, containment, references, and attributes match the solved model');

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
