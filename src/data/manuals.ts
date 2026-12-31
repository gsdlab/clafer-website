import manifestJson from './manuals.json';

export type ManualSection = 'language-reference' | 'solvers-and-toolchains';

export interface ManualRepoRef {
  owner: string;
  repo: string;
  tag: string;
  commit: string;
}

export interface ManualEntryConfig {
  slug: string;
  title: string;
  shortTitle: string;
  section: ManualSection;
  description: string;
  repo: string;
  path: string;
  sha256: string;
}

export interface ManualRepoLinkConfig {
  title: string;
  description: string;
  section: ManualSection;
  repo: string;
  path: string;
}

export interface ManualVersionConfig {
  version: string;
  released: string;
  releasePostPath?: string;
  repos: Record<string, ManualRepoRef>;
  manuals: ManualEntryConfig[];
  repoLinks?: ManualRepoLinkConfig[];
}

export interface ManualsManifest {
  defaultVersion: string;
  versions: ManualVersionConfig[];
}

export const MANUALS_MANIFEST: ManualsManifest = manifestJson as ManualsManifest;

export function getDefaultManualVersion(): ManualVersionConfig {
  const found = MANUALS_MANIFEST.versions.find((v) => v.version === MANUALS_MANIFEST.defaultVersion);
  if (!found) {
    throw new Error(`defaultVersion "${MANUALS_MANIFEST.defaultVersion}" not found in manuals.json`);
  }
  return found;
}

export function getManualVersion(version: string): ManualVersionConfig | undefined {
  return MANUALS_MANIFEST.versions.find((v) => v.version === version);
}

export function isLatestManualVersion(version: string): boolean {
  return version === MANUALS_MANIFEST.defaultVersion;
}

/**
 * Site-relative path (before BASE_URL) for a rendered manual.
 * Latest stable release is served at unversioned `/documentation/<slug>/`,
 * and every published release also has an immutable `/documentation/<version>/<slug>/` route.
 */
export function manualRoutePath(slug: string, version?: string): string {
  if (!version) return `/documentation/${slug}/`;
  return `/documentation/${version}/${slug}/`;
}

export function docsIndexRoutePath(version?: string): string {
  if (!version) return '/documentation/';
  return `/documentation/${version}/`;
}

export function githubBlobUrl(repoRef: ManualRepoRef, repoPath: string, fragment?: string): string {
  const cleanPath = repoPath.replace(/^\/+/, '');
  const suffix = fragment ? `#${fragment}` : '';
  return `https://github.com/${repoRef.owner}/${repoRef.repo}/blob/${repoRef.tag}/${cleanPath}${suffix}`;
}

export function githubRawUrl(repoRef: ManualRepoRef, repoPath: string): string {
  const cleanPath = repoPath.replace(/^\/+/, '');
  return `https://github.com/${repoRef.owner}/${repoRef.repo}/raw/${repoRef.tag}/${cleanPath}`;
}
