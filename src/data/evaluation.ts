export interface EvaluationPageMeta {
  id: 'overview' | 'backends' | 'sat-smt' | 'case-studies';
  label: string;
  navLabel: string;
  desc: string;
  path: string;
}

export interface HeadlineMetric {
  value: string;
  title: string;
  detail: string;
}

export interface ComparisonBar {
  label: string;
  pct: number;
  value: string;
  highlight?: boolean;
}

export interface StrengthTab {
  id: string;
  label: string;
  filename: string;
  linkLabel: string;
  linkHref: string;
  internalLink?: boolean;
  code: string;
  headline: string;
  why: string;
  bars: ComparisonBar[];
  cli: string;
}

export interface BackendRecommendation {
  id: string;
  label: string;
  title: string;
  summary: string;
  command: string;
}

export interface CapabilityRow {
  feature: string;
  z3: { text: string; strong?: boolean };
  choco: { text: string; strong?: boolean };
  alloy: { text: string; strong?: boolean };
}

export interface MatchedWorkload {
  title: string;
  winner: string;
  winnerTone: 'z3' | 'choco';
  bars: {
    backend: 'Z3' | 'Choco-solver' | 'Alloy';
    pct: number;
    time: string;
    highlight?: boolean;
    muted?: boolean;
  }[];
}

export interface SsbeCoverageRow {
  backend: string;
  passed: number;
  resourceLimited: number;
  unsupported: number;
  passedWidth: number;
  limitedWidth: number;
  unsupportedWidth: number;
}

/**
 * Single source of truth for the /evaluation/ section.
 * Grounded in Clafer 0.7.0 (benchmarked at fec0782) SAT/SMT by Example findings
 * and matched chocosolver backend / frontend benchmarks.
 */
export const EVALUATION_VERSION = '0.7.0';

export const EVALUATION_PAGES: EvaluationPageMeta[] = [
  {
    id: 'overview',
    label: 'Overview',
    navLabel: 'Overview',
    desc: 'Concise syntax, end-to-end speed, and six modeling strengths.',
    path: '/evaluation/',
  },
  {
    id: 'backends',
    label: 'Choosing a Backend',
    navLabel: 'Choosing a Backend',
    desc: 'Practical guide, capability matrix, and matched benchmarks for Choco-solver, Z3, and Alloy.',
    path: '/evaluation/backends/',
  },
  {
    id: 'sat-smt',
    label: 'SAT/SMT by Example Study',
    navLabel: 'SAT/SMT Study',
    desc: 'All 28 chapters modeled: idiomatic vs. flat speed, backend coverage, and 14 textbook bugs found.',
    path: '/evaluation/sat-smt/',
  },
  {
    id: 'case-studies',
    label: 'Case Studies & Impact',
    navLabel: 'Case Studies & Impact',
    desc: 'Linux 2.6.32, automotive E/E, AADL, ICSE ’14 user study, Lean 4 proofs, and teaching.',
    path: '/evaluation/case-studies/',
  },
];

export const HERO_PROOF = {
  filename: 'simple-hash.cfr · 64-bit preimages',
  badge: '9 lines · all 16 solutions',
  modelHref:
    'https://github.com/gsdlab/ClaferCaseStudies/blob/master/PlainClafer/SatSmtByExample/crypto/simple-hash/simple-hash.cfr',
  nativeRefLabel: 'crypto/hash/3.py ↗',
  nativeRefHref: 'https://smt.st/current_tree/crypto/hash/3.py',
  claferTotal: '0.60 s · 9 LOC',
  claferStartupPct: 85,
  claferSolvePct: 15,
  nativeTotal: '0.15 s · Python',
  nativePct: 25,
  code: `hash
  inp -> bv64
  i1 -> bv64 = inp * 0x5D7E0D1F2E0F1F84
  i2 -> bv64 = rotr(i1, i1 & 0xF)
  i3 -> bv64 = i2 ^ 0x388D76AEE8CB1500
  i4 -> bv64 = rotl(i3, i3 & 0xF)
  i5 -> bv64 = i4 + 0xD2E9EE7E83C4285B
  outp -> bv64 = rotl(i5, i5 % 60)
[ hash.outp = 0x961C69FF0AEFD7E4 ]`,
};

