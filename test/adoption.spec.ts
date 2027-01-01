import { describe, expect, it } from 'vitest';
import {
  ADOPTION,
  ADOPTION_SCHEMA,
  cratesDownloadsTotal,
  cratesRecentDownloadsTotal,
  formatCount,
  formatMetric,
  githubArchivedStarsTotal,
  githubNonForkRepoTotal,
  githubRepoTotal,
  githubStarsTotal,
  npmPublishedCount,
  pypiReleaseTotal,
  rubyGemsDownloadsTotal,
} from '../src/data/adoption';

const SEMVER = /^\d+\.\d+\.\d+$/;
const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

describe('adoption snapshot data', () => {
  it('carries the dated schema, capture window, methodology, sources and caveats', () => {
    expect(ADOPTION.schema).toBe(ADOPTION_SCHEMA);
    expect(ADOPTION.schema).toBe('eikogram-adoption-snapshot/1');
    expect(ADOPTION.snapshot_date).toBe('2027-01-01');
    expect(ADOPTION.snapshot_utc).toMatch(ISO_UTC);
    expect(ADOPTION.capture_window_utc.from).toMatch(ISO_UTC);
    expect(ADOPTION.capture_window_utc.to).toMatch(ISO_UTC);
    expect(ADOPTION.capture_window_utc.from <= ADOPTION.capture_window_utc.to).toBe(true);
    expect(ADOPTION.summary.length).toBeGreaterThan(40);
    expect(ADOPTION.methodology.length).toBeGreaterThanOrEqual(5);
    expect(ADOPTION.caveats.length).toBeGreaterThanOrEqual(4);
    for (const source of ADOPTION.sources) {
      expect(source.url).toMatch(/^https:\/\//);
      expect(source.label.length).toBeGreaterThan(0);
    }
    expect(ADOPTION.sources.map((source) => source.id)).toEqual([
      'rubygems',
      'crates',
      'pypi',
      'npm',
      'github',
    ]);
    const joined = [...ADOPTION.methodology, ...ADOPTION.caveats].join(' ');
    expect(joined).toContain('point in time');
    expect(joined).toContain('no download counts');
    expect(joined).toContain('2FA');
  });

  it('records the eight RubyGems packages with downloads, versions and source links', () => {
    expect(ADOPTION.rubygems.map((row) => row.name)).toEqual([
      'claricle',
      'eikogram-svg',
      'eikogram-pdf',
      'eikogram-ps',
      'eikogram-cgm',
      'eikogram-emf',
      'eikopixel-png',
      'eikomatrix-qr',
    ]);
    const expected: Record<string, { version: string; downloads: number; versionDownloads: number; versions: number }> = {
      claricle: { version: '0.3.15', downloads: 4218, versionDownloads: 118, versions: 20 },
      'eikogram-svg': { version: '0.14.12', downloads: 11453, versionDownloads: 125, versions: 99 },
      'eikogram-pdf': { version: '0.8.19', downloads: 6256, versionDownloads: 672, versions: 7 },
      'eikogram-ps': { version: '0.2.9', downloads: 1652, versionDownloads: 880, versions: 3 },
      'eikogram-cgm': { version: '0.1.4', downloads: 3126, versionDownloads: 1265, versions: 5 },
      'eikogram-emf': { version: '0.2.7', downloads: 9012, versionDownloads: 258, versions: 49 },
      'eikopixel-png': { version: '0.2.3', downloads: 2278, versionDownloads: 1258, versions: 4 },
      'eikomatrix-qr': { version: '0.1.10', downloads: 10267, versionDownloads: 186, versions: 78 },
    };
    for (const row of ADOPTION.rubygems) {
      const want = expected[row.name];
      expect(want, row.name).toBeDefined();
      expect(row.latest_version, row.name).toBe(want.version);
      expect(row.latest_version).toMatch(SEMVER);
      expect(row.downloads, row.name).toBe(want.downloads);
      expect(row.version_downloads, row.name).toBe(want.versionDownloads);
      expect(row.versions, row.name).toBe(want.versions);
      expect(row.version_downloads, row.name).toBeLessThanOrEqual(row.downloads);
      expect(row.latest_version_created_at, row.name).toMatch(ISO_UTC);
      expect(row.url).toBe(`https://rubygems.org/gems/${row.name}`);
      expect(row.api).toBe(`https://rubygems.org/api/v1/gems/${row.name}.json`);
      expect(row.versions_api).toBe(`https://rubygems.org/api/v1/versions/${row.name}.json`);
    }
    expect(rubyGemsDownloadsTotal()).toBe(48262);
  });

  it('records the seventeen crates.io crates including the eight codec crates', () => {
    expect(ADOPTION.crates.map((row) => row.name)).toEqual([
      'claricle',
      'eikogram',
      'eikogram-pdf',
      'eikogram-ps',
      'eikogram-cgm',
      'eikogram-emf',
      'eikogram-svg',
      'eikopixel',
      'eikopixel-png',
      'eikopixel-jpeg',
      'eikopixel-webp',
      'eikopixel-tiff',
      'eikopixel-gif',
      'eikopixel-bmp',
      'eikopixel-avif',
      'eikopixel-jxl',
      'eikopixel-heic',
    ]);
    const expected: Record<string, { version: string; downloads: number; versions: number }> = {
      claricle: { version: '0.4.13', downloads: 248, versions: 17 },
      eikogram: { version: '0.1.7', downloads: 10365, versions: 8 },
      'eikogram-pdf': { version: '0.1.2', downloads: 2143, versions: 3 },
      'eikogram-ps': { version: '0.1.6', downloads: 357, versions: 3 },
      'eikogram-cgm': { version: '0.1.2', downloads: 1163, versions: 3 },
      'eikogram-emf': { version: '0.1.1', downloads: 1204, versions: 2 },
      'eikogram-svg': { version: '0.2.3', downloads: 660, versions: 4 },
      eikopixel: { version: '0.2.0', downloads: 2495, versions: 3 },
      'eikopixel-png': { version: '0.2.2', downloads: 1341, versions: 4 },
      'eikopixel-jpeg': { version: '0.1.0', downloads: 75, versions: 1 },
      'eikopixel-webp': { version: '0.1.0', downloads: 75, versions: 1 },
      'eikopixel-tiff': { version: '0.1.0', downloads: 76, versions: 1 },
      'eikopixel-gif': { version: '0.1.0', downloads: 75, versions: 1 },
      'eikopixel-bmp': { version: '0.1.0', downloads: 76, versions: 1 },
      'eikopixel-avif': { version: '0.1.0', downloads: 64, versions: 1 },
      'eikopixel-jxl': { version: '0.1.0', downloads: 64, versions: 1 },
      'eikopixel-heic': { version: '0.1.0', downloads: 64, versions: 1 },
    };
    for (const row of ADOPTION.crates) {
      const want = expected[row.name];
      expect(want, row.name).toBeDefined();
      expect(row.latest_version, row.name).toBe(want.version);
      expect(row.latest_version).toMatch(SEMVER);
      expect(row.downloads, row.name).toBe(want.downloads);
      expect(row.recent_downloads, row.name).toBeLessThanOrEqual(row.downloads);
      expect(row.versions, row.name).toBe(want.versions);
      expect(row.latest_version_created_at, row.name).toMatch(ISO_UTC);
      expect(row.url).toBe(`https://crates.io/crates/${row.name}`);
      expect(row.api).toBe(`https://crates.io/api/v1/crates/${row.name}`);
    }
    expect(cratesDownloadsTotal()).toBe(20545);
    expect(cratesRecentDownloadsTotal()).toBe(20545);
  });

  it('records the seven PyPI projects with versions, release counts and null downloads', () => {
    const expected: Record<string, { version: string; releases: number }> = {
      'eikogram-ps': { version: '0.1.2', releases: 2 },
      'eikogram-svg': { version: '0.1.0', releases: 1 },
      'eikogram-emf': { version: '0.1.0', releases: 1 },
      'eikogram-cgm': { version: '0.1.2', releases: 3 },
      'eikogram-pdf': { version: '0.1.1', releases: 2 },
      'eikopixel-png': { version: '0.1.0', releases: 1 },
      'eikomatrix-qr': { version: '0.1.0', releases: 1 },
    };
    expect(ADOPTION.pypi.map((row) => row.name)).toEqual(Object.keys(expected));
    for (const row of ADOPTION.pypi) {
      const want = expected[row.name];
      expect(want, row.name).toBeDefined();
      expect(row.latest_version, row.name).toBe(want.version);
      expect(row.latest_version).toMatch(SEMVER);
      expect(row.releases, row.name).toBe(want.releases);
      expect(row.downloads, row.name).toBeNull();
      expect(row.downloads_note, row.name).toContain('no download counts');
      expect(row.url).toBe(`https://pypi.org/project/${row.name}/`);
      expect(row.api).toBe(`https://pypi.org/pypi/${row.name}/json`);
    }
    expect(pypiReleaseTotal()).toBe(11);
  });

  it('records claricle-wasm as not yet published on npm', () => {
    expect(ADOPTION.npm).toHaveLength(1);
    const row = ADOPTION.npm[0];
    expect(row.name).toBe('claricle-wasm');
    expect(row.published).toBe(false);
    expect(row.http_status).toBe(404);
    expect(row.latest_version).toBeNull();
    expect(row.downloads).toBeNull();
    expect(row.note).toContain('2FA');
    expect(npmPublishedCount()).toBe(0);
  });

  it('records GitHub stars and repository counts for the four organizations', () => {
    expect(ADOPTION.github.orgs.map((org) => org.org)).toEqual([
      'eikogram',
      'claricle',
      'eikopixel',
      'eikomatrix',
    ]);
    const expected: Record<string, { repos: number; nonFork: number; forks: number; archived: number; stars: number; archivedStars: number }> = {
      eikogram: { repos: 32, nonFork: 32, forks: 0, archived: 8, stars: 9, archivedStars: 3 },
      claricle: { repos: 13, nonFork: 11, forks: 2, archived: 0, stars: 4, archivedStars: 0 },
      eikopixel: { repos: 9, nonFork: 9, forks: 0, archived: 0, stars: 1, archivedStars: 0 },
      eikomatrix: { repos: 7, nonFork: 7, forks: 0, archived: 0, stars: 0, archivedStars: 0 },
    };
    for (const org of ADOPTION.github.orgs) {
      const want = expected[org.org];
      expect(want, org.org).toBeDefined();
      expect(org.repos, org.org).toBe(want.repos);
      expect(org.non_fork_repos, org.org).toBe(want.nonFork);
      expect(org.forks, org.org).toBe(want.forks);
      expect(org.repos, org.org).toBe(org.non_fork_repos + org.forks);
      expect(org.archived, org.org).toBe(want.archived);
      expect(org.archived, org.org).toBeGreaterThanOrEqual(org.archived_non_fork_repos);
      expect(org.stars, org.org).toBe(want.stars);
      expect(org.archived_stars, org.org).toBe(want.archivedStars);
      const listed = org.starred_repos.reduce((total, repo) => total + repo.stars, 0);
      expect(listed + org.archived_stars, org.org).toBe(org.stars);
      for (const repo of org.starred_repos) {
        expect(repo.stars, `${org.org}/${repo.name}`).toBeGreaterThan(0);
        expect(repo.url, `${org.org}/${repo.name}`).toBe(
          `https://github.com/${org.org}/${repo.name}`
        );
      }
      expect(org.url).toBe(`https://github.com/${org.org}`);
    }
    expect(githubStarsTotal()).toBe(14);
    expect(githubArchivedStarsTotal()).toBe(3);
    expect(githubNonForkRepoTotal()).toBe(59);
    expect(githubRepoTotal()).toBe(61);
    expect(ADOPTION.github.method).toContain('Unauthenticated GitHub REST');
  });

  it('formats counts with ASCII separators and renders missing metrics as an em dash', () => {
    expect(formatCount(48262)).toBe('48,262');
    expect(formatCount(20545)).toBe('20,545');
    expect(formatCount(0)).toBe('0');
    expect(formatMetric(null)).toBe('—');
    expect(formatMetric(1234)).toBe('1,234');
  });
});
