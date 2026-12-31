import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  BENCHMARKS,
  BENCHMARK_CASE_NAMES,
  caseRows,
  fastestRow,
  fidelityCase,
  fidelityCases,
  fidelityMeasuredRowCount,
  formatBytes,
  formatCount,
  formatMs,
  formatNormalized,
  formatPercent,
  measuredRowCount,
  measuredToolCount,
  shortSha,
  toolFor,
  triState,
} from '../src/data/benchmarks';
import {
  CONFORMANCE,
  CONFORMANCE_STATUS_LABEL,
  conformanceSourceRepo,
  embeddedProfileCount,
  embeddedProfiles,
  flavourLabel,
  parityAgreeText,
  parityAllAgree,
  parityFlavours,
} from '../src/data/conformance';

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
    expect(BENCHMARKS.schema).toBe('eikogram-benchmarks/2');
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
    expect(runScript).toContain("const SCHEMA = 'eikogram-benchmarks/2'");
    expect(runScript).toContain("schema: 'eikogram-benchmarks-fidelity/1'");
    expect(runScript).toContain('--fidelity-only');
    expect(existsSync('src/data/conformance.json')).toBe(true);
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

const REQUIRED_FIDELITY_ROW_KEYS = [
  'tool',
  'tool_version',
  'ok',
  'reference',
  'width',
  'height',
  'output_width',
  'output_height',
  'rmse',
  'rmse_percent',
  'differing_pixels',
  'differing_percent',
  'command',
  'notes',
];

