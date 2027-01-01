import type { APIContext } from 'astro';
import { BINARY_DISTRIBUTIONS_URL, ONLINE_APPS, ONLINE_WIKIS_AND_CASES } from '../data/site';
import { DOC_ANCHORS, EXAMPLE_ANCHORS, FIRST_MODEL_GUIDE } from '../data/firstModel';
import { EXAMPLES, VERIFIED_CLAFER_BUILD, VERIFIED_CLAFER_VERSION } from '../data/examples';
import { getDefaultManualVersion, manualRoutePath } from '../data/manuals';
import { getLatestRelease, getSortedPosts, url } from '../utils/url';

export async function GET(context: APIContext) {
  const origin = context.site ?? new URL('https://clafer.org');
  const abs = (p: string) => new URL(url(p), origin).toString();
  const posts = await getSortedPosts();
  const latest = await getLatestRelease();
  const ver = latest?.data.version ?? VERIFIED_CLAFER_VERSION;
  const defaultManuals = getDefaultManualVersion();

  const exampleSections = EXAMPLES.map(
    (ex, idx) => `### ${idx + 1}. ${ex.label} (${ex.fileName})

- Download standalone model: ${abs(ex.downloadPath)}
- Open hosted companion in Clafer IDE: ${ex.ideHref}
- Verified command (${VERIFIED_CLAFER_BUILD}): \`${ex.verifiedCommand}\`

\`\`\`clafer
${ex.fullCode}
\`\`\`

Verified solver summary:
\`\`\`text
${ex.verifiedOutput}
\`\`\``
  ).join('\n\n');

  const body = `# Clafer — Overview Digest for AI Agents

> Clafer (class, feature, reference) is an open-source lightweight modeling language developed at WISE Lab (University of Waterloo) and the MODELS Group (IT University of Copenhagen). It unifies feature modeling, class/meta-modeling, temporal/behavioral modeling, and multi-objective optimization in a single concise textual notation.

Scope: This digest is an overview synchronized with the website's verified example files (verified with \`${VERIFIED_CLAFER_BUILD}\`; latest site release v${ver}). For full authoritative language syntax and backend compatibility rules, always consult the Cheat Sheet and Z3 Guide linked below.

- Website: ${abs('/')}
- Latest Release: v${ver}
- Agent Skills Repository: https://github.com/gsdlab/clafer-skills
- Authoritative Language Cheat Sheet (v${defaultManuals.version}): ${abs(manualRoutePath('cheat-sheet'))}
- Authoritative Z3 Backend Guide (v${defaultManuals.version}): ${abs(manualRoutePath('z3'))}
- Binary Distributions (Java 21+ bundle with Choco-solver, Alloy, Z3): ${BINARY_DISTRIBUTIONS_URL}
- GitHub Organization: https://github.com/gsdlab

## Your First Model Quickstart (v${ver}, ${FIRST_MODEL_GUIDE.prerequisites})

Guide page: ${abs('/first-model/')}

Question: ${FIRST_MODEL_GUIDE.question}

\`\`\`clafer
${FIRST_MODEL_GUIDE.initialCode}
\`\`\`

Run locally with the Java toolchain (\`${FIRST_MODEL_GUIDE.verifiedBuild}\`):
\`\`\`bash
${FIRST_MODEL_GUIDE.localCommands}
\`\`\`

Expected output: 8 valid configurations. Adding \`[ dual => extraDisplay ]\` narrows the design space to 6 valid configurations.

Note on toolchains: \`claferc\` and \`clafersg\` are the recommended unified Java toolchain (https://github.com/gsdlab/clafer-java). The legacy Haskell reference implementation (\`clafer\` / \`claferIG\`) is maintained separately on Hackage.

### Stable Example & Documentation Anchors

Examples (${abs('/examples/')}):
${EXAMPLE_ANCHORS.map((a) => `- ${a.label}: ${abs(`/examples/#${a.id}`)}`).join('\n')}

Documentation (${abs('/documentation/')}):
${DOC_ANCHORS.map((a) => `- ${a.label}: ${abs(`/documentation/#${a.id}`)}`).join('\n')}

## Toolchain & Solver Selection (v${ver})

The unified Java bundle (requires Java 21+) provides \`claferc\` (compiler), \`clafersg\` (solution generator), and \`clafer-ls\` (language server) with three built-in solver backends:

- **Choco-solver** (default for static models): Fast on integer arithmetic, feature configurations, and enumerating all Pareto-optimal integer/decimal instances.
- **Alloy** (default for temporal models): Strong on relational structure, static/temporal assertions, counterexamples, and unsat cores (\`--backend alloy\`).
- **Z3** (\`--backend z3\`, automatic for static reals/doubles/large integer ranges): Unbounded integers, exact rationals/reals, IEEE 754 doubles, native strings, static and temporal Pareto optimization (\`--z3-temporal-objectives initial|worst\`).

Common CLI commands:
\`\`\`bash
claferc model.cfr                     # compile & validate syntax/types
clafersg --file model.cfr --n 1       # find 1 instance or trace (auto backend)
clafersg --backend z3 --file model.cfr --n 1
clafersg --backend alloy --file model.cfr --n 1
\`\`\`

## Complete, Verified Clafer Models

Every model below is the exact, complete standalone file from \`src/examples/\`, verified with \`${VERIFIED_CLAFER_BUILD}\`.

${exampleSections}

## Online Tools & Executable Wikis

${ONLINE_APPS.map((t) => `- **${t.name}** (${t.href}): ${t.description}`).join('\n')}
${ONLINE_WIKIS_AND_CASES.map((t) => `- **${t.name}** (${t.href}): ${t.description}`).join('\n')}

## Key Documentation & Repositories

${defaultManuals.manuals.map((m) => `- ${m.title} (v${defaultManuals.version}): ${abs(manualRoutePath(m.slug))}`).join('\n')}
- Evaluation Overview: ${abs('/evaluation/')}
- Choosing a Backend (Choco-solver, Z3, Alloy): ${abs('/evaluation/backends/')}
- SAT/SMT by Example Study (28 chapters, 693 encodings): ${abs('/evaluation/sat-smt/')}
- Case Studies & Impact (Linux 2.6.32, Automotive, AADL, ICSE '14): ${abs('/evaluation/case-studies/')}
- Java Compiler & Solvers (\`clafer-java\`, formerly \`chocosolver\`): https://github.com/gsdlab/clafer-java
- Haskell Reference Compiler (\`clafer\`): https://github.com/gsdlab/clafer
- VS Code Extension: https://github.com/gsdlab/clafer-vscode
- Sublime Text Integration: https://github.com/gsdlab/ClaferToolsST
- AI Agent Skills: https://github.com/gsdlab/clafer-skills
- Case Studies (Automotive & SAT/SMT by Example): https://github.com/gsdlab/ClaferCaseStudies
- Lean 4 / Bend 2 Mechanized Semantics: https://github.com/gsdlab/clafer-semantics
- Verified Clafer-to-Alloy Compiler (Lean 4): https://github.com/gsdlab/clafer-compiler-lean

## Recent Releases

${posts
  .slice(0, 10)
  .map(
    (p) =>
      `- **${p.data.date.toISOString().slice(0, 10)} — ${p.data.title}** (${abs(p.data.legacyPath)}): ${p.data.summary}`
  )
  .join('\n')}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