export const HEADLINE_METRICS: HeadlineMetric[] = [
  {
    value: '2.90 s',
    title: 'Linux 2.6.32 kernel',
    detail: '6,784 features and 6,058 constraints solved end-to-end on Z3 (4.94 s Choco-solver).',
  },
  {
    value: '28 / 28',
    title: 'SAT/SMT by Example',
    detail: '693 models across every chapter (639 checked), 0 Z3 feature gaps, 14 book bugs found.',
  },
  {
    value: '+71% / −80%',
    title: 'Example-Driven Modeling (ICSE ’14)',
    detail: 'Higher efficiency and fewer mistakes pairing UML class models with concrete object examples.',
  },
  {
    value: '3 – 6 s',
    title: 'Automotive & AADL MOO',
    detail: 'Multi-objective Pareto synthesis for Power Window, Door Locks, and SAE AADL.',
  },
];

export const STRENGTH_TABS: StrengthTab[] = [
  {
    id: 'fm',
    label: 'Feature Models',
    filename: 'package-manager/fm-base.cfr (excerpt · SSBE §22.5.1)',
    linkLabel: 'View full model ↗',
    linkHref:
      'https://github.com/gsdlab/ClaferCaseStudies/blob/master/PlainClafer/SatSmtByExample/package-manager/fm-base.cfr',
    code: `// Excerpt from fm-base.cfr (Package, InstalledLib, Program omitted)
System
  libA : InstalledLib ?
    [ ver >= 1 && ver <= 5 ]
  libC : InstalledLib ?
    [ ver = 10 || ver = 11 || ver = 14 ]
    [ ver = 10 => (some libA && libA.ver <= 3) ]
    [ ver = 14 => (some libA && libA.ver >= 5) ]
  programB : Program ?
    [ ver = 8 => (some libA && libA.ver >= 6) ]`,
    headline: 'Optional clafers eliminate sentinel-value bugs by construction',
    why: 'Encoding “not installed” as 999 in raw Z3Py falsely satisfied libA >= 6. Optional features (?) and mux groups make uninstalled packages structurally absent—and nesting constraints inside each optional package eliminates explicit existence guards.',
    bars: [
      { label: 'Optional FM (28 LOC)', pct: 68, value: '0.54 s Choco-solver · 0.57 s Z3', highlight: true },
      { label: 'Pure mux FM (42 LOC)', pct: 63, value: '0.50 s Choco-solver · 0.80 s Alloy', highlight: true },
    ],
    cli: '$ clafersg --file fm-p1-p7-opt.cfr --moo',
  },
  {
    id: 'matching',
    label: 'Relational Matching',
    filename: 'tiling/domino-4x4-matching.cfr (SSBE §22.7.2)',
    linkLabel: 'View model ↗',
    linkHref:
      'https://github.com/gsdlab/ClaferCaseStudies/blob/master/PlainClafer/SatSmtByExample/tiling/domino-4x4-matching.cfr',
    code: `abstract MatchedNode
  partner -> MatchedNode
  [ partner != this ]
  [ partner.partner = this ]

abstract DominoGrid<R, C>
  c[R][C] : MatchedNode
  for r in 0..(R - 1)
    for col in 0..(C - 1)
      [ c[r][col].partner in (
          c[(if r > 0 then r - 1 else 0)..(if r + 1 < R then r + 1 else R - 1)][col]
       ++ c[r][(if col > 0 then col - 1 else 0)..(if col + 1 < C then col + 1 else C - 1)]) ]

board : DominoGrid<4, 4>`,
    headline: 'Reciprocal references & templates replace 93 lines of SAT clauses',
    why: 'A single symmetric invariant partner.partner = this inside a reusable DominoGrid<R, C> characterizes every valid tiling—instantiating the 4×4 board in one line and enumerating all 36 tilings across all three backends.',
    bars: [
      { label: 'DominoGrid<4,4> (19 LOC)', pct: 55, value: '0.58 s Choco-solver · 0.72 s Z3 · 1.06 s Alloy', highlight: true },
      { label: 'Flat SAT clauses (93 LOC)', pct: 53, value: '0.56 s Choco-solver · 93 LOC', highlight: false },
    ],
    cli: '$ clafersg --file domino-4x4-matching.cfr',
  },
  {
    id: 'grid',
    label: 'Indexed Grids',
    filename: 'sudoku/grid.cfr (+ book.cfr givens · SSBE §8.1.1)',
    linkLabel: 'View model ↗',
    linkHref:
      'https://github.com/gsdlab/ClaferCaseStudies/blob/master/PlainClafer/SatSmtByExample/sudoku/grid.cfr',
    code: `abstract Digit -> integer
  [ this >= 1 && this <= 9 ]
abstract Row
  c[9] : Digit
  [ #c.dref = 9 ]

r[9] : Row

for col in 0..8
  [ #Row.c[col].dref = 9 ]
for br in 0..2
  for bc in 0..2
    [ #r[(3 * br)..(3 * br + 2)].c[(3 * bc)..(3 * bc + 2)].dref = 9 ]`,
    headline: 'Compile-time grids, slices & templates across all three backends',
    why: 'Fixed-length arrays (c[9]), slices, static for loops, and parameterized templates (Grid<9, 9, Cell>) elaborate at compile time into plain static clafers—eliminating hand-numbered grids while staying portable across Choco-solver, Z3, and Alloy.',
    bars: [
      { label: 'Z3 (34–38 LOC)', pct: 48, value: '1.07–1.14 s', highlight: true },
      { label: 'Choco-solver (34–38 LOC)', pct: 83, value: '1.75–1.99 s', highlight: true },
      { label: 'Alloy (Grid<9,9> · 38 LOC)', pct: 100, value: '2.39 s', highlight: false },
    ],
    cli: '$ clafersg --backend z3 --file sudoku/book.cfr -n 1',
  },
  {
    id: 'temporal',
    label: 'Unbounded Temporal',
    filename: 'unbounded-counter.cfr (Z3 k-Induction)',
    linkLabel: 'Z3 Backend Guide →',
    linkHref: '/documentation/z3/',
    internalLink: true,
    code: `// Infinite-state counter (no finite lasso exists)
x -> integer
[ initially x = 0 ]
[ G (let old = x.dref in X (x = old + 1)) ]

assert [ G (x >= 0) ]
assert [ G (let old = x.dref in X (x > old)) ]`,
    headline: 'Unbounded infinite-trace proofs backed by Lean 4 soundness',
    why: 'Z3 k-induction combines temporal testers, Houdini invariant synthesis, Spacer CHC, and finite-state liveness-to-safety (l2s) to prove safety and liveness assertions across all infinite executions.',
    bars: [
      { label: 'k-induction (Z3)', pct: 15, value: 'PROVED for all t >= 0 (k = 1)', highlight: true },
      { label: 'Bounded --tl 10', pct: 60, value: 'Checks only up to length 10', highlight: false },
    ],
    cli: '$ clafersg --backend z3 --z3-k-induction --file unbounded-counter.cfr -v',
  },
  {
    id: 'opt',
    label: 'Comprehensions & MOO',
    filename: 'vm-packing/feasible.cfr (excerpt · SSBE §10.3)',
    linkLabel: 'View full model ↗',
    linkHref:
      'https://github.com/gsdlab/ClaferCaseStudies/blob/master/PlainClafer/SatSmtByExample/vm-packing/feasible.cfr',
    code: `// Excerpt from feasible.cfr + minimum-servers.cfr (11 servers & 11 VMs omitted)
abstract Server
  ram -> integer
  storage -> integer
  usedRam -> integer
  usedStorage -> integer
  [ usedRam = (sum v : VM where v.host = this | v.ram) ]
  [ usedStorage = (sum v : VM where v.host = this | v.storage) ]
  [ usedRam <= ram && usedStorage <= storage ]

abstract VM
  ram -> integer
  storage -> integer
  host -> Server

<< minimize #Server >>`,
    headline: 'Encapsulated capacity invariants with proven Pareto optimality',
    why: 'Filtered comprehensions (sum ... where) and partitioned hosted* sets keep capacity invariants inside Server—eliminating manual if-else chains while solving to proven optimality in under a second.',
    bars: [
      { label: 'OO hosted* (Choco-solver)', pct: 40, value: '0.74 s CLI · opt = 5', highlight: true },
      { label: 'sum where (Choco-solver)', pct: 47, value: '0.88 s CLI · opt = 5', highlight: true },
      { label: 'sum where (Z3)', pct: 65, value: '1.21 s CLI · opt = 5', highlight: false },
      { label: 'OO hosted* (Z3)', pct: 100, value: '1.87 s CLI · opt = 5', highlight: false },
    ],
    cli: '$ clafersg --file vm-packing/minimum-servers.cfr --moo',
  },
  {
    id: 'bv',
    label: 'Bitvectors',
    filename: 'crypto/simple-hash/simple-hash.cfr (SSBE §19.2.7)',
    linkLabel: 'View model ↗',
    linkHref:
      'https://github.com/gsdlab/ClaferCaseStudies/blob/master/PlainClafer/SatSmtByExample/crypto/simple-hash/simple-hash.cfr',
    code: `hash
  inp -> bv64
  i1 -> bv64 = inp * 0x5D7E0D1F2E0F1F84
  i2 -> bv64 = rotr(i1, i1 & 0xF)
  i3 -> bv64 = i2 ^ 0x388D76AEE8CB1500
  i4 -> bv64 = rotl(i3, i3 & 0xF)
  i5 -> bv64 = i4 + 0xD2E9EE7E83C4285B
  outp -> bv64 = rotl(i5, i5 % 60)
[ hash.outp = 0x961C69FF0AEFD7E4 ]`,
    headline: 'First-class bitvectors with compact Z3 solving',
    why: 'Hex literals, rotations, shifts, and wrapping modular arithmetic lower straight to Z3 BitVecSort—enumerating all 16 64-bit hash preimages in 9 readable lines (0.60 s total CLI, ~0.09 s Z3 search) and proving full 64-bit equivalences in 0.48 s.',
    bars: [
      { label: 'Clafer Z3 (9 LOC)', pct: 100, value: '0.60 s total (0.09 s solve)', highlight: true },
      { label: 'Native Z3Py ref', pct: 25, value: '0.15 s total · Python', highlight: false },
    ],
    cli: '$ clafersg --file hash-preimage-all16.cfr --all',
  },
];

