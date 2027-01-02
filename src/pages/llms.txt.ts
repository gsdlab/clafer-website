import type { APIContext } from 'astro';
import { BINARY_DISTRIBUTIONS_URL, ONLINE_APPS, ONLINE_WIKIS_AND_CASES } from '../data/site';
import { DOC_ANCHORS, EXAMPLE_ANCHORS } from '../data/firstModel';
import { getDefaultManualVersion, manualRoutePath } from '../data/manuals';
import { getLatestRelease, getSortedPosts, url } from '../utils/url';

export async function GET(context: APIContext) {
  const origin = context.site ?? new URL('https://clafer.org');
  const abs = (p: string) => new URL(url(p), origin).toString();
  const posts = await getSortedPosts();
  const latest = await getLatestRelease();
  const ver = latest?.data.version ?? '0.7.0';
  const defaultManuals = getDefaultManualVersion();

  const lines = [
    '# Clafer',
    '',
    '> Clafer (class, feature, reference) is an open-source lightweight modeling language unifying class models, feature models, and temporal specifications, with automated solving via Choco-solver, Alloy, and Z3.',
    '',
    `Current release: v${ver}. For an overview digest with verified standalone .cfr models for agents, see [llms-full.txt](${abs('/llms-full.txt')}).`,
    '',
    '## For AI Agents',
    '',
    '- [Clafer Agent Skills](https://github.com/gsdlab/clafer-skills): Ready-to-use modeling, checking, and debugging skills for AI coding agents.',
    `- [Clafer Cheat Sheet (v${defaultManuals.version})](${abs(manualRoutePath('cheat-sheet'))}): Complete language syntax, type system, temporal operators, and backend compatibility matrix.`,
    `- [Z3 Backend Guide (v${defaultManuals.version})](${abs(manualRoutePath('z3'))}): Solving exact reals, doubles, unbounded integers, strings, and temporal optimization with Z3.`,
    '- [Agent Overview Digest (llms-full.txt)](' + abs('/llms-full.txt') + '): Verified standalone .cfr examples, CLI workflow, and solver selection summary.',
    '',
    '## Online Tools',
    '',
    ...ONLINE_APPS.map((t) => `- [${t.name}](${t.href}): ${t.description}`),
    ...ONLINE_WIKIS_AND_CASES.map((t) => `- [${t.name}](${t.href}): ${t.description}`),
    '',
    '## Site Pages',
    '',
    `- [Home](${abs('/')}): Overview, interactive examples, online tools, and latest releases.`,
    `- [Your First Model](${abs('/first-model/')}): Two-minute end-to-end quickstart (browser or local Java CLI, expected output, and constraint edit).`,
    `- [About Clafer](${abs('/about/')}): Core concepts and capabilities of lightweight modeling.`,
    `- [Examples](${abs('/examples/')}): Feature models, meta-models, class/object diagrams, temporal state machines, and Z3 optimization.`,
    ...EXAMPLE_ANCHORS.map((a) => `  - [${a.label}](${abs(`/examples/#${a.id}`)})`),
    `- [Documentation](${abs('/documentation/')}): Versioned manuals (v${defaultManuals.version}), language references, solver guides, tutorials, and formal semantics.`,
    ...defaultManuals.manuals.map((m) => `  - [${m.title}](${abs(manualRoutePath(m.slug))}): ${m.description}`),
    ...DOC_ANCHORS.map((a) => `  - [${a.label}](${abs(`/documentation/#${a.id}`)})`),
    `- [Evaluation](${abs('/evaluation/')}): Empirical evaluation, end-to-end benchmarks, and six Clafer modeling strengths.`,
    `  - [Choosing a Backend](${abs('/evaluation/backends/')}): Workload picker, capability matrix, and matched benchmarks for Choco-solver, Z3, and Alloy.`,
    `  - [SAT/SMT by Example Study](${abs('/evaluation/sat-smt/')}): All 28 chapters (693 encodings, 639 checked, 0 Z3 feature gaps, 14 textbook bugs uncovered).`,
    `  - [Case Studies & Impact](${abs('/evaluation/case-studies/')}): Linux 2.6.32, automotive E/E, SAE AADL, ICSE '14 user study, Lean 4 proofs, and teaching.`,
    `- [Install & Tools](${abs('/install/')}): Standalone Java bundle (${BINARY_DISTRIBUTIONS_URL}), VS Code & Sublime extensions, agent skills, and repositories.`,
    `- [Publications](${abs('/publications/')}): Academic papers, theses, and Lean 4 formalization artifacts.`,
    `- [People](${abs('/people/')}): Researchers and contributors at WISE Lab (University of Waterloo) and MODELS Group (IT University of Copenhagen).`,
    `- [Releases Archive](${abs('/releases/')}): All release announcements since 2012 (RSS: ${abs('/rss.xml')}).`,
    '',
    '## Recent Releases',
    '',
    ...posts.slice(0, 8).map(
      (p) =>
        `- [${p.data.title}](${abs(p.data.legacyPath)}) (${p.data.date.toISOString().slice(0, 10)}): ${p.data.summary}`
    ),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
