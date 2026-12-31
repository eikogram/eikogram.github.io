import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  BENCHMARKS,
  BENCHMARK_CASE_NAMES,
  caseRows,
  fastestRow,
  formatBytes,
  formatMs,
  measuredRowCount,
  measuredToolCount,
  shortSha,
  toolFor,
  triState,
} from '../src/data/benchmarks';

const REQUIRED_ROW_KEYS = [
  'name',
  'input',
  'from',
  'to',
  'tool',
  'tool_version',
  'ok',
  'ms_median',
  'bytes',
  'sha256',
  'deterministic',
  'notes',
];

describe('published benchmark data', () => {
  it('is the generated harness schema with a disclosed environment', () => {
    expect(BENCHMARKS.schema).toBe('eikogram-benchmarks/1');
    expect(BENCHMARKS.measured_on).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(BENCHMARKS.environment.os.length).toBeGreaterThan(0);
    expect(BENCHMARKS.environment.kernel.length).toBeGreaterThan(0);
    expect(BENCHMARKS.environment.arch.length).toBeGreaterThan(0);
    expect(BENCHMARKS.environment.cpu.length).toBeGreaterThan(0);
    expect(BENCHMARKS.environment.cpu_count).toBeGreaterThan(0);
    expect(BENCHMARKS.environment.node.length).toBeGreaterThan(0);
    expect(BENCHMARKS.environment.ruby.length).toBeGreaterThan(0);
    for (const key of ['load_average_start', 'load_average_end'] as const) {
      const loads = BENCHMARKS.environment[key];
      expect(loads.length, key).toBe(3);
      for (const value of loads) expect(typeof value).toBe('number');
    }
    expect(typeof BENCHMARKS.claricle_native_available).toBe('boolean');
    expect(BENCHMARKS.claricle_native_available).toBe(true);
    expect(typeof BENCHMARKS.claricle_require_ms).toBe('number');
  });

  it('publishes measured tool versions, including the published claricle gem', () => {
    expect(BENCHMARKS.tools.length).toBeGreaterThanOrEqual(8);
    const ids = new Set(BENCHMARKS.tools.map((tool) => tool.id));
    for (const id of [
      'claricle',
      'resvg',
      'rsvg-convert',
      'magick',
      'inkscape',
      'mutool',
      'pdftoppm',
      'gs',
      'potrace',
    ]) {
      expect(ids, `tool ${id}`).toContain(id);
    }
    for (const tool of BENCHMARKS.tools) {
      expect(tool.version.length, tool.id).toBeGreaterThan(0);
      expect(['eikogram', 'incumbent'], tool.id).toContain(tool.kind);
      expect(tool.lane.length, tool.id).toBeGreaterThan(0);
    }
    expect(toolFor('claricle')?.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(toolFor('claricle')?.version).toBe('0.3.9');
  });

  it('records non-empty measured rows with the required schema fields', () => {
    expect(BENCHMARK_CASE_NAMES.length).toBeGreaterThanOrEqual(8);
    expect(BENCHMARKS.cases.length).toBeGreaterThan(0);
    expect(measuredRowCount()).toBeGreaterThan(0);
    expect(measuredToolCount()).toBeGreaterThan(1);
    for (const row of BENCHMARKS.cases) {
      for (const key of REQUIRED_ROW_KEYS) {
        expect(row, `${row.name}/${row.tool} missing ${key}`).toHaveProperty(key);
      }
      expect(BENCHMARK_CASE_NAMES, row.name).toContain(row.name);
      expect(row.input.startsWith('benchmarks/fixtures/'), row.input).toBe(true);
      expect(row.from.length).toBeGreaterThan(0);
      expect(row.to.length).toBeGreaterThan(0);
      expect(row.tool_version.length).toBeGreaterThan(0);
      expect(row.notes.length).toBeGreaterThan(0);
      expect(row.command.length).toBeGreaterThan(0);
      if (row.ok) {
        expect(typeof row.ms_median, `${row.name}/${row.tool} median`).toBe('number');
        expect(row.ms_median).toBeGreaterThan(0);
        expect(row.ms_samples.length).toBe(BENCHMARKS.methodology.runs);
        expect(row.bytes).toBeGreaterThan(0);
        expect(row.sha256).toMatch(/^[0-9a-f]{64}$/);
        expect(typeof row.deterministic).toBe('boolean');
        expect(row.valid).toBe(true);
      } else {
        expect(row.ms_median).toBeNull();
        expect(row.sha256).toBeNull();
      }
    }
  });

  it('has successful measured rows for claricle and for incumbent tools', () => {
    const ok = BENCHMARKS.cases.filter((row) => row.ok);
    const ours = ok.filter((row) => row.tool === 'claricle');
    const incumbents = ok.filter((row) => row.tool !== 'claricle');
    expect(ours.length).toBeGreaterThanOrEqual(6);
    expect(incumbents.length).toBeGreaterThanOrEqual(6);
    expect(ours.some((row) => row.deterministic === true)).toBe(true);
    expect(incumbents.some((row) => row.tool === 'resvg')).toBe(true);
    expect(incumbents.some((row) => row.tool === 'potrace')).toBe(true);
    // Reasons are recorded for failed attempts rather than a fabricated time.
    const failed = BENCHMARKS.cases.filter((row) => !row.ok);
    expect(failed.length).toBeGreaterThan(0);
    for (const row of failed) {
      expect(row.ms_median).toBeNull();
      expect(row.notes.length).toBeGreaterThan(0);
    }
  });

  it('records tools that were not measured with their reasons', () => {
    const names = BENCHMARKS.not_measured.map((entry) => entry.tool);
    for (const tool of ['fig2dev', 'vtracer', 'hayro', 'krilla']) {
      expect(names, `not-measured entry for ${tool}`).toContain(tool);
    }
    for (const entry of BENCHMARKS.not_measured) {
      expect(entry.reason.length, entry.tool).toBeGreaterThan(0);
    }
  });

  it('documents the methodology, the caveats and the reproducible command', () => {
    expect(BENCHMARKS.methodology.runs).toBeGreaterThanOrEqual(1);
    expect(BENCHMARKS.methodology.timeout_ms).toBeGreaterThan(0);
    for (const field of ['timing', 'validity', 'determinism', 'load', 'reproduce'] as const) {
      expect(BENCHMARKS.methodology[field].length, field).toBeGreaterThan(20);
    }
    expect(BENCHMARKS.methodology.reproduce).toContain('benchmarks/run.mjs');
    expect(new Set(Object.keys(BENCHMARKS.case_notes))).toEqual(
      new Set(BENCHMARKS.cases.map((row) => row.name)),
    );
    for (const note of Object.values(BENCHMARKS.case_notes)) {
      expect(note.length).toBeGreaterThan(10);
    }
  });

  it('ships the harness scripts and fixtures the page points at', () => {
    for (const file of [
      'benchmarks/run.mjs',
      'benchmarks/claricle_runner.rb',
      'src/pages/benchmarks.astro',
      'src/data/benchmarks.ts',
      'benchmarks/fixtures/drawing.svg',
      'benchmarks/fixtures/image1.emf',
      'benchmarks/fixtures/sample.pdf',
      'benchmarks/fixtures/sample.cgm',
      'benchmarks/fixtures/rect_and_line.eps',
      'benchmarks/fixtures/qr.png',
      'benchmarks/fixtures/trace.pbm',
    ]) {
      expect(existsSync(file), file).toBe(true);
    }
    const runScript = readFileSync('benchmarks/run.mjs', 'utf8');
    expect(runScript).toContain('benchmarks/run.mjs');
    expect(runScript).toContain("schema: 'eikogram-benchmarks/1'");
  });

  it('derives formatting, grouping and the fastest row from the data', () => {
    expect(formatMs(0.5)).toBe('0.500 ms');
    expect(formatMs(12.345)).toBe('12.35 ms');
    expect(formatMs(1500)).toBe('1.50 s');
    expect(formatMs(null)).toBe('—');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2.0 KiB');
    expect(formatBytes(null)).toBe('—');
    expect(shortSha('a'.repeat(64))).toBe('a'.repeat(12));
    expect(shortSha(null)).toBe('—');
    expect(triState(true)).toBe('Yes');
    expect(triState(false)).toBe('No');
    expect(triState(null)).toBe('—');
    for (const name of BENCHMARK_CASE_NAMES) {
      const rows = caseRows(name);
      expect(rows.length, name).toBeGreaterThan(0);
      const okRows = rows.filter((row) => row.ok);
      if (okRows.length > 0) {
        const fastest = fastestRow(rows);
        expect(fastest, name).not.toBeNull();
        const minimum = Math.min(...okRows.map((row) => row.ms_median as number));
        expect(fastest!.ms_median, name).toBe(minimum);
        expect(fastest!.ok, name).toBe(true);
      }
      for (const row of rows) {
        if (row.tool === 'claricle') {
          expect(toolFor(row.tool)?.name).toBe('claricle');
        }
      }
    }
  });
});
