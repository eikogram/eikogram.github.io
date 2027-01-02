import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { describe, expect, it, onTestFinished } from 'vitest';
import { collectBenchmarks, mergeSummary } from '../scripts/collect-benchmarks.mjs';
import type { BenchmarkTrend } from '../src/data/benchmarks';
import { benchmark } from '../src/data/measurements.json';

const sample: BenchmarkTrend = {
  schema: 'eikogram-bench-trend/1',
  repo: 'eikogram/eikogram-emf-ruby',
  project: 'eikogram-emf',
  sample: true,
  cases: [{
    id: 'example', label: 'Example',
    budget: { median_ms: 2, peak_rss_bytes: 200 },
    points: [{ date: '2026-12-16', median_ms: 1, peak_rss_bytes: 100 }],
  }],
};
// Use the published workflow artifact with the identity of a collector target.
const summary = { ...benchmark.summary, repo: sample.repo };
const next = { ...summary, commit: 'a'.repeat(40), cases: summary.cases.slice(0, 1) };

describe('benchmark collection', () => {
  it('updates the registered files offline and leaves them byte-identical on retry', async () => {
    mkdirSync('tmp/scratch', { recursive: true });
    const dir = mkdtempSync('tmp/scratch/bench-');
    onTestFinished(() => rmSync(dir, { recursive: true }));
    const read = (name: string) => readFileSync(`${dir}/${name}.json`, 'utf8');
    const repos = [
      'claricle/claricle', 'eikogram/eikogram-emf-ruby',
      'eikogram/eikogram-postscript-ruby', 'claricle/svgpng',
    ];
    const snapshot = () => repos.map((repo) => read(repo.split('/')[1]));
    for (const repo of [...repos, 'eikogram/eikogram-emf']) {
      const name = repo.split('/')[1];
      const { project } = JSON.parse(readFileSync(`src/data/benchmarks/${name}.json`, 'utf8'));
      writeFileSync(`${dir}/${name}.json`, JSON.stringify({ ...sample, repo, project }));
    }
    const untouched = read('eikogram-emf');
    const latest = (repo: string) => ({ summary: { ...summary, repo }, date: '2026-12-17' });
    await collectBenchmarks(dir, latest);
    const bytes = snapshot();
    bytes.forEach((file, index) => {
      expect(JSON.parse(file)).toMatchObject({ repo: repos[index], sample: false });
    });
    await collectBenchmarks(dir, latest);
    expect(snapshot()).toEqual(bytes);
    expect(read('eikogram-emf')).toBe(untouched);
  });

  it('replaces illustrations with measurements and appends by case', () => {
    const first = mergeSummary(sample, summary, '2026-12-17');
    expect(first.sample).toBe(false);
    expect(first.cases.map((row: { id: string }) => row.id)).toEqual(['svg-parse', 'svg-serialize']);
    const row = summary.cases[0];
    expect(first.cases[0].budget).toEqual({
      median_ms: row.budget.median_ms,
      peak_rss_bytes: row.budget.peak_rss_bytes,
    });
    expect(first.cases[0].points).toEqual([{
      date: '2026-12-17', commit: summary.commit,
      median_ms: row.wall_ms.median, peak_rss_bytes: row.peak_rss_bytes,
    }]);
    const second = mergeSummary(first, next, '2026-12-18');
    expect(second.cases[0].points).toEqual([
      ...first.cases[0].points,
      { ...first.cases[0].points[0], date: '2026-12-18', commit: next.commit },
    ]);
    expect(second.cases[1]).toEqual(first.cases[1]);
  });

  it('produces identical bytes for reordered cases and a replay of an older revision', () => {
    const first = mergeSummary(sample, summary, '2026-12-17');
    const reordered = { ...summary, cases: [...summary.cases].reverse() };
    expect(JSON.stringify(mergeSummary(sample, reordered, '2026-12-17'))).toBe(JSON.stringify(first));
    const second = mergeSummary(first, next, '2026-12-18');
    const bytes = JSON.stringify(second);
    expect(JSON.stringify(mergeSummary(second, summary, '2026-12-19'))).toBe(bytes);
  });

  it('rejects a foreign repository, invalid revision, duplicate case or invalid metric', () => {
    const row = summary.cases[0];
    for (const invalid of [
      benchmark.summary,
      { ...summary, commit: '' },
      { ...summary, cases: [row, row] },
      { ...summary, cases: [{ ...row, peak_rss_bytes: 0 }] },
    ]) {
      expect(() => mergeSummary(sample, invalid, '2026-12-17')).toThrow();
    }
  });
});
