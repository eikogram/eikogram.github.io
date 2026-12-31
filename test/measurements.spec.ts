import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ALL_FORMATS,
  FORMATS,
  conformanceProfileCount,
  profilesFor,
} from '../src/data/formats';
import {
  CONFORMANCE_SECTIONS,
  MEASUREMENTS,
  MEASUREMENT_SCHEMA,
  budgetRatios,
  definitionEntries,
  derivedStatus,
  formatBytes,
  formatMs,
  formatRatio,
  sourceRepoName,
  type BenchmarkCase,
} from '../src/data/measurements';

const raw = readFileSync(new URL('../src/data/measurements.json', import.meta.url), 'utf8');
const parsed = JSON.parse(raw);

const SVG_PROFILES = [
  'base',
  'lucid_fix',
  'metanorma-sample',
  'no_external_css',
  'svg_1_1_full_static',
  'svg_1_2_rfc',
  'svg_1_2_rfc_with_rdf',
  'svg_2_secure_static',
];

const CONFORMANCE_PROFILES: Record<string, string[]> = {
  conformance: SVG_PROFILES,
  conformance_pdf: [
    'ltv',
    'pades/B-B',
    'pades/B-LT',
    'pades/B-LTA',
    'pades/B-T',
    'pdf_2_af',
    'pdf_a/a1a',
    'pdf_a/a1b',
    'pdf_a/a2a',
    'pdf_a/a2b',
    'pdf_a/a2u',
    'pdf_a/a3a',
    'pdf_a/a3b',
    'pdf_a/a3u',
    'pdf_a/a4',
    'pdf_a/a4e',
    'pdf_a/a4f',
    'pdf_a4_deep',
    'pdf_ua/ua1',
    'pdf_ua/ua2',
    'pdf_ua2_deep',
    'pdf_ua_tagging_deep',
    'pdf_vt/vt1',
    'pdf_vt/vt2',
    'pdf_x/x1a',
    'pdf_x/x3',
    'pdf_x/x4',
    'pdf_x/x6',
    'structure_elements',
    'tagged_pdf',
    'wtpdf/wt1a',
    'wtpdf/wt1r',
  ],
  conformance_cgm: ['webcgm-2.1'],
  conformance_emf: ['strict', 'tolerant'],
  conformance_postscript: [
    'postscript-level-1',
    'postscript-level-2',
    'postscript-level-3',
  ],
  conformance_png: ['archive', 'default', 'minimal', 'print', 'strict', 'web'],
};

