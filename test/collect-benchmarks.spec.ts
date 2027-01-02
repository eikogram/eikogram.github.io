import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { collectBenchmarks, latestSummary, mergeSummary, sources } from '../scripts/collect-benchmarks.mjs';
import type { BenchmarkTrend } from '../src/data/benchmarks';
import { benchmark } from '../src/data/measurements.json';

const [svg, emf, svgpng] = sources;
const { summary } = benchmark;
const night = { summary, commit: summary.commit, date: '2027-01-01' };
const next = { ...night, commit: 'a'.repeat(40), date: '2027-01-02' };
const sample: BenchmarkTrend = {
  schema: 'eikogram-bench-trend/1',
  repo: summary.repo,
  project: 'eikogram-svg-ruby',
  sample: true,
  cases: [{
    id: 'example', label: 'Example',
    budget: { median_ms: 2, peak_rss_bytes: 200 },
    points: [{ date: '2026-12-16', median_ms: 1, peak_rss_bytes: 100 }],
  }],
};

describe('nightly artifact selection', () => {
  it('takes the newest completed schedule on main with a retained artifact even on failure', () => {
    const run = { id: 2, head_sha: night.commit, created_at: night.date + 'T23:59:59Z', conclusion: 'failure' };
    const request = vi.fn()
      .mockReturnValueOnce({ total_count: 3, workflow_runs: [{ id: 3 }, run, { id: 1 }] })
      .mockReturnValueOnce({ artifacts: [{ name: svg.artifact, expired: true }] })
      .mockReturnValueOnce({ artifacts: [{ name: svg.artifact, expired: false }] });
    const download = vi.fn(() => summary);
    expect(latestSummary(svg, request, download)).toEqual(night);
    expect(request.mock.calls[0][0]).toContain('workflows/benchmark.yml/runs?event=schedule&branch=main&status=completed');
    expect(download).toHaveBeenCalledExactlyOnceWith(svg.repo, run, 'eikogram-svg-benchmark');
  });

  it('skips a missing workflow but surfaces access failures', () => {
    const missing = () => { throw Object.assign(new Error(), { stderr: 'HTTP 404' }); };
    expect(latestSummary(emf, missing)).toBeNull();
    expect(() => latestSummary(svg, () => { throw new Error('HTTP 403'); })).toThrow('403');
  });
});

