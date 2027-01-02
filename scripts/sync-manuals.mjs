/**
 * Fetch and transform versioned Clafer manuals from pinned GitHub release tags into
 * Astro's gitignored content directory (`src/content/manuals/<version>/<slug>.md`).
 *
 * Single source of truth:
 * - Manuals stay in `gsdlab/clafer` and `gsdlab/clafer-java` (formerly `gsdlab/chocosolver`); nothing is duplicated in git.
 * - `src/data/manuals.json` pins each version's release tag, 40-char commit SHA, and file SHA-256.
 * - Raw files are cached in `.cache/manuals/` (gitignored) and verified by SHA-256 on every run.
 * - Optional local checkouts (`CLAFER_REPO_DIR`, `CHOCOSOLVER_REPO_DIR`) can supply the pinned
 *   commit via `git show <commit>:<path>` for offline development (still SHA-256 verified).
 *
 * Link rewriting:
 * - Links between manuals of the same release become relative sibling paths (`../<target-slug>/`),
 *   which work identically on `/documentation/<slug>/` and `/documentation/<version>/<slug>/`,
 *   under both `SITE_BASE=/` and `SITE_BASE=/clafer-website/`.
 * - Links to non-rendered repository files (and any hardcoded `blob/main/...` or `blob/master/...` links into the
 *   release's pinned repos) are rewritten to `https://github.com/<owner>/<repo>/blob/<tag>/...`.
 * - Same-file and cross-manual `#heading` anchors are verified against GitHub-style heading slugs.
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST_PATH = resolve(ROOT, 'src/data/manuals.json');
const OUTPUT_DIR = resolve(ROOT, 'src/content/manuals');
const CACHE_DIR = resolve(ROOT, '.cache/manuals');

const SCHEME_RE = /^[A-Za-z][A-Za-z0-9+.-]*:/;
const FENCE_OPEN_RE = /^\s{0,3}(`{3,}|~{3,})/;
const ATX_HEADING_RE = /^\s{0,3}(#{1,6})(?:[ \t]+(.*?))?[ \t]*$/;
const SETEXT_UNDERLINE_RE = /^\s{0,3}(=+|-+)[ \t]*$/;
const REF_DEF_RE = /^(\s{0,3}\[(?:\\.|[^\]\\])+\]:[ \t]*)(?:<([^>\n]+)>|([^\s]+))(.*)$/;
const HTML_ATTR_RE = /(<(?:a|img)\b[^>]*?\b(?:href|src)\s*=\s*)(["'])([^"']+)(\2)/iy;
const HTML_ANCHOR_RE = /\b(?:id|name)\s*=\s*(["'])([^"']+)\1/gi;
const GITHUB_DEFAULT_BRANCH_BLOB_RE =
  /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/(blob|raw|tree)\/(?:main|master)\/([^#]+?)(?:#(.*))?$/;
const COMMIT_SHA_RE = /^[0-9a-f]{40}$/;
const SHA256_RE = /^[0-9a-f]{64}$/;

export function sha256Hex(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function isExternalTarget(target) {
  return SCHEME_RE.test(target) || target.startsWith('//');
}

function fenceTransition(line, fence) {
  if (!fence) {
    const match = FENCE_OPEN_RE.exec(line);
    if (match) {
      const token = match[1];
      if (token[0] === '`' && line.slice(match[0].length).includes('`')) {
        return [null, false];
      }
      return [{ char: token[0], length: token.length }, true];
    }
    return [null, false];
  }
  const closeRe = new RegExp(`^\\s{0,3}\\${fence.char}{${fence.length},}[ \\t]*$`);
  if (closeRe.test(line)) {
    return [null, true];
  }
  return [fence, false];
}

function skipInlineCode(line, start) {
  let end = start;
  while (end < line.length && line[end] === '`') end++;
  const tickLen = end - start;
  let pos = end;
  while (pos < line.length) {
    if (line[pos] === '`') {
      let closeEnd = pos;
      while (closeEnd < line.length && line[closeEnd] === '`') closeEnd++;
      if (closeEnd - pos === tickLen) return closeEnd;
      pos = closeEnd;
    } else {
      pos++;
    }
  }
  return end;
}

function maskInlineCode(line) {
  let out = '';
  let i = 0;
  while (i < line.length) {
    if (line[i] === '`') {
      const nxt = skipInlineCode(line, i);
      if (nxt > i && line[nxt - 1] === '`' && nxt - i >= 2) {
        out += ' '.repeat(nxt - i);
      } else {
        out += line.slice(i, nxt);
      }
      i = nxt;
    } else {
      out += line[i];
      i++;
    }
  }
  return out;
}

function findBracketEnd(line, openIdx) {
  let depth = 1;
  let i = openIdx + 1;
  while (i < line.length) {
    const ch = line[i];
    if (ch === '\\' && i + 1 < line.length) {
      i += 2;
      continue;
    }
    if (ch === '`') {
      i = skipInlineCode(line, i);
      continue;
    }
    if (ch === '[') depth++;
    else if (ch === ']') {
      depth--;
      if (depth === 0) return i;
    }
    i++;
  }
  return -1;
}

function parseInlineDestination(line, openParen) {
  const n = line.length;
  let i = openParen + 1;
  while (i < n && (line[i] === ' ' || line[i] === '\t')) i++;
  if (i >= n || line[i] === ')') return null;

  let targetStart;
  let targetEnd;
  let targetText;
  let k;

  if (line[i] === '<') {
    targetStart = i + 1;
    let j = targetStart;
    while (j < n && line[j] !== '>') {
      if (line[j] === '\\' && j + 1 < n) {
        j += 2;
        continue;
      }
      j++;
    }
    if (j >= n) return null;
    targetEnd = j;
    targetText = line.slice(targetStart, targetEnd);
    k = j + 1;
  } else {
    targetStart = i;
    let j = i;
    let parenDepth = 0;
    while (j < n) {
      const ch = line[j];
      if (ch === '\\' && j + 1 < n) {
        j += 2;
        continue;
      }
      if (ch === ' ' || ch === '\t') break;
      if (ch === '(') parenDepth++;
      else if (ch === ')') {
        if (parenDepth === 0) break;
        parenDepth--;
      }
      j++;
    }
    targetEnd = j;
    targetText = line.slice(targetStart, targetEnd);
    if (!targetText) return null;
    k = j;
  }

  while (k < n && (line[k] === ' ' || line[k] === '\t')) k++;
  if (k < n && (line[k] === '"' || line[k] === "'" || line[k] === '(')) {
    const closeQuote = line[k] === '(' ? ')' : line[k];
    k++;
    while (k < n && line[k] !== closeQuote) {
      if (line[k] === '\\' && k + 1 < n) {
        k += 2;
        continue;
      }
      k++;
    }
    if (k >= n) return null;
    k++;
    while (k < n && (line[k] === ' ' || line[k] === '\t')) k++;
  }
  if (k >= n || line[k] !== ')') return null;
  return { targetStart, targetEnd, targetText, closeParen: k };
}

function transformLineLinks(line, lineno, replacer) {
  const refMatch = REF_DEF_RE.exec(line);
  if (refMatch) {
    const [, prefix, angle, bare, suffix] = refMatch;
    const target = angle !== undefined ? angle : bare;
    const next = replacer(lineno, target);
    const formatted = angle !== undefined ? `<${next}>` : next;
    return `${prefix}${formatted}${suffix}`;
  }

  let out = '';
  let i = 0;
  const n = line.length;
  while (i < n) {
    const ch = line[i];
    if (ch === '\\' && i + 1 < n) {
      out += line.slice(i, i + 2);
      i += 2;
      continue;
    }
    if (ch === '`') {
      const nxt = skipInlineCode(line, i);
      out += line.slice(i, nxt);
      i = nxt;
      continue;
    }
    if (ch === '[') {
      const closeBracket = findBracketEnd(line, i);
      if (closeBracket !== -1 && closeBracket + 1 < n && line[closeBracket + 1] === '(') {
        const parsed = parseInlineDestination(line, closeBracket + 1);
        if (parsed) {
          const next = replacer(lineno, parsed.targetText);
          out += line.slice(i, parsed.targetStart) + next + line.slice(parsed.targetEnd, parsed.closeParen + 1);
          i = parsed.closeParen + 1;
          continue;
        }
      }
    }
    if (ch === '<') {
      HTML_ATTR_RE.lastIndex = i;
      const htmlMatch = HTML_ATTR_RE.exec(line);
      if (htmlMatch) {
        const next = replacer(lineno, htmlMatch[3]);
        out += `${htmlMatch[1]}${htmlMatch[2]}${next}${htmlMatch[4]}`;
        i = HTML_ATTR_RE.lastIndex;
        continue;
      }
    }
    out += ch;
    i++;
  }
  return out;
}

function unescapeHtmlEntities(text) {
  return text
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&apos;', "'");
}

export function githubSlug(heading) {
  const stripped = unescapeHtmlEntities(
    heading
      .trim()
      .replace(/[ \t]+#+[ \t]*$/, '')
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/!?\[([^\]]*)\]\[[^\]]*\]/g, '$1')
      .replace(/<[^>]+>/g, '')
  )
    .replaceAll('`', '')
    .toLowerCase();

  let out = '';
  for (const ch of stripped) {
    if (ch === ' ' || ch === '-' || ch === '_' || /[\p{L}\p{N}\p{M}]/u.test(ch)) {
      out += ch;
    }
  }
  return out.replaceAll(' ', '-');
}

export function extractAnchors(markdownText) {
  const anchors = new Set();
  const counts = new Map();
  let fence = null;
  let previousText = null;

  const register = (raw) => {
    const base = githubSlug(raw);
    if (!base) return;
    const seen = counts.get(base) || 0;
    counts.set(base, seen + 1);
    anchors.add(seen === 0 ? base : `${base}-${seen}`);
  };

  for (const line of markdownText.split(/\r?\n/)) {
    let isFence;
    [fence, isFence] = fenceTransition(line, fence);
    if (isFence || fence) {
      previousText = null;
      continue;
    }
    const atx = ATX_HEADING_RE.exec(line);
    if (atx) {
      const headingText = atx[2] || '';
      if (headingText && !/^#+$/.test(headingText.trim())) {
        register(headingText);
      }
      previousText = null;
    } else if (previousText !== null && SETEXT_UNDERLINE_RE.test(line)) {
      register(previousText);
      previousText = null;
    } else {
      const trimmed = line.trim();
      previousText = trimmed && !/^[>\-*+|]/.test(trimmed) ? trimmed : null;
    }

    const masked = maskInlineCode(line);
    for (const match of masked.matchAll(HTML_ANCHOR_RE)) {
      const id = match[2].trim();
      if (id) {
        anchors.add(id);
        anchors.add(id.toLowerCase());
      }
    }
  }
  return anchors;
}

/**
 * Strip the leading top-level H1 (ATX `# Title` or Setext `Title\n===+`) since the page layout
 * renders the single H1, and demote any remaining body H1 headings to H2 so heading hierarchy
 * stays accessible. Remove the stale Java workflow version suffix from older release snapshots;
 * the page already identifies the manual's release.
 */
