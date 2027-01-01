/**
 * The dated adoption snapshot.
 *
 * `adoption.json` is the single source of truth for the metrics rendered on
 * `/community/#adoption` and served statically at `/adoption.json`. Every
 * figure in it was fetched from a public registry or GitHub REST API during
 * the capture window on the snapshot date; nothing is estimated, modelled or
 * adjusted here. This module only types the file and derives the totals,
 * org summaries and display strings the page and tests share.
 */

import snapshot from './adoption.json';

export interface RubyGemsRow {
  name: string;
  url: string;
  api: string;
  versions_api: string;
  latest_version: string;
  downloads: number;
  version_downloads: number;
  versions: number;
  latest_version_created_at: string;
}

export interface CrateRow {
  name: string;
  url: string;
  api: string;
  latest_version: string;
  downloads: number;
  recent_downloads: number;
  versions: number;
  latest_version_created_at: string;
}

export interface PyPiRow {
  name: string;
  url: string;
  api: string;
  latest_version: string;
  releases: number;
  downloads: number | null;
  downloads_note: string;
}

export interface NpmRow {
  name: string;
  url: string;
  api: string;
  published: boolean;
  http_status: number;
  latest_version: string | null;
  downloads: number | null;
  note: string;
}

export interface GitHubStarredRepo {
  name: string;
  url: string;
  stars: number;
}

export interface GitHubOrgSummary {
  org: string;
  url: string;
  api: string;
  /** Repositories under the organization at snapshot time, forks included. */
  repos: number;
  non_fork_repos: number;
  forks: number;
  archived: number;
  archived_non_fork_repos: number;
  /** Stargazers summed over non-fork repositories, archived repositories included. */
  stars: number;
  archived_stars: number;
  /** Non-fork, non-archived repositories with at least one star, most-starred first. */
  starred_repos: GitHubStarredRepo[];
}

export interface AdoptionSource {
  id: string;
  label: string;
  url: string;
}

export interface AdoptionSnapshot {
  schema: string;
  snapshot_date: string;
  snapshot_utc: string;
  capture_window_utc: { from: string; to: string };
  summary: string;
  methodology: string[];
  sources: AdoptionSource[];
  rubygems: RubyGemsRow[];
  crates: CrateRow[];
  pypi: PyPiRow[];
  npm: NpmRow[];
  github: {
    method: string;
    orgs: GitHubOrgSummary[];
  };
  caveats: string[];
}

export const ADOPTION = snapshot as AdoptionSnapshot;

export const ADOPTION_SCHEMA = 'eikogram-adoption-snapshot/1';

/** Sum of cumulative RubyGems downloads across the snapshot's gems. */
export const rubyGemsDownloadsTotal = (): number =>
  ADOPTION.rubygems.reduce((total, row) => total + row.downloads, 0);

/** Sum of cumulative crates.io downloads across the snapshot's crates. */
export const cratesDownloadsTotal = (): number =>
  ADOPTION.crates.reduce((total, row) => total + row.downloads, 0);

/** Sum of the crates.io recent (last 90 days) downloads. */
export const cratesRecentDownloadsTotal = (): number =>
  ADOPTION.crates.reduce((total, row) => total + row.recent_downloads, 0);

/** Sum of PyPI release counts across the snapshot's projects. */
export const pypiReleaseTotal = (): number =>
  ADOPTION.pypi.reduce((total, row) => total + row.releases, 0);

/** Published npm packages recorded in the snapshot (0 while claricle-wasm is pending). */
export const npmPublishedCount = (): number =>
  ADOPTION.npm.filter((row) => row.published).length;

/** Stargazers summed over every non-fork repository in the four organizations. */
export const githubStarsTotal = (): number =>
  ADOPTION.github.orgs.reduce((total, org) => total + org.stars, 0);

/** Stars sitting on archived non-fork repositories at snapshot time. */
export const githubArchivedStarsTotal = (): number =>
  ADOPTION.github.orgs.reduce((total, org) => total + org.archived_stars, 0);

/** Repositories in the four organizations at snapshot time, forks included. */
export const githubRepoTotal = (): number =>
  ADOPTION.github.orgs.reduce((total, org) => total + org.repos, 0);

/** Non-fork repositories in the four organizations at snapshot time. */
export const githubNonForkRepoTotal = (): number =>
  ADOPTION.github.orgs.reduce((total, org) => total + org.non_fork_repos, 0);

/** Group digits with ASCII commas, independent of the host locale. */
export const formatCount = (value: number): string =>
  String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** Display a nullable metric: an em dash for a value the source does not publish. */
export const formatMetric = (value: number | null): string =>
  value === null ? '—' : formatCount(value);
