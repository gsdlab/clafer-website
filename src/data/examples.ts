import telematicsFeatureRaw from '../examples/telematics-feature.cfr?raw';
import telematicsArchitectureRaw from '../examples/telematics-architecture.cfr?raw';
import telematicsObjectRaw from '../examples/telematics-object.cfr?raw';
import telematicsPlaRaw from '../examples/Telematics_PLA.cfr?raw';
import coffeeMachineRaw from '../examples/CoffeeMachine.cfr?raw';
import bikeRealRaw from '../examples/BikeReal.cfr?raw';

export const VERIFIED_CLAFER_VERSION = '0.7.0';
export const VERIFIED_CLAFER_BUILD = 'clafersg v0.7.0.2026-12-31';

const IDE_EXAMPLES_BASE =
  'https://wiselab.uwaterloo.ca/claferide/?claferFileURL=https://wiselab.uwaterloo.ca/claferide/Examples/';

export interface ClaferExample {
  id: 'feature' | 'structure' | 'object' | 'temporal' | 'z3';
  label: string;
  fileName: string;
  downloadPath: string;
  /** True when heroSnippet abbreviates fullCode; false when heroSnippet is the complete runnable file. */
  isExcerpt: boolean;
  /** Full standalone, verified .cfr source (from src/examples/). */
  fullCode: string;
  /** Concise display code for the homepage hero showcase. */
  heroCode: string;
  /** Hosted Clafer IDE file opened by the launch link (may be the full companion model). */
  ideFileName: string;
  ideHref: string;
  ideLinkLabel: string;
  notation: string;
  backend: string;
  /** Exact command verified locally against fileName. */
  verifiedCommand: string;
  /** Verified solver output summary from VERIFIED_CLAFER_BUILD on fileName. */
  verifiedOutput: string;
}

export const RAW_EXAMPLE_FILES: Record<string, string> = {
  'telematics-feature.cfr': telematicsFeatureRaw.trimEnd() + '\n',
  'telematics-architecture.cfr': telematicsArchitectureRaw.trimEnd() + '\n',
  'telematics-object.cfr': telematicsObjectRaw.trimEnd() + '\n',
  'Telematics_PLA.cfr': telematicsPlaRaw.trimEnd() + '\n',
  'CoffeeMachine.cfr': coffeeMachineRaw.trimEnd() + '\n',
  'BikeReal.cfr': bikeRealRaw.trimEnd() + '\n',
};