export const BACKEND_RECOMMENDATIONS: BackendRecommendation[] = [
  {
    id: 'bool',
    label: 'Feature Models',
    title: 'Use Z3 (--backend z3)',
    summary:
      'Fastest on large Boolean and feature-model workloads: solves Linux 2.6.32 (6,784 features) in 2.90 s and 256-feature Boolean models in 0.71 s (vs. 8.94 s Choco-solver, 1.96 s Alloy).',
    command: '$ clafersg --backend z3 --file model.cfr',
  },
  {
    id: 'moo',
    label: 'Integers & MOO',
    title: 'Use Choco-solver (--backend choco · default for static)',
    summary:
      'Fastest on dense integer linear systems (0.58 s for 64 vars), permutations (0.40 s), complete Pareto fronts (201 vectors in 0.60 s), automotive E/E MOO (3–6 s), VM/backup packing (0.63–0.74 s), and exact non-isomorphic graph enumeration (1.52 s).',
    command: '$ clafersg --backend choco --moo --file model.cfr',
  },
  {
    id: 'theories',
    label: 'Reals & Bitvectors',
    title: 'Use Z3 (--backend auto selects Z3 automatically)',
    summary:
      'Supports exact rationals/reals, IEEE 754 binary64 doubles, unbounded integers, strings, and native fixed-width bitvectors (bv<N>) with 0 unsupported features across all 693 SAT/SMT by Example encodings.',
    command: '$ clafersg --file model.cfr',
  },
  {
    id: 'temporal',
    label: 'Temporal & Proofs',
    title: 'Use Z3 (--backend z3) for long traces, objectives & infinite proofs',
    summary:
      'Wins longer temporal cycles (32-state in 4.58 s vs. 10.45 s Alloy), nested past operators (0.58 s vs. >15 s), temporal objectives, and unbounded k-induction / Spacer proofs.',
    command: '$ clafersg --backend z3 --z3-k-induction --file model.cfr -v',
  },
  {
    id: 'rel',
    label: 'Relational Graphs',
    title: 'Use Choco-solver, Alloy (--backend alloy), or Z3',
    summary:
      'Choco-solver excels on closure-based routing (0.83 s) and exact non-isomorphic graph enumeration (1.52 s); Alloy with Tseitin preprocessing solves relational MOLS(3) in 0.85 s, 20-LOC Sudoku in 2.39 s, and 8-step Rubik’s Cube in 47.8 s.',
    command: '$ clafersg --backend alloy --file model.cfr',
  },
];

