import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  MEASUREMENTS,
  MEASUREMENT_SCHEMA,
  budgetRatios,
  derivedStatus,
  formatBytes,
  formatMs,
  formatRatio,
  type BenchmarkCase,
} from '../src/data/measurements';

const raw = readFileSync(new URL('../src/data/measurements.json', import.meta.url), 'utf8');
const parsed = JSON.parse(raw);

const PROFILES = [
  'base',
  'lucid_fix',
  'metanorma-sample',
  'no_external_css',
  'svg_1_1_full_static',
  'svg_1_2_rfc',
  'svg_1_2_rfc_with_rdf',
  'svg_2_secure_static',
];

describe('published measurements', () => {
  it('parses as JSON from the committed file and declares schema 1', () => {
    expect(parsed.schema).toBe(1);
    expect(MEASUREMENTS.schema).toBe(MEASUREMENT_SCHEMA);
    expect(MEASUREMENTS.note.length).toBeGreaterThan(0);
  });

  describe('benchmark summary', () => {
    const { summary, source, workflow, artifact, run } = MEASUREMENTS.benchmark;

    it('is the eikogram-bench-summary/1 artifact of the svg-ruby workflow', () => {
      expect(summary.schema).toBe('eikogram-bench-summary/1');
      expect(summary.repo).toBe('eikogram/eikogram-svg-ruby');
      expect(summary.commit).toMatch(/^[0-9a-f]{40}$/);
      expect(source).toBe('https://github.com/eikogram/eikogram-svg-ruby');
      expect(workflow).toContain('/.github/workflows/benchmark.yml');
      expect(artifact).toBe('eikogram-svg-benchmark');
      expect(run).toMatch(/\/actions\/runs\/\d+$/);
      expect(summary.environment.os.length).toBeGreaterThan(0);
      expect(summary.environment.arch.length).toBeGreaterThan(0);
      expect(summary.environment.cpu.length).toBeGreaterThan(0);
      expect(summary.environment.ruby.length).toBeGreaterThan(0);
    });

    it('carries every measured and budget field for every case', () => {
      expect(summary.cases.length).toBeGreaterThan(0);
      for (const row of summary.cases as BenchmarkCase[]) {
        expect(row.id.length).toBeGreaterThan(0);
        expect(row.input.path.length).toBeGreaterThan(0);
        expect(row.input.sha256).toMatch(/^[0-9a-f]{64}$/);
        expect(Number.isInteger(row.iterations) && row.iterations > 0).toBe(true);
        expect(row.wall_ms.median).toBeGreaterThan(0);
        expect(row.wall_ms.p95).toBeGreaterThanOrEqual(row.wall_ms.median);
        expect(row.allocations).toBeGreaterThanOrEqual(0);
        expect(row.peak_rss_bytes).toBeGreaterThan(0);
        expect(row.budget.median_ms).toBeGreaterThan(0);
        expect(row.budget.allocations).toBeGreaterThan(0);
        expect(row.budget.peak_rss_bytes).toBeGreaterThan(0);
        expect(['pass', 'over_budget']).toContain(row.status);
        expect(row.status).toBe(derivedStatus(row));
      }
    });

    it('derives the ratio to budget from the measured value and the pinned budget', () => {
      for (const row of summary.cases as BenchmarkCase[]) {
        const ratios = budgetRatios(row);
        expect(ratios.median_ms.ratio).toBeCloseTo(row.wall_ms.median / row.budget.median_ms, 12);
        expect(ratios.allocations.ratio).toBeCloseTo(row.allocations / row.budget.allocations, 12);
        expect(ratios.peak_rss_bytes.ratio).toBeCloseTo(
          row.peak_rss_bytes / row.budget.peak_rss_bytes,
          12
        );
        expect(formatRatio(ratios.median_ms)).toMatch(/^\d+\.\d{2}× budget$/);
      }
    });

    it('formats measured values in their units', () => {
      expect(formatMs(0.032789)).toBe('0.033 ms');
      expect(formatMs(0.00637)).toBe('0.0064 ms');
      expect(formatBytes(28540928)).toBe('27.2 MiB');
    });
  });

  describe('conformance percentages', () => {
    const { profiles, definitions, source, generated_by: generatedBy } = MEASUREMENTS.conformance;

    it('publishes one row for every shipped profile, in name order', () => {
      expect(profiles.map((row) => row.profile)).toEqual(PROFILES);
      expect(source).toBe('https://github.com/eikogram/eikogram-svg-conform');
      expect(generatedBy).toBe('script/conformance_metrics.rb');
    });

    it('defines every measure it publishes', () => {
      expect(Object.keys(definitions).sort()).toEqual([
        'fixture_pass_percent',
        'registered_percent',
        'rules',
        'svg2_delta_percent',
      ]);
      for (const sentence of Object.values(definitions)) {
        expect(sentence.trim().length).toBeGreaterThan(0);
        expect(sentence).toMatch(/[.]$/);
      }
    });

    it('derives every percentage from its published counts', () => {
      for (const row of profiles) {
        expect(row.rules).toBeGreaterThan(0);
        expect(row.registered).toBeLessThanOrEqual(row.rules);
        const registered = Math.round((1000 * row.registered) / row.rules) / 10;
        expect(row.registered_percent, row.profile).toBe(registered);

        expect(row.svg2_deltas.in_scope).toBeGreaterThan(0);
        expect(row.svg2_deltas.addressed).toBeLessThanOrEqual(row.svg2_deltas.in_scope);
        const svg2 = Math.round((1000 * row.svg2_deltas.addressed) / row.svg2_deltas.in_scope) / 10;
        expect(row.svg2_deltas.percent, row.profile).toBe(svg2);

        if (row.fixtures) {
          expect(row.fixtures.total).toBeGreaterThan(0);
          expect(row.fixtures.passed).toBeLessThanOrEqual(row.fixtures.total);
          const fixtures = Math.round((1000 * row.fixtures.passed) / row.fixtures.total) / 10;
          expect(row.fixtures.percent, row.profile).toBe(fixtures);
        }
      }
    });

    it('publishes the data file as the module renders it', () => {
      expect(MEASUREMENTS.benchmark).toEqual(parsed.benchmark);
      expect(MEASUREMENTS.conformance).toEqual(parsed.conformance);
    });
  });
});