export const EXAMPLES: ClaferExample[] = [
  {
    id: 'feature',
    label: 'Feature Model',
    fileName: 'telematics-feature.cfr',
    downloadPath: '/examples/telematics-feature.cfr',
    isExcerpt: false,
    fullCode: telematicsFeatureRaw.trim(),
    heroCode: telematicsFeatureRaw.trim(),
    ideFileName: 'Telematics_PLA.cfr',
    ideHref: `${IDE_EXAMPLES_BASE}Telematics_PLA.cfr`,
    ideLinkLabel: 'Open Telematics_PLA.cfr in Clafer IDE ↗',
    notation: 'FODA Feature Model',
    backend: 'Choco-solver',
    verifiedCommand: 'clafersg --file telematics-feature.cfr --n 10',
    verifiedOutput: `Solving with Choco (static model)...
=== Instance 1 of 8 ===
telematicsSystem
  channel
    dual
  size
    large
Generated 8 instance(s) within the scope`,
  },
  {
    id: 'structure',
    label: 'Class Model',
    fileName: 'telematics-architecture.cfr',
    downloadPath: '/examples/telematics-architecture.cfr',
    isExcerpt: false,
    fullCode: telematicsArchitectureRaw.trim(),
    heroCode: `abstract comp
  version -> integer = 1 + 2
abstract ECU : comp
abstract display : comp
  server -> ECU
  [ this.version >= server.version ]
abstract plaECU : ECU
  plaDisplay : display 1..2
    [ server = parent ]
ECU1 : plaECU
ECU2 : plaECU ?
  master -> ECU1`,
    ideFileName: 'Telematics_PLA.cfr',
    ideHref: `${IDE_EXAMPLES_BASE}Telematics_PLA.cfr`,
    ideLinkLabel: 'Open Telematics_PLA.cfr in Clafer IDE ↗',
    notation: 'UML Class Diagram',
    backend: 'Choco-solver',
    verifiedCommand: 'clafersg --file telematics-architecture.cfr --prettify --n 10',
    verifiedOutput: `Solving with Choco (static model)...
=== Instance 1 of 6 ===
ECU1
  plaDisplay$1
    server -> ECU1
    version -> 3
  version -> 3
ECU2
  master -> ECU1
  plaDisplay$1
    server -> ECU2
    version -> 3
  version -> 3
Generated 6 instance(s) within the scope`,
  },
  {
    id: 'object',
    label: 'Object Model',
    fileName: 'telematics-object.cfr',
    downloadPath: '/examples/telematics-object.cfr',
    isExcerpt: false,
    fullCode: telematicsObjectRaw.trim(),
    heroCode: telematicsObjectRaw.trim().replace(/\n\s*\n/g, '\n'),
    ideFileName: 'Telematics_PLA.cfr',
    ideHref: `${IDE_EXAMPLES_BASE}Telematics_PLA.cfr`,
    ideLinkLabel: 'Open Telematics_PLA.cfr in Clafer IDE ↗',
    notation: 'UML Object Diagram',
    backend: 'Choco-solver',
    verifiedCommand: 'clafersg --file telematics-object.cfr --prettify --n 5',
    verifiedOutput: `ECU1
  plaDisplay$1
    server -> ECU1
    version -> 3
  version -> 3
Generated 1 instance(s) within the scope`,
  },
  {
    id: 'temporal',
    label: 'Temporal',
    fileName: 'CoffeeMachine.cfr',
    downloadPath: '/examples/CoffeeMachine.cfr',
    isExcerpt: true,
    fullCode: coffeeMachineRaw.trim(),
    heroCode: `// Excerpt from CoffeeMachine.cfr
final milk ?
coin ?
xor machine
  initial idle -[ coin ]-> heating
  heating -[ temperature = 10 ]-> brewing
  brewing -[ milk ]->> frothing
    [ this -[ no milk ]->> ready ]
  frothing -->> ready
  ready --> idle`,
    ideFileName: 'CoffeeMachine.cfr',
    ideHref: `${IDE_EXAMPLES_BASE}CoffeeMachine.cfr`,
    ideLinkLabel: 'Open CoffeeMachine.cfr in Clafer IDE ↗',
    notation: 'UML State Machine',
    backend: 'Alloy (default for temporal)',
    verifiedCommand: 'clafersg --file CoffeeMachine.cfr --n 1',
    verifiedOutput: `Solving with Alloy (temporal model)...
=== Trace 1 (8 states, loop -> State 3) ===
S0: idle (temp=0)       S1: idle, coin (temp=0)
S2: heating (temp=0)    S3: heating (temp=5)
S4: heating (temp=10)   S5: brewing (temp=10)
S6: ready (temp=10)     S7: idle, coin (temp=10) -> S3`,
  },
  {
    id: 'z3',
    label: 'Z3 & Optimization',
    fileName: 'BikeReal.cfr',
    downloadPath: '/examples/BikeReal.cfr',
    isExcerpt: true,
    fullCode: bikeRealRaw.trim(),
    heroCode: `// Excerpt from BikeReal.cfr (see full .cfr for Feature, weightPerFeature, aBike)
abstract Bike
  Light : Feature ?   // cost 19.99, weight 0.25
  Rack  : Feature ?   // cost 34.50, weight 1.20
  Bell  : Feature ?   // cost 4.75,  weight 0.05
  Frame : Feature     // cost 250,   weight 9.80
  subtotal -> real = sum Feature.cost
  tax      -> real = subtotal * 0.13
  total    -> real = subtotal + tax
  [ total <= 340 ]
  [ weightPerFeature < 5 ]
<< max aBike.total >>`,
    ideFileName: 'BikeReal.cfr',
    ideHref: `${IDE_EXAMPLES_BASE}BikeReal.cfr`,
    ideLinkLabel: 'Open BikeReal.cfr in Clafer IDE ↗',
    notation: 'Feasible Region & Optimum',
    backend: 'Z3 SMT',
    verifiedCommand: 'clafersg --file BikeReal.cfr --n 1',
    verifiedOutput: `Solving & optimizing with Z3 (exact reals)...
=== Instance 1 (1 Pareto-optimal instance) ===
aBike: Rack (34.5), Bell (4.75), Frame (250.0)
  subtotal = 289.25   tax = 37.6025   total = 326.8525
  weightPerFeature = 221/60 (~3.683 kg)`,
  },
];

// Individual sub-snippets for the stepped Examples page walkthrough
export const METAMODEL_SNIPPET = `abstract comp
  version -> integer = 1 + 2

abstract ECU : comp

abstract display : comp
  server -> ECU
  [ this.version >= server.version ]`;

export const CLASS_OBJECT_SNIPPET = `abstract plaECU : ECU
  plaDisplay : display 1..2
    [ server = parent ]

ECU1 : plaECU

ECU2 : plaECU ?
  master -> ECU1`;

export const CONSTRAINTS_SNIPPET = `[ dual ]
[ extraDisplay ]
[ telematicsSystem.size.large ]
[ comp.version = 1 ]`;
