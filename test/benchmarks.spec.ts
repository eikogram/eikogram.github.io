import { describe, expect, it } from 'vitest';
import { BENCHMARKS, type BenchmarkMetrics, type BenchmarkTrend } from '../src/data/benchmarks';
import { PROJECTS } from '../src/data/projects';

const files = import.meta.glob<BenchmarkTrend>('../src/data/benchmarks/*.json', {
  eager: true,
  import: 'default',
});

function checkMetrics(metrics: BenchmarkMetrics) {
  expect(Number.isFinite(metrics.median_ms)).toBe(true);
  expect(metrics.median_ms).toBeGreaterThan(0);
  expect(Number.isSafeInteger(metrics.peak_rss_bytes)).toBe(true);
  expect(metrics.peak_rss_bytes).toBeGreaterThan(0);
}

describe('nightly benchmarks', () => {
  it('loads one file per repository and resolves each project in the register', () => {
    expect(BENCHMARKS.length).toBeGreaterThan(0);
    const repos = new Set<string>();
    for (const trend of Object.values(files)) {
      expect(trend.repo).toMatch(/^[\w.-]+\/[\w.-]+$/);
      expect(repos.has(trend.repo), trend.repo).toBe(false);
      repos.add(trend.repo);
      const project = PROJECTS.find((entry) => entry.id === trend.project);
      expect(project?.github).toBe(`https://github.com/${trend.repo}`);
      expect(BENCHMARKS).toContainEqual({ ...trend, project });
    }
    expect(BENCHMARKS).toHaveLength(repos.size);
  });

  it('closes the versioned schema and records both metrics in nightly order', () => {
    for (const [file, trend] of Object.entries(files)) {
      expect(Object.keys(trend).sort(), file).toEqual(['cases', 'project', 'repo', 'sample', 'schema']);
      expect(trend.schema).toBe('eikogram-bench-trend/1');
      expect(typeof trend.sample).toBe('boolean');
      expect(trend.cases.length).toBeGreaterThan(0);
      expect(new Set(trend.cases.map((row) => row.id)).size).toBe(trend.cases.length);
      for (const row of trend.cases) {
        expect(Object.keys(row).sort()).toEqual(['budget', 'id', 'label', 'points']);
        expect(row.id).toMatch(/^[a-z0-9-]+$/);
        expect(row.label.trim().length).toBeGreaterThan(0);
        if (row.budget === null) {
          expect(trend.sample).toBe(false);
          expect(['eikogram/eikogram-emf-ruby', 'claricle/svgpng']).toContain(trend.repo);
        } else {
          expect(Object.keys(row.budget).sort()).toEqual(['median_ms', 'peak_rss_bytes']);
          checkMetrics(row.budget);
        }
        expect(row.points.length).toBeGreaterThan(0);
        let previous = '';
        const commits = new Set<string>();
        for (const point of row.points) {
          const keys = ['date', 'median_ms', 'peak_rss_bytes'];
          if (!trend.sample) {
            keys.unshift('commit');
            expect(point.commit).toMatch(/^[0-9a-f]{40}$/);
            expect(commits.has(point.commit!)).toBe(false);
            commits.add(point.commit!);
          }
          expect(Object.keys(point).sort()).toEqual(keys);
          expect(point.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
          expect(new Date(point.date).toISOString().slice(0, 10)).toBe(point.date);
          expect(point.date > previous, `${file} · ${row.id}`).toBe(true);
          previous = point.date;
          checkMetrics(point);
        }
      }
    }
  });
});
