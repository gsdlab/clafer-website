import assert from 'node:assert/strict';
import test from 'node:test';

import {
  extractAnchors,
  githubSlug,
  normalizeManualHeadings,
  rewriteManualLinks,
  verifyVersionManuals,
} from './sync-manuals.mjs';

const sampleVersion = {
  version: '0.6.1',
  released: '2026-12-22',
  repos: {
    clafer: {
      owner: 'gsdlab',
      repo: 'clafer',
      tag: '0.6.1',
      commit: '2e7ac7ee09ab52b346e1eb5a6537bee598082793',
    },
    chocosolver: {
      owner: 'gsdlab',
      repo: 'chocosolver',
      tag: '0.6.1',
      commit: '7b190027b0eaacedf8be7dddcf60f40c944f94d7',
    },
  },
  manuals: [
    {
      slug: 'cheat-sheet',
      title: 'Clafer Cheat Sheet',
      shortTitle: 'Cheat Sheet',
      section: 'language-reference',
      description: 'Syntax and backend compatibility.',
      repo: 'clafer',
      path: 'doc/CheatSheet.md',
    },
    {
      slug: 'z3',
      title: 'Z3 Backend Guide',
      shortTitle: 'Z3 Backend',
      section: 'solvers-and-toolchains',
      description: 'Z3 guide.',
      repo: 'chocosolver',
      path: 'z3/README.md',
    },
    {
      slug: 'migrating-to-java',
      title: 'Migrating to the Java Toolchain',
      shortTitle: 'Migration Guide',
      section: 'solvers-and-toolchains',
      description: 'Migration guide.',
      repo: 'chocosolver',
      path: 'MIGRATING_TO_JAVA.md',
    },
  ],
};

test('normalizeManualHeadings strips leading H1 and demotes secondary H1 headings', () => {
  const input = '# Clafer Cheat Sheet\n\nIntro\n\n## Syntax\n\n# Backend Compatibility\n\n```sh\n# not a heading\n```\n';
  const normalized = normalizeManualHeadings(input);
  assert.equal(
    normalized,
    'Intro\n\n## Syntax\n\n## Backend Compatibility\n\n```sh\n# not a heading\n```\n'
  );
  const anchors = extractAnchors(normalized);
  assert.ok(anchors.has('syntax'));
  assert.ok(anchors.has('backend-compatibility'));
});

test('normalizeManualHeadings strips leading Setext H1 and demotes body Setext H1', () => {
  const input = 'Compile-time index folds\n========================\n\nIntro paragraph.\n\nDetails\n=======\n\nBody.\n';
  const normalized = normalizeManualHeadings(input);
  assert.equal(normalized, 'Intro paragraph.\n\n## Details\n\nBody.\n');
  const anchors = extractAnchors(normalized);
  assert.ok(anchors.has('details'));
});