export function normalizeManualHeadings(markdownText) {
  const lines = markdownText.replace(/\r\n?/g, '\n').split('\n');
  let fence = null;
  let strippedLeadingH1 = false;
  let sawContent = false;
  const out = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let isFence;
    [fence, isFence] = fenceTransition(line, fence);
    if (isFence || fence) {
      sawContent = true;
      out.push(line);
      continue;
    }
    if (!sawContent && line.trim() === '') {
      continue;
    }
    const nextLine = i + 1 < lines.length ? lines[i + 1] : null;
    const isSetextH1 =
      line.trim() !== '' &&
      !/^[#>\-*+|]/.test(line.trim()) &&
      nextLine !== null &&
      /^\s{0,3}=+[ \t]*$/.test(nextLine);

    if (!sawContent && !strippedLeadingH1 && /^#\s+/.test(line)) {
      strippedLeadingH1 = true;
      sawContent = true;
      if (i + 1 < lines.length && lines[i + 1].trim() === '') {
        i++;
      }
      continue;
    }
    if (!sawContent && !strippedLeadingH1 && isSetextH1) {
      strippedLeadingH1 = true;
      sawContent = true;
      i++; // skip the `===` underline
      if (i + 1 < lines.length && lines[i + 1].trim() === '') {
        i++;
      }
      continue;
    }
    sawContent = true;
    if (/^#\s+/.test(line)) {
      out.push(`#${line}`);
    } else if (isSetextH1) {
      out.push(`## ${line.trim()}`);
      i++; // skip the `===` underline
    } else if (line === '## Compile and solve (implementation in Java) (0.6.1)') {
      out.push('## Compile and solve (implementation in Java)');
    } else {
      out.push(line);
    }
  }
  return out.join('\n').replace(/^\n+/, '').replace(/\n*$/, '\n');
}