describe('published fidelity metrics', () => {
  it('records the fidelity schema, metric definition and caveats', () => {
    const fidelity = BENCHMARKS.fidelity;
    expect(fidelity.schema).toBe('eikogram-benchmarks-fidelity/1');
    expect(fidelity.measured_on).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(fidelity.metric.length).toBeGreaterThan(10);
    for (const field of ['definition', 'normalization', 'reference_policy'] as const) {
      expect(fidelity[field].length, field).toBeGreaterThan(40);
    }
    expect(fidelity.reproduce).toContain('--fidelity-only');
    expect(fidelity.reproduce).toContain('benchmarks/run.mjs');
    expect(fidelity.caveats.length).toBeGreaterThanOrEqual(5);
    for (const caveat of fidelity.caveats) {
      expect(caveat.length).toBeGreaterThan(30);
    }
    for (const key of ['load_average_start', 'load_average_end'] as const) {
      expect(fidelity[key].length, key).toBe(3);
      for (const value of fidelity[key]) expect(typeof value).toBe('number');
    }
  });

  it('compares raster-output cases against the stated reference', () => {
    const cases = fidelityCases();
    expect(cases.length).toBeGreaterThanOrEqual(3);
    for (const name of ['svg-to-png', 'pdf-to-png', 'eps-to-png', 'png-to-dib']) {
      expect(cases.map((caseDef) => caseDef.name), name).toContain(name);
      expect(fidelityCase(name), name).toBeDefined();
    }
    for (const caseDef of cases) {
      expect(BENCHMARK_CASE_NAMES, caseDef.name).toContain(caseDef.name);
      expect(caseDef.reference.length, caseDef.name).toBeGreaterThan(0);
      expect(caseDef.reference_label.length, caseDef.name).toBeGreaterThan(0);
      expect(caseDef.reference_basis.length, caseDef.name).toBeGreaterThan(20);
      expect(caseDef.note.length, caseDef.name).toBeGreaterThan(20);
      expect(caseDef.rows.length, caseDef.name).toBeGreaterThan(0);
      expect(caseDef.width, caseDef.name).toBeGreaterThan(0);
      expect(caseDef.height, caseDef.name).toBeGreaterThan(0);
      const okRows = caseDef.rows.filter((row) => row.ok);
      expect(okRows.length, caseDef.name).toBeGreaterThan(0);
      expect(okRows.some((row) => !row.reference), caseDef.name).toBe(true);
      for (const row of caseDef.rows) {
        for (const key of REQUIRED_FIDELITY_ROW_KEYS) {
          expect(row, `${caseDef.name}/${row.tool} missing ${key}`).toHaveProperty(key);
        }
        expect(row.tool_version.length, `${caseDef.name}/${row.tool}`).toBeGreaterThan(0);
        if (row.ok) {
          expect(row.rmse, `${caseDef.name}/${row.tool} rmse`).toBeGreaterThanOrEqual(0);
          expect(row.rmse, `${caseDef.name}/${row.tool} rmse`).toBeLessThanOrEqual(1);
          expect(row.rmse_percent).toBeCloseTo((row.rmse as number) * 100, 2);
          expect(row.differing_pixels).toBeGreaterThanOrEqual(0);
          expect(row.differing_percent).toBeGreaterThanOrEqual(0);
          expect(row.differing_percent).toBeLessThanOrEqual(100);
          expect(row.output_width).toBeGreaterThan(0);
          expect(row.output_height).toBeGreaterThan(0);
          expect(row.command.length, `${caseDef.name}/${row.tool} command`).toBeGreaterThan(0);
          if (row.reference) {
            expect(row.rmse, `${caseDef.name} reference rmse`).toBe(0);
            expect(row.differing_pixels, `${caseDef.name} reference pixels`).toBe(0);
          }
        } else {
          expect(row.rmse).toBeNull();
          expect(row.notes.length).toBeGreaterThan(0);
        }
      }
      for (const row of okRows) {
        expect(toolFor(row.tool)?.version, `${caseDef.name}/${row.tool} version`).toBe(
          row.tool_version,
        );
      }
    }
  });

  it('records the measured pixel-difference results', () => {
    const svg = fidelityCase('svg-to-png');
    expect(svg?.reference).toBe('resvg');
    const svgClaricle = svg?.rows.find((row) => row.tool === 'claricle');
    expect(svgClaricle?.ok).toBe(true);
    expect(svgClaricle?.reference).toBe(false);
    expect(svgClaricle?.rmse).toBeGreaterThan(0);
    expect(svgClaricle?.rmse).toBeLessThan(1);
    expect(svgClaricle?.width).toBe(320);
    expect(svgClaricle?.height).toBe(240);
    const svgRef = svg?.rows.find((row) => row.reference);
    expect(svgRef?.tool).toBe('resvg');
    expect(svgRef?.rmse).toBe(0);
    expect(svgRef?.differing_pixels).toBe(0);
    for (const tool of ['rsvg-convert', 'magick', 'inkscape']) {
      const row = svg?.rows.find((entry) => entry.tool === tool);
      expect(row?.ok, tool).toBe(true);
      expect(row?.rmse, tool).toBeGreaterThan(0);
      expect(row?.rmse, tool).toBeLessThan(svgClaricle!.rmse as number);
    }

    const pdf = fidelityCase('pdf-to-png');
    expect(pdf?.reference).toBe('mutool');
    expect(
      pdf?.rows.every((row) => row.ok && row.rmse === 0 && row.differing_pixels === 0),
    ).toBe(true);

    const eps = fidelityCase('eps-to-png');
    expect(eps?.reference).toBe('gs');
    const epsClaricle = eps?.rows.find((row) => row.tool === 'claricle');
    expect(epsClaricle?.ok).toBe(true);
    expect(epsClaricle?.rmse).toBeGreaterThan(0);
    expect(epsClaricle?.differing_pixels).toBeGreaterThan(0);

    const dib = fidelityCase('png-to-dib');
    expect(dib?.reference).toBe('source');
    expect(
      dib?.rows.every((row) => row.ok && row.rmse === 0 && row.differing_pixels === 0),
    ).toBe(true);

    expect(fidelityMeasuredRowCount()).toBe(
      fidelityCases().reduce(
        (total, caseDef) => total + caseDef.rows.filter((row) => row.ok).length,
        0,
      ),
    );
  });

  it('formats fidelity figures', () => {
    expect(formatNormalized(0.062871)).toBe('0.0629');
    expect(formatNormalized(0)).toBe('0.0000');
    expect(formatNormalized(null)).toBe('—');
    expect(formatPercent(6.2871)).toBe('6.29%');
    expect(formatPercent(0)).toBe('0.00%');
    expect(formatPercent(null)).toBe('—');
    expect(formatCount(14915)).toBe('14,915');
    expect(formatCount(0)).toBe('0');
    expect(formatCount(null)).toBe('—');
  });
});