describe('benchmark collection', () => {
  it('creates the Ruby SVG file, skips missing artifacts and writes identical bytes on retry', async () => {
    mkdirSync('tmp/scratch', { recursive: true });
    const dir = mkdtempSync('tmp/scratch/bench-');
    onTestFinished(() => rmSync(dir, { recursive: true }));
    const read = (name: string) => readFileSync(`${dir}/${name}.json`, 'utf8');
    const rust = readFileSync('src/data/benchmarks/eikogram-svg.json', 'utf8');
    writeFileSync(`${dir}/eikogram-svg.json`, rust);
    const latest = vi.fn(({ repo }: { repo: string }) => repo === svg.repo ? night : null);
    await collectBenchmarks(dir, latest);
    expect(latest.mock.calls.map(([source]) => source.repo)).toEqual([
      'eikogram/eikogram-svg-ruby', 'eikogram/eikogram-emf-ruby', 'claricle/svgpng',
    ]);
    const bytes = read('eikogram-svg-ruby');
    expect(JSON.parse(bytes)).toMatchObject({ repo: summary.repo, project: 'eikogram-svg-ruby', sample: false });
    await collectBenchmarks(dir, latest);
    expect(read('eikogram-svg-ruby')).toBe(bytes);
    expect(read('eikogram-svg')).toBe(rust);
  });

  it('replaces sample cases and appends by case without duplicating a revision or UTC night', () => {
    const first = mergeSummary(sample, night, svg);
    expect(first.sample).toBe(false);
    expect(first.cases.map((row: { id: string }) => row.id)).toEqual(['svg-parse', 'svg-serialize']);
    const row = summary.cases[0];
    expect(first.cases[0].budget).toEqual({
      median_ms: row.budget.median_ms, peak_rss_bytes: row.budget.peak_rss_bytes,
    });
    const point = {
      date: night.date, commit: night.commit,
      median_ms: row.wall_ms.median, peak_rss_bytes: row.peak_rss_bytes,
    };
    expect(first.cases[0].points).toEqual([point]);
    const revision = { ...summary, commit: next.commit, cases: [row] };
    const second = mergeSummary(first, { ...next, summary: revision }, svg);
    expect(second.cases[0].points).toEqual([point, { ...point, date: next.date, commit: next.commit }]);
    expect(second.cases[1]).toEqual(first.cases[1]);
    expect(mergeSummary(second, { ...night, date: '2027-01-03' }, svg)).toBe(second);
    const reversed = { ...summary, cases: [...summary.cases].reverse() };
    expect(JSON.stringify(mergeSummary(sample, { ...night, summary: reversed }, svg))).toBe(JSON.stringify(first));
  });

  it('replaces the same UTC night with the latest revision just as a fresh collection would', () => {
    const first = mergeSummary(sample, night, svg);
    const revised = {
      ...next, date: night.date,
      summary: {
        ...summary, commit: next.commit,
        cases: summary.cases.map((row) => ({ ...row, peak_rss_bytes: row.peak_rss_bytes + 1024 })),
      },
    };
    const updated = mergeSummary(first, revised, svg);
    expect(JSON.stringify(updated)).toBe(JSON.stringify(mergeSummary(sample, revised, svg)));
    expect(mergeSummary(updated, revised, svg)).toBe(updated);
    expect(first.cases[0].points[0].commit).toBe(night.commit);

    const priorCommit = 'b'.repeat(40);
    const prior = mergeSummary(sample, {
      date: '2026-12-31', commit: priorCommit, summary: { ...summary, commit: priorCommit },
    }, svg);
    const history = mergeSummary(prior, night, svg);
    expect(mergeSummary(history, revised, svg)).toEqual(mergeSummary(prior, revised, svg));
  });

  it('separates EMF backends and stages, converts MiB to bytes and leaves the budget empty', () => {
    const row = {
      fixture: 'spec/fixtures/simple/image1.emf', path: 'parse', revision: night.commit,
      median_ms: 1.25, peak_rss_mb: 32.5,
    };
    const rows = [
      { ...row, runner: { backend: 'ruby' } },
      { ...row, runner: { backend: 'native' } },
      { ...row, runner: { backend: 'native' }, path: 'parse_to_serialize' },
    ];
    const trend = { ...sample, repo: emf.repo, project: emf.project };
    const merged = mergeSummary(trend, { ...night, summary: rows }, emf);
    expect(merged.cases).toHaveLength(3);
    expect(merged.cases[0]).toMatchObject({
      id: 'native-spec-fixtures-simple-image1-emf-parse', budget: null,
      points: [{ median_ms: 1.25, peak_rss_bytes: 34078720 }],
    });
  });

  it('converts svgpng fixture seconds to milliseconds and preserves bytes', () => {
    const fixtures = { 'alpha.svg': { median_wall_seconds: 0.002, max_rss_bytes: 12345678 } };
    const report = { schema: 'svgpng.rasterize.v1', fixtures };
    const trend = { ...sample, repo: svgpng.repo, project: svgpng.project };
    const merged = mergeSummary(trend, { ...night, summary: report }, svgpng);
    expect(merged.cases).toMatchObject([{
      id: 'alpha-svg', budget: null, points: [{ median_ms: 2, peak_rss_bytes: 12345678 }],
    }]);
  });

  it('rejects a foreign repository, invalid revision, duplicate case or invalid metric', () => {
    const row = summary.cases[0];
    for (const invalid of [
      { ...summary, repo: emf.repo },
      { ...summary, commit: '' },
      { ...summary, cases: [row, row] },
      { ...summary, cases: [{ ...row, peak_rss_bytes: 0 }] },
    ]) {
      expect(() => mergeSummary(sample, { ...night, summary: invalid }, svg)).toThrow();
    }
  });
});