export const BACKEND_CAPABILITIES: CapabilityRow[] = [
  {
    feature: 'Structure, inheritance, references, strings',
    z3: { text: '✓ Native', strong: true },
    choco: { text: '✓ Bounded', strong: true },
    alloy: { text: '✓ (no strings)' },
  },
  {
    feature: 'Relational inverse(r), closure(r), rclosure(r)',
    z3: { text: '✓', strong: true },
    choco: { text: '✓', strong: true },
    alloy: { text: '✓ Native', strong: true },
  },
  {
    feature: 'Unbounded integers, exact real, IEEE 754 double',
    z3: { text: '✓ Exact', strong: true },
    choco: { text: 'Bounded int / dec' },
    alloy: { text: 'Bitwidth int only' },
  },
  {
    feature: 'Fixed-width bitvectors (bv<N>)',
    z3: { text: '✓ Native QF_BV', strong: true },
    choco: { text: '—' },
    alloy: { text: '—' },
  },
  {
    feature: 'Multi-objective Pareto optimization',
    z3: { text: '✓ Certified (int / real / bv)', strong: true },
    choco: { text: '✓ Fast complete fronts', strong: true },
    alloy: { text: '—' },
  },
  {
    feature: 'Bounded temporal traces (--tl N, past & future LTL)',
    z3: { text: '✓ + trace objectives', strong: true },
    choco: { text: '—' },
    alloy: { text: '✓ Electrum', strong: true },
  },
  {
    feature: 'Unbounded infinite-trace proofs (--z3-k-induction)',
    z3: { text: '✓ k-ind + Spacer + l2s', strong: true },
    choco: { text: '—' },
    alloy: { text: '—' },
  },
  {
    feature: 'Unsat cores & interactive REPL (--repl, --diff)',
    z3: { text: '✓', strong: true },
    choco: { text: '✓', strong: true },
    alloy: { text: '✓', strong: true },
  },
];