function encodePathSegments(relPath) {
  return relPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

/**
 * Rewrite Markdown links for a rendered website manual in a given release version.
 *
 * - Relative links targeting another rendered manual of the same `(version, repo)` become
 *   `../<target-slug>/` (+ optional `#fragment`).
 * - Relative links targeting non-rendered files in the same repo become pinned GitHub
 *   `https://github.com/<owner>/<repo>/blob/<tag>/<repoRel>` URLs.
 * - Hardcoded `https://github.com/<owner>/<repo>/blob/main/<path>` links (or the former `master`) into any repo
 *   pinned by `versionConfig.repos` are rewritten to `../<target-slug>/` (if rendered) or
 *   to `https://github.com/<owner>/<repo>/<kind>/<tag>/<path>`.
 */
export function rewriteManualLinks(markdownText, manual, versionConfig) {
  const repoRef = versionConfig.repos[manual.repo];
  if (!repoRef) {
    throw new Error(`Unknown repo "${manual.repo}" for manual "${manual.slug}"`);
  }

  const manualByRepoPath = new Map();
  const repoByOwnerName = new Map();
  for (const [key, ref] of Object.entries(versionConfig.repos)) {
    repoByOwnerName.set(`${ref.owner.toLowerCase()}/${ref.repo.toLowerCase()}`, { key, ref });
    // Manuals written after the rename link to the new name, also from releases pinned by the old one.
    if (`${ref.owner}/${ref.repo}`.toLowerCase() === 'gsdlab/chocosolver') {
      repoByOwnerName.set('gsdlab/clafer-java', { key, ref });
    }
  }
  for (const item of versionConfig.manuals) {
    const itemRepo = versionConfig.repos[item.repo];
    if (!itemRepo) continue;
    manualByRepoPath.set(`${item.repo}:${posix.normalize(item.path)}`, item.slug);
  }

  const sourceDir = posix.dirname(manual.path);
  const lines = markdownText.replace(/\r\n?/g, '\n').split('\n');
  let fence = null;

  const rewrittenLines = lines.map((line, idx) => {
    const lineno = idx + 1;
    let isFence;
    [fence, isFence] = fenceTransition(line, fence);
    if (isFence || fence) return line;

    return transformLineLinks(line, lineno, (lineNo, rawTarget) => {
      const branchMatch = GITHUB_DEFAULT_BRANCH_BLOB_RE.exec(rawTarget);
      if (branchMatch) {
        const [, owner, repo, kind, rawPath, fragment] = branchMatch;
        const found = repoByOwnerName.get(`${owner.toLowerCase()}/${repo.toLowerCase()}`);
        if (!found) return rawTarget;
        const normalizedPath = posix.normalize(decodeURIComponent(rawPath));
        const suffix = fragment !== undefined ? `#${fragment}` : '';
        const renderedSlug = manualByRepoPath.get(`${found.key}:${normalizedPath}`);
        if (renderedSlug) {
          return renderedSlug === manual.slug ? (suffix || './') : `../${renderedSlug}/${suffix}`;
        }
        return `https://github.com/${found.ref.owner}/${found.ref.repo}/${kind}/${found.ref.tag}/${encodePathSegments(normalizedPath)}${suffix}`;
      }

      if (isExternalTarget(rawTarget)) {
        return rawTarget;
      }

      const hashIdx = rawTarget.indexOf('#');
      const pathPart = hashIdx === -1 ? rawTarget : rawTarget.slice(0, hashIdx);
      const hasHash = hashIdx !== -1;
      const fragment = hasHash ? rawTarget.slice(hashIdx + 1) : '';
      const suffix = hasHash ? `#${fragment}` : '';

      if (!pathPart) {
        return rawTarget;
      }
      if (pathPart.startsWith('/')) {
        throw new Error(
          `${manual.repo}:${manual.path}:${lineNo}: root-relative link ${JSON.stringify(rawTarget)} is not supported`
        );
      }

      const decoded = decodeURIComponent(pathPart);
      const joined = sourceDir && sourceDir !== '.' ? posix.join(sourceDir, decoded) : decoded;
      const repoRel = posix.normalize(joined);
      if (repoRel === '..' || repoRel.startsWith('../')) {
        throw new Error(
          `${manual.repo}:${manual.path}:${lineNo}: relative link escapes repository root: ${JSON.stringify(rawTarget)}`
        );
      }

      const targetSlug = manualByRepoPath.get(`${manual.repo}:${repoRel}`);
      if (targetSlug) {
        return targetSlug === manual.slug ? (suffix || './') : `../${targetSlug}/${suffix}`;
      }

      if (repoRel === '.') {
        return `https://github.com/${repoRef.owner}/${repoRef.repo}/tree/${repoRef.tag}${suffix}`;
      }
      return `https://github.com/${repoRef.owner}/${repoRef.repo}/blob/${repoRef.tag}/${encodePathSegments(repoRel)}${suffix}`;
    });
  });

  return rewrittenLines.join('\n');
}

/**
 * Verify that all internal links and local/cross-manual `#anchor` fragments inside a version's
 * rewritten manuals resolve cleanly.
 */
export function verifyVersionManuals(versionConfig, renderedBySlug) {
  const anchorsBySlug = new Map();
  for (const [slug, markdown] of renderedBySlug.entries()) {
    anchorsBySlug.set(slug, extractAnchors(markdown));
  }

  const errors = [];
  for (const manual of versionConfig.manuals) {
    const markdown = renderedBySlug.get(manual.slug);
    if (markdown === undefined) {
      errors.push(`${versionConfig.version}/${manual.slug}: missing rendered markdown`);
      continue;
    }
    let fence = null;
    const lines = markdown.split('\n');
    for (let idx = 0; idx < lines.length; idx++) {
      const line = lines[idx];
      let isFence;
      [fence, isFence] = fenceTransition(line, fence);
      if (isFence || fence) continue;

      transformLineLinks(line, idx + 1, (lineNo, rawTarget) => {
        if (isExternalTarget(rawTarget)) return rawTarget;
        const hashIdx = rawTarget.indexOf('#');
        const pathPart = hashIdx === -1 ? rawTarget : rawTarget.slice(0, hashIdx);
        const hasHash = hashIdx !== -1;
        const fragment = hasHash ? decodeURIComponent(rawTarget.slice(hashIdx + 1)).toLowerCase() : '';

        if (!pathPart || pathPart === './') {
          if (hasHash && !anchorsBySlug.get(manual.slug)?.has(fragment)) {
            errors.push(
              `${versionConfig.version}/${manual.slug}:${lineNo}: broken anchor ${JSON.stringify(rawTarget)}`
            );
          }
          return rawTarget;
        }

        const siblingMatch = /^\.\.\/([a-z0-9-]+)\/$/.exec(pathPart);
        if (!siblingMatch) {
          errors.push(
            `${versionConfig.version}/${manual.slug}:${lineNo}: unexpected unresolved relative link ${JSON.stringify(rawTarget)}`
          );
          return rawTarget;
        }
        const targetSlug = siblingMatch[1];
        if (!anchorsBySlug.has(targetSlug)) {
          errors.push(
            `${versionConfig.version}/${manual.slug}:${lineNo}: link targets unknown manual ${JSON.stringify(rawTarget)}`
          );
          return rawTarget;
        }
        if (hasHash && !anchorsBySlug.get(targetSlug).has(fragment)) {
          errors.push(
            `${versionConfig.version}/${manual.slug}:${lineNo}: broken anchor ${JSON.stringify(rawTarget)} (missing #${fragment} in ${targetSlug})`
          );
        }
        return rawTarget;
      });
    }
  }

  if (errors.length > 0) {
    throw new Error(`Manual link verification failed:\n  ${errors.join('\n  ')}`);
  }
}

function yamlString(value) {
  return JSON.stringify(String(value));
}

function buildFrontmatter(versionConfig, manual, isLatest) {
  const repoRef = versionConfig.repos[manual.repo];
  const sourceUrl = `https://github.com/${repoRef.owner}/${repoRef.repo}/blob/${repoRef.commit}/${manual.path}`;
  return [
    '---',
    `version: ${yamlString(versionConfig.version)}`,
    `manualSlug: ${yamlString(manual.slug)}`,
    `title: ${yamlString(manual.title)}`,
    `shortTitle: ${yamlString(manual.shortTitle)}`,
    `section: ${yamlString(manual.section)}`,
    `description: ${yamlString(manual.description)}`,
    `repo: ${yamlString(`${repoRef.owner}/${repoRef.repo}`)}`,
    `sourcePath: ${yamlString(manual.path)}`,
    `tag: ${yamlString(repoRef.tag)}`,
    `commit: ${yamlString(repoRef.commit)}`,
    `sourceUrl: ${yamlString(sourceUrl)}`,
    `released: ${yamlString(versionConfig.released)}`,
    `isLatest: ${isLatest ? 'true' : 'false'}`,
    '---',
    '',
  ].join('\n');
}

function localRepoOverride(repoKey) {
  const envName = `${repoKey.toUpperCase().replace(/[^A-Z0-9]/g, '_')}_REPO_DIR`;
  return process.env[envName] || null;
}

async function fetchRawSource(repoKey, repoRef, repoPath, expectedSha256, { updateHashes = false } = {}) {
  if (!COMMIT_SHA_RE.test(repoRef.commit)) {
    throw new Error(`Pinned commit for ${repoRef.owner}/${repoRef.repo}@${repoRef.tag} must be a 40-char SHA`);
  }
  if (!updateHashes && !SHA256_RE.test(expectedSha256 || '')) {
    throw new Error(`Missing or invalid sha256 for ${repoKey}:${repoPath}`);
  }

  const cacheFile = resolve(CACHE_DIR, repoRef.owner, repoRef.repo, repoRef.commit, repoPath);

  // 1. Verified local cache
  try {
    const cached = await readFile(cacheFile);
    const actual = sha256Hex(cached);
    if (updateHashes || actual === expectedSha256) {
      return { bytes: cached, sha256: actual };
    }
  } catch {
    // cache miss
  }

  // 2. Optional local git checkout override (e.g. CLAFER_REPO_DIR / CHOCOSOLVER_REPO_DIR)
  const localDir = localRepoOverride(repoKey);
  if (localDir) {
    const bytes = execFileSync('git', ['-C', localDir, 'show', `${repoRef.commit}:${repoPath}`], {
      maxBuffer: 16 * 1024 * 1024,
    });
    const actual = sha256Hex(bytes);
    if (!updateHashes && actual !== expectedSha256) {
      throw new Error(
        `SHA-256 mismatch from local repo ${localDir} for ${repoKey}@${repoRef.commit}:${repoPath}: expected ${expectedSha256}, got ${actual}`
      );
    }
    await mkdir(dirname(cacheFile), { recursive: true });
    await writeFile(cacheFile, bytes);
    return { bytes, sha256: actual };
  }

  // 3. Fetch immutable commit blob from GitHub raw content
  const url = `https://raw.githubusercontent.com/${repoRef.owner}/${repoRef.repo}/${repoRef.commit}/${encodePathSegments(repoPath)}`;
  let lastError;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'clafer-website-manual-sync/1.0' },
        signal: AbortSignal.timeout(20_000),
      });
      if (res.ok) {
        const bytes = Buffer.from(await res.arrayBuffer());
        const actual = sha256Hex(bytes);
        if (!updateHashes && actual !== expectedSha256) {
          throw new Error(
            `SHA-256 mismatch fetching ${url}: expected ${expectedSha256}, got ${actual}`
          );
        }
        await mkdir(dirname(cacheFile), { recursive: true });
        await writeFile(cacheFile, bytes);
        return { bytes, sha256: actual };
      }
      if (![429, 502, 503, 504].includes(res.status) || attempt === 4) {
        throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`);
      }
      lastError = new Error(`HTTP ${res.status} fetching ${url}`);
    } catch (err) {
      if (err?.message?.startsWith('SHA-256 mismatch') || err?.message?.startsWith('Failed to fetch') || attempt === 4) {
        throw err;
      }
      lastError = err;
    }
    await new Promise((r) => setTimeout(r, 1000 * 2 ** (attempt - 1)));
  }
  throw lastError;
}

export async function syncManuals({ updateHashes = false } = {}) {
  const manifest = JSON.parse(await readFile(MANIFEST_PATH, 'utf8'));
  const versions = manifest.versions || [];
  if (versions.length === 0) {
    throw new Error('src/data/manuals.json must define at least one version');
  }
  if (!versions.some((v) => v.version === manifest.defaultVersion)) {
    throw new Error(`defaultVersion "${manifest.defaultVersion}" not found in src/data/manuals.json`);
  }

  let hashesChanged = false;
  const generatedFiles = [];

  for (const versionConfig of versions) {
    const isLatest = versionConfig.version === manifest.defaultVersion;
    const renderedBySlug = new Map();

    for (const manual of versionConfig.manuals) {
      const repoRef = versionConfig.repos[manual.repo];
      if (!repoRef) {
        throw new Error(`Version ${versionConfig.version}: unknown repo "${manual.repo}" in manual "${manual.slug}"`);
      }
      const { bytes, sha256 } = await fetchRawSource(manual.repo, repoRef, manual.path, manual.sha256, {
        updateHashes,
      });
      if (updateHashes && manual.sha256 !== sha256) {
        manual.sha256 = sha256;
        hashesChanged = true;
      }
      const normalized = normalizeManualHeadings(bytes.toString('utf8'));
      const rewritten = rewriteManualLinks(normalized, manual, versionConfig);
      renderedBySlug.set(manual.slug, rewritten);
    }

    verifyVersionManuals(versionConfig, renderedBySlug);

    for (const manual of versionConfig.manuals) {
      const frontmatter = buildFrontmatter(versionConfig, manual, isLatest);
      const body = renderedBySlug.get(manual.slug);
      generatedFiles.push({
        relPath: `${versionConfig.version}/${manual.slug}.md`,
        content: `${frontmatter}${body}`,
      });
    }
  }

  await rm(OUTPUT_DIR, { recursive: true, force: true });
  await mkdir(OUTPUT_DIR, { recursive: true });
  for (const file of generatedFiles) {
    const dest = resolve(OUTPUT_DIR, file.relPath);
    await mkdir(dirname(dest), { recursive: true });
    await writeFile(dest, file.content, 'utf8');
  }

  if (updateHashes && hashesChanged) {
    await writeFile(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
    console.log('Updated sha256 entries in src/data/manuals.json');
  }

  console.log(
    `Synced ${generatedFiles.length} versioned manual(s) across ${versions.length} release(s) into src/content/manuals/.`
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const updateHashes = process.argv.includes('--update-hashes');
  await syncManuals({ updateHashes });
}