const CONFORMANCE_SOURCES: Record<string, string> = {
  conformance: 'https://github.com/eikogram/eikogram-svg-ruby',
  conformance_pdf: 'https://github.com/eikogram/eikogram-pdf-ruby',
  conformance_cgm: 'https://github.com/eikogram/eikogram-cgm-ruby',
  conformance_emf: 'https://github.com/eikogram/eikogram-emf-ruby',
  conformance_postscript: 'https://github.com/eikogram/eikogram-ps-ruby',
  conformance_png: 'https://github.com/eikopixel/eikopixel-png-ruby',
};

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

  describe('conformance sections', () => {
    it('publishes one section per lens family, in page order, from its lens repository', () => {
      expect(CONFORMANCE_SECTIONS.map((section) => section.family)).toEqual([
        'svg',
        'pdf',
        'cgm',
        'emf',
        'postscript',
        'png',
      ]);
      for (const section of CONFORMANCE_SECTIONS) {
        expect(section.measurement.source, section.key).toBe(CONFORMANCE_SOURCES[section.key]);
        expect(section.measurement.generated_by, section.key).toBe('script/conformance_metrics.rb');
        expect(section.measurement.schema, section.key).toBe(1);
        expect(sourceRepoName(section.measurement.source), section.key).toMatch(/^(eikogram|eikopixel)\//);
      }
    });

    it('publishes one row for every shipped profile, in name order', () => {
      for (const section of CONFORMANCE_SECTIONS) {
        const names = section.measurement.profiles.map((row) => row.profile);
        expect(names, section.key).toEqual(CONFORMANCE_PROFILES[section.key]);
        expect(names, section.key).toEqual([...names].sort());
      }
    });

    it('defines every measure it publishes', () => {
      expect(Object.keys(MEASUREMENTS.conformance.definitions).sort()).toEqual([
        'fixture_pass_percent',
        'registered_percent',
        'rules',
        'svg2_delta_percent',
      ]);
      expect(Object.keys(MEASUREMENTS.conformance_pdf.definitions).sort()).toEqual([
        'fixture_pass_percent',
        'profile',
        'registered_percent',
        'rules',
      ]);
      expect(Object.keys(MEASUREMENTS.conformance_cgm.definitions).sort()).toEqual([
        'fixture_pass_percent',
        'registered_percent',
        'rules',
      ]);
      expect(Object.keys(MEASUREMENTS.conformance_emf.definitions).sort()).toEqual([
        'downgraded_rules',
        'fixture_pass_percent',
        'registered_percent',
        'requirements',
        'rules',
      ]);
      expect(Object.keys(MEASUREMENTS.conformance_postscript.definitions).sort()).toEqual([
        'available_operators',
        'fixture_pass_percent',
        'registered_percent',
        'restricted_operators',
        'rules',
      ]);
      expect(Object.keys(MEASUREMENTS.conformance_png.definitions).sort()).toEqual([
        'fixture_pass_percent',
        'optional_chunks',
        'prohibited_chunks',
        'registered_percent',
        'required_chunks',
        'rules',
      ]);
      for (const section of CONFORMANCE_SECTIONS) {
        for (const sentence of Object.values(section.measurement.definitions)) {
          expect(sentence.trim().length, section.key).toBeGreaterThan(0);
          expect(sentence, section.key).toMatch(/[.]$/);
        }
      }
    });

    it('orders definitions for reading and labels every known measure', () => {
      const entries = definitionEntries(MEASUREMENTS.conformance_emf.definitions);
      expect(entries.map((entry) => entry.key)).toEqual([
        'rules',
        'registered_percent',
        'fixture_pass_percent',
        'requirements',
        'downgraded_rules',
      ]);
      expect(entries.every((entry) => entry.label !== entry.key)).toBe(true);
    });

    it('derives every percentage from its published counts', () => {
      for (const section of CONFORMANCE_SECTIONS) {
        for (const row of section.measurement.profiles) {
          const label = `${section.key}:${row.profile}`;
          expect(row.rules, label).toBeGreaterThan(0);
          expect(row.registered, label).toBeLessThanOrEqual(row.rules);
          const registered = Math.round((1000 * row.registered) / row.rules) / 10;
          expect(row.registered_percent, label).toBe(registered);

          if (row.svg2_deltas) {
            expect(row.svg2_deltas.in_scope, label).toBeGreaterThan(0);
            expect(row.svg2_deltas.addressed, label).toBeLessThanOrEqual(
              row.svg2_deltas.in_scope
            );
            const svg2 =
              Math.round((1000 * row.svg2_deltas.addressed) / row.svg2_deltas.in_scope) / 10;
            expect(row.svg2_deltas.percent, label).toBe(svg2);
          }

          if (row.fixtures) {
            expect(row.fixtures.total, label).toBeGreaterThan(0);
            expect(row.fixtures.passed, label).toBeLessThanOrEqual(row.fixtures.total);
            const fixtures = Math.round((1000 * row.fixtures.passed) / row.fixtures.total) / 10;
            expect(row.fixtures.percent, label).toBe(fixtures);
          }
        }
      }
    });

    it('publishes family measures consistent with their counts', () => {
      for (const row of MEASUREMENTS.conformance_emf.profiles) {
        expect(row.requirements, row.profile).toBeDefined();
        const statuses = row.requirements ?? {};
        const total = Object.values(statuses).reduce((sum, count) => sum + count, 0);
        expect(total, row.profile).toBe(row.rules);
        expect(statuses.implemented, row.profile).toBe(row.registered);
      }
      for (const row of MEASUREMENTS.conformance_postscript.profiles) {
        const available = row.available_operators ?? 0;
        const restricted = row.restricted_operators ?? 0;
        expect(available + restricted, row.profile).toBe(row.rules);
      }
      for (const row of MEASUREMENTS.conformance_png.profiles) {
        expect(row.required_chunks, row.profile).toBeGreaterThan(0);
        expect(row.optional_chunks, row.profile).toBeGreaterThanOrEqual(0);
        expect(row.prohibited_chunks, row.profile).toBeGreaterThanOrEqual(0);
        expect(row.fixtures, row.profile).not.toBeNull();
        expect(row.fixtures?.total, row.profile).toBe(192);
      }
      for (const row of MEASUREMENTS.conformance_pdf.profiles) {
        expect(row.fixtures, row.profile).toBeNull();
        expect(row.specification, row.profile).toMatch(/^https:\/\//);
      }
      expect(MEASUREMENTS.conformance_cgm.profiles[0].specification).toBe(
        'https://www.w3.org/TR/WebCGM21/'
      );
    });

    it('publishes every conformance section as the data file stores it', () => {
      for (const section of CONFORMANCE_SECTIONS) {
        expect(MEASUREMENTS[section.key], section.key).toEqual(parsed[section.key]);
      }
    });
  });
});

describe('format pages against published conformance profiles', () => {
  it('reads every format page profile list from its measurement section, without drift', () => {
    for (const section of CONFORMANCE_SECTIONS) {
      const pages = ALL_FORMATS.filter((slug) => FORMATS[slug].profileSection === section.key);
      expect(pages.length, `pages for ${section.key}`).toBe(1);
      const slug = pages[0];
      expect(profilesFor(slug).map((row) => row.profile), slug).toEqual(
        section.measurement.profiles.map((row) => row.profile)
      );
      expect(FORMATS[slug].capabilities.conform, `${slug} conform`).toBe(true);
    }
    for (const slug of ALL_FORMATS) {
      if (!FORMATS[slug].profileSection) {
        expect(FORMATS[slug].capabilities.conform, `${slug} claims conform without a section`).toBe(false);
        expect(profilesFor(slug), slug).toEqual([]);
      }
    }
    const total = CONFORMANCE_SECTIONS.reduce((sum, section) => sum + section.measurement.profiles.length, 0);
    expect(conformanceProfileCount()).toBe(total);
  });
});