describe('recorded conformance evidence', () => {
  it('records the eikogram-pdf 0.8.19 veraPDF 1.30.2 parity result as recorded evidence', () => {
    expect(CONFORMANCE.schema).toBe('eikogram-conformance/1');
    expect(CONFORMANCE.status).toBe('recorded');
    expect(CONFORMANCE.measured_live).toBe(false);
    expect(CONFORMANCE.note.length).toBeGreaterThan(40);
    expect(CONFORMANCE.note.toLowerCase()).toContain('not re-run');
    expect(CONFORMANCE_STATUS_LABEL.toLowerCase()).toContain('recorded');
    expect(CONFORMANCE_STATUS_LABEL.toLowerCase()).toContain('not a live measurement');
    const from = CONFORMANCE.recorded_from;
    expect(from.package).toBe('eikogram-pdf');
    expect(from.version).toBe('0.8.19');
    expect(from.repository).toBe('https://github.com/eikogram/eikogram-pdf-ruby');
    expect(conformanceSourceRepo()).toBe('eikogram/eikogram-pdf-ruby');
    expect(from.pull_request).toBe('https://github.com/eikogram/eikogram-pdf-ruby/pull/209');
    expect(from.harness).toBe('spec/eikogram/pdf/conformance/verapdf_parity_spec.rb');
    expect(from.harness_url).toContain('spec/eikogram/pdf/conformance/verapdf_parity_spec.rb');
    expect(from.reproduce).toContain('rspec');
    expect(from.reproduce).toContain('verapdf_parity_spec.rb');
  });

  it('asserts the 180/180 verdicts across 12 flavours over 15 fixtures', () => {
    const parity = CONFORMANCE.verapdf_parity;
    expect(parity.validator).toBe('veraPDF');
    expect(parity.validator_version).toBe('1.30.2');
    expect(parity.verdicts_agree).toBe(180);
    expect(parity.verdicts_total).toBe(180);
    expect(parityAllAgree()).toBe(true);
    expect(parityAgreeText()).toBe('180/180');
    expect(parityFlavours()).toEqual([
      '1b',
      '2b',
      '2u',
      '3b',
      '3u',
      '4',
      '4e',
      '4f',
      'ua1',
      'ua2',
      'wt1a',
      'wt1r',
    ]);
    expect(parityFlavours().length).toBe(12);
    for (const id of parityFlavours()) {
      expect(flavourLabel(id), id).not.toBe(id);
      expect(flavourLabel(id).length, id).toBeGreaterThan(3);
    }
    expect(parity.fixtures).toBe(15);
    expect(parity.fixtures_corpus).toBe(3);
    expect(parity.fixtures_generated).toBe(12);
    expect(parity.fixtures_corpus + parity.fixtures_generated).toBe(parity.fixtures);
    expect(parity.flavours.length * parity.fixtures).toBe(parity.verdicts_agree);
    expect(parity.verdicts_agree).toBe(parity.verdicts_total);
  });

  it('lists the embedded PDF profiles: PDF/A 11 flavours, PDF/UA-1/UA-2 and WTPDF wt1a/wt1r', () => {
    const families = embeddedProfiles();
    const byKey = Object.fromEntries(families.map((family) => [family.key, family]));
    expect(Object.keys(byKey).sort()).toEqual(['pdf_a', 'pdf_ua', 'wtpdf']);
    expect(byKey.pdf_a.profiles).toEqual([
      'a1a',
      'a1b',
      'a2a',
      'a2b',
      'a2u',
      'a3a',
      'a3b',
      'a3u',
      'a4',
      'a4e',
      'a4f',
    ]);
    expect(byKey.pdf_a.profiles.length).toBe(11);
    expect(byKey.pdf_ua.profiles).toEqual(['ua1', 'ua2']);
    expect(byKey.wtpdf.profiles).toEqual(['wt1a', 'wt1r']);
    expect(embeddedProfileCount()).toBe(15);
    for (const family of families) {
      expect(family.label.length, family.key).toBeGreaterThan(3);
      expect(family.profiles.length, family.key).toBeGreaterThan(0);
    }
    expect(CONFORMANCE.boundary.length).toBeGreaterThan(40);
  });
});
