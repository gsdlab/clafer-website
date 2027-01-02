import telematicsFeatureRaw from '../examples/telematics-feature.cfr?raw';

const initialModel = telematicsFeatureRaw.trim();

export const FIRST_MODEL_GUIDE = {
  version: '0.7.0',
  verifiedBuild: 'clafersg v0.7.0.2026-12-31',
  prerequisites: 'Java 21 or newer (included solvers: Choco-solver, Alloy, and Z3; Linux Z3 requires glibc 2.38+)',
  fileName: 'telematics-feature.cfr',
  downloadPath: '/examples/telematics-feature.cfr',
  question:
    'How many valid product configurations does this telematics feature model allow, and how does adding a cross-tree requirement narrow the design space?',
  initialCode: initialModel,
  localCommands: `claferc telematics-feature.cfr
clafersg --file telematics-feature.cfr --n 10`,
  initialOutput: `Solving with Choco (the static model has no real or double values)...
Compiling the Clafer model...
Instantiating...
=== Instance 1 Begin ===

telematicsSystem
  channel
    dual
  size
    large

--- Instance 1 End ---
...
Generated 8 instance(s) within the scope`,
  editDescription:
    'Require an extra display whenever a dual channel is chosen by adding one constraint inside telematicsSystem:',
  editedCode: `${initialModel}\n  [ dual => extraDisplay ]`,
  editedOutput: `=== Instance 1 Begin ===

telematicsSystem
  channel
    dual
  extraDisplay
  size
    large

--- Instance 1 End ---
...
Generated 6 instance(s) within the scope`,
};

export const EXAMPLE_ANCHORS = [
  { id: 'feature-model', label: 'Feature Model' },
  { id: 'meta-model', label: 'Meta-Model' },
  { id: 'class-and-object-diagrams', label: 'Class Diagrams & Constraints' },
  { id: 'object-model', label: 'Object Model' },
  { id: 'temporal-modeling', label: 'Temporal Modeling' },
  { id: 'optimization-z3', label: 'Exact Reals & Optimization (Z3)' },
  { id: 'collections', label: 'Collections & Case Studies' },
] as const;

export const DOC_ANCHORS = [
  { id: 'language-reference', label: 'Language Reference' },
  { id: 'tutorials', label: 'Interactive Tutorials' },
  { id: 'solvers-and-toolchains', label: 'Solvers & Toolchains' },
  { id: 'formal-verification', label: 'Formal Verification' },
] as const;