test('rewriteManualLinks maps rendered manuals to sibling paths and pins repo-only & master links', () => {
  const z3Manual = sampleVersion.manuals[1];
  const md = [
    '## Overview',
    '',
    '- Cross-manual relative: [Migration](../MIGRATING_TO_JAVA.md#steps)',
    '- Non-rendered relative: [Benchmark](../solver/src/test/benchmark/backends/README.md)',
    '- Hardcoded master rendered: [Cheat Sheet](https://github.com/gsdlab/clafer/blob/master/doc/CheatSheet.md#backend-compatibility)',
    '- Hardcoded master repo file: [Errata](https://github.com/gsdlab/clafer/blob/master/doc/temporal-semantics-errata.md#open)',
    '- Hardcoded master same repo: [AlloyInput](https://github.com/gsdlab/chocosolver/blob/master/frontend/src/main/java/org/clafer/alloy/AlloyInput.java)',
    '- Hardcoded master renamed repo: [Parser](https://github.com/gsdlab/clafer-java/blob/master/frontend/Parser.java)',
    '- Hardcoded main: [Reals](https://github.com/gsdlab/clafer/blob/main/doc/decimal-numbers.md)',
    '- External master repo untouched: [Alloy](https://github.com/AlloyTools/org.alloytools.alloy/blob/master/README.md)',
    '- Same-file anchor: [Details](#details)',
    '- Inline code `[not a link](../missing.md)` stays verbatim.',
    '',
    '```markdown',
    '[fenced](../missing.md)',
    '```',
    '',
    '## Details',
    '',
    'Done.',
  ].join('\n');

  const rewritten = rewriteManualLinks(md, z3Manual, sampleVersion);
  assert.match(rewritten, /\[Migration\]\(\.\.\/migrating-to-java\/#steps\)/);
  assert.match(
    rewritten,
    /\[Benchmark\]\(https:\/\/github\.com\/gsdlab\/chocosolver\/blob\/0\.6\.1\/solver\/src\/test\/benchmark\/backends\/README\.md\)/
  );
  assert.match(rewritten, /\[Cheat Sheet\]\(\.\.\/cheat-sheet\/#backend-compatibility\)/);
  assert.match(
    rewritten,
    /\[Errata\]\(https:\/\/github\.com\/gsdlab\/clafer\/blob\/0\.6\.1\/doc\/temporal-semantics-errata\.md#open\)/
  );
  assert.match(
    rewritten,
    /\[AlloyInput\]\(https:\/\/github\.com\/gsdlab\/chocosolver\/blob\/0\.6\.1\/frontend\/src\/main\/java\/org\/clafer\/alloy\/AlloyInput\.java\)/
  );
  assert.match(
    rewritten,
    /\[Parser\]\(https:\/\/github\.com\/gsdlab\/chocosolver\/blob\/0\.6\.1\/frontend\/Parser\.java\)/
  );
  assert.match(
    rewritten,
    /\[Reals\]\(https:\/\/github\.com\/gsdlab\/clafer\/blob\/0\.6\.1\/doc\/decimal-numbers\.md\)/
  );
  assert.match(
    rewritten,
    /\[Alloy\]\(https:\/\/github\.com\/AlloyTools\/org\.alloytools\.alloy\/blob\/master\/README\.md\)/
  );
  assert.match(rewritten, /\[Details\]\(#details\)/);
  assert.match(rewritten, /`\[not a link\]\(\.\.\/missing\.md\)`/);
  assert.match(rewritten, /\[fenced\]\(\.\.\/missing\.md\)/);

  const renderedBySlug = new Map([
    ['cheat-sheet', '## Backend Compatibility\n'],
    ['z3', rewritten],
    ['migrating-to-java', '## Steps\n'],
  ]);
  verifyVersionManuals(sampleVersion, renderedBySlug);
});

test('verifyVersionManuals rejects broken local anchors, broken cross-manual anchors, and unresolved paths', () => {
  const base = new Map([
    ['cheat-sheet', '## Backend Compatibility\n'],
    ['z3', '## Overview\n'],
    ['migrating-to-java', '## Steps\n'],
  ]);

  const brokenLocal = new Map(base);
  brokenLocal.set('z3', '## Overview\n\nSee [missing](#does-not-exist).\n');
  assert.throws(() => verifyVersionManuals(sampleVersion, brokenLocal), /broken anchor/);

  const brokenCross = new Map(base);
  brokenCross.set('z3', '## Overview\n\nSee [missing](../migrating-to-java/#nope).\n');
  assert.throws(() => verifyVersionManuals(sampleVersion, brokenCross), /broken anchor/);

  const unresolved = new Map(base);
  unresolved.set('z3', '## Overview\n\nSee [raw](other.md).\n');
  assert.throws(() => verifyVersionManuals(sampleVersion, unresolved), /unresolved relative link/);
});

test('rewriteManualLinks rejects links that escape repository root', () => {
  assert.throws(
    () => rewriteManualLinks('[bad](../../outside.md)', sampleVersion.manuals[1], sampleVersion),
    /escapes repository root/
  );
});

test('githubSlug matches GitHub heading anchor rules', () => {
  assert.equal(githubSlug('Scopes and `.cfr-scope` Files'), 'scopes-and-cfr-scope-files');
  assert.equal(githubSlug('Language & Backend Semantics'), 'language--backend-semantics');
  assert.equal(githubSlug('`let` Value Capture'), 'let-value-capture');
});