export const MATCHED_WORKLOADS: MatchedWorkload[] = [
  {
    title: 'Linux 2.6.32 (6,784 features)',
    winner: 'Z3 wins',
    winnerTone: 'z3',
    bars: [
      { backend: 'Z3', pct: 59, time: '2.90 s', highlight: true },
      { backend: 'Choco-solver', pct: 100, time: '4.94 s' },
    ],
  },
  {
    title: '256-feature Boolean (1,024 clauses)',
    winner: 'Z3 wins',
    winnerTone: 'z3',
    bars: [
      { backend: 'Z3', pct: 8, time: '0.71 s', highlight: true },
      { backend: 'Alloy', pct: 22, time: '1.96 s' },
      { backend: 'Choco-solver', pct: 100, time: '8.94 s' },
    ],
  },
  {
    title: 'Dense linear integer system (64 vars)',
    winner: 'Choco-solver wins',
    winnerTone: 'choco',
    bars: [
      { backend: 'Choco-solver', pct: 4, time: '0.58 s', highlight: true },
      { backend: 'Z3', pct: 100, time: '>15 s', muted: true },
    ],
  },
  {
    title: 'Complete 201-vector Pareto front',
    winner: 'Choco-solver wins',
    winnerTone: 'choco',
    bars: [
      { backend: 'Choco-solver', pct: 45, time: '0.60 s', highlight: true },
      { backend: 'Z3', pct: 100, time: '1.33 s' },
    ],
  },
  {
    title: '32-state temporal cycle (SAT)',
    winner: 'Z3 wins',
    winnerTone: 'z3',
    bars: [
      { backend: 'Z3', pct: 44, time: '4.58 s', highlight: true },
      { backend: 'Alloy', pct: 100, time: '10.45 s' },
    ],
  },
  {
    title: '24 nested past operators (bound 4)',
    winner: 'Z3 wins',
    winnerTone: 'z3',
    bars: [
      { backend: 'Z3', pct: 4, time: '0.58 s', highlight: true },
      { backend: 'Alloy', pct: 100, time: '>15 s', muted: true },
    ],
  },
];

export const SSBE_COVERAGE: SsbeCoverageRow[] = [
  {
    backend: 'Z3',
    passed: 565,
    resourceLimited: 125,
    unsupported: 0,
    passedWidth: 274,
    limitedWidth: 61,
    unsupportedWidth: 0,
  },
  {
    backend: 'Choco-solver',
    passed: 514,
    resourceLimited: 68,
    unsupported: 108,
    passedWidth: 249,
    limitedWidth: 33,
    unsupportedWidth: 52,
  },
  {
    backend: 'Alloy',
    passed: 248,
    resourceLimited: 277,
    unsupported: 164,
    passedWidth: 120,
    limitedWidth: 134,
    unsupportedWidth: 81,
  },
];

export const ICSE_STUDY_METRICS = [
  { value: '+71%', label: 'Higher efficiency' },
  { value: '−80%', label: 'Fewer mistakes' },
  { value: '−90%', label: 'Fewer clarifying questions' },
  { value: '+39%', label: 'Diagram completeness' },
];

export const EVALUATION_TIMELINE = [
  { period: '2010–2013', title: 'Linux & SPLOT', detail: '6,784 features, eCos, eShop (SLE, PhD, SoSyM)' },
  { period: '2014–2015', title: 'ICSE ’14 & Schools', detail: '+71% comprehension; DSM-TP live wikis' },
  { period: '2016–2019', title: 'Automotive & LTL', detail: 'SoSyM Best Paper; Programming ’19 evaluation' },
  { period: '2026 · v0.6.1', title: 'Java + Z3 + Lean 4', detail: '35×–402× compile; Linux 2.90 s; Lean proofs' },
  { period: '2026 · v0.7.0', title: '28-Ch. SAT/SMT', detail: 'bv<N>, indexed grids, comprehensions, closure, k-induction' },
];
