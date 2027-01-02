import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ALL_FORMATS,
  FORMATS,
  HUB_FORMATS,
  conformanceProfileCount,
  profilesFor,
  type FormatSlug,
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
import {
  CONFORMANCE_MATRIX,
  CONFORMANCE_MATRIX_SCHEMA,
  ENGINE_LABELS,
  ENGINE_ORDER,
  STATUS_LABELS,
  STATUS_ORDER,
  conformanceFormatEntry,
  conformanceMatrixFormats,
  conformanceMatrixRow,
  conformanceMatrixRows,
  conformanceMatrixStats,
  conformanceRowsForFormat,
  isVeraPdfParityRow,
  noLensFormats,
  veraPdfParityRows,
  type ConformanceStatus,
  type EngineAvailability,
} from '../src/data/conformance-matrix';
import {
  CONFORMANCE,
  parityAgreeText,
  parityFlavours,
} from '../src/data/conformance';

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

describe('conformance status matrix', () => {
  const rawMatrix = JSON.parse(
    readFileSync(new URL('../src/data/conformance-matrix.json', import.meta.url), 'utf8')
  );
  const rows = conformanceMatrixRows();
  const formats = conformanceMatrixFormats();

  it('parses the committed matrix file and declares its schema', () => {
    expect(rawMatrix.schema).toBe('eikogram-conformance-matrix/1');
    expect(CONFORMANCE_MATRIX.schema).toBe(CONFORMANCE_MATRIX_SCHEMA);
    expect(CONFORMANCE_MATRIX).toEqual(rawMatrix);
    expect(CONFORMANCE_MATRIX.note.length).toBeGreaterThan(0);
    expect(CONFORMANCE_MATRIX.hub.repository).toBe('https://github.com/claricle/claricle-rs');
    expect(CONFORMANCE_MATRIX.hub.version).toBe('0.4.17');
    expect(Object.keys(CONFORMANCE_MATRIX.definitions).sort()).toEqual([
      'engine',
      'parity',
      'registered',
      'rules',
      'status',
    ]);
    for (const sentence of Object.values(CONFORMANCE_MATRIX.definitions)) {
      expect(sentence.trim().length).toBeGreaterThan(0);
    }
  });

  it('lists all 22 hub formats in hub order with honest lens/no-lens status', () => {
    expect(formats.map((entry) => entry.format)).toEqual(HUB_FORMATS);
    expect(formats).toHaveLength(22);
    expect(ALL_FORMATS).toEqual(HUB_FORMATS);
    expect(conformanceFormatEntry('pdf')?.name).toBe('PDF');
    expect(conformanceFormatEntry('unknown' as FormatSlug)).toBeUndefined();
    expect(formats.filter((entry) => entry.lens).map((entry) => entry.format)).toEqual([
      'svg',
      'emf',
      'cgm',
      'pdf',
      'ps',
      'png',
    ]);
    expect(noLensFormats().map((entry) => entry.format)).toEqual([
      'wmf',
      'dib',
      'jpeg',
      'webp',
      'tiff',
      'gif',
      'bmp',
      'avif',
      'jxl',
      'heic',
      'psd',
      'pnm',
      'tga',
      'qoi',
      'dds',
      'qr',
    ]);
    for (const entry of formats) {
      expect(entry.summary.length, entry.format).toBeGreaterThan(0);
      expect(entry.notes.length, entry.format).toBeGreaterThan(0);
      expect(['vector', 'raster', 'matrix'], entry.format).toContain(entry.kind);
      expect(ENGINE_ORDER, entry.format).toContain(entry.engine);
      expect(STATUS_ORDER, entry.format).toContain(entry.status);
      expect(conformanceRowsForFormat(entry.format).length, entry.format).toBeGreaterThan(0);
      if (entry.lens) {
        expect(entry.status, entry.format).not.toBe('no-lens');
        expect(entry.engine, entry.format).not.toBe('none');
        expect(
          conformanceRowsForFormat(entry.format).some(
            (row) => row.profile !== null && row.engine !== 'none'
          ),
          entry.format
        ).toBe(true);
      } else {
        expect(entry.status, entry.format).toBe('no-lens');
        expect(entry.engine, entry.format).toBe('none');
        for (const row of conformanceRowsForFormat(entry.format)) {
          expect(row.profile, entry.format).toBeNull();
          expect(row.engine, entry.format).toBe('none');
          expect(row.status, entry.format).toBe('no-lens');
        }
      }
    }
  });

  it('publishes 73 rows across the 22 formats and derives its counts', () => {
    expect(rows).toHaveLength(73);
    const perFormat = Object.fromEntries(
      formats.map((entry) => [entry.format, conformanceRowsForFormat(entry.format).length])
    );
    expect(perFormat).toEqual({
      svg: 8,
      emf: 5,
      cgm: 1,
      pdf: 33,
      ps: 3,
      wmf: 1,
      png: 7,
      dib: 1,
      jpeg: 1,
      webp: 1,
      tiff: 1,
      gif: 1,
      bmp: 1,
      avif: 1,
      jxl: 1,
      heic: 1,
      psd: 1,
      pnm: 1,
      tga: 1,
      qoi: 1,
      dds: 1,
      qr: 1,
    });
    expect(conformanceMatrixStats()).toEqual({
      formats: 22,
      lensFormats: 6,
      noLensFormats: 16,
      rows: 73,
      profiles: 57,
      ruby: 44,
      rust: 5,
      both: 8,
      none: 16,
      shipped: 53,
      partial: 4,
      planned: 0,
      noLens: 16,
      verapdfParity: 12,
    });
  });

  it('gives every row a valid engine, status, scope, parity and evidence link', () => {
    for (const engine of ENGINE_ORDER) {
      expect(ENGINE_LABELS[engine as EngineAvailability].length, engine).toBeGreaterThan(0);
    }
    for (const status of STATUS_ORDER) {
      expect(STATUS_LABELS[status as ConformanceStatus].length, status).toBeGreaterThan(0);
    }
    const engineCounts: Record<string, number> = {};
    const statusCounts: Record<string, number> = {};
    for (const row of rows) {
      const key = `${row.format}:${row.profile ?? 'no-lens'}`;
      engineCounts[row.engine] = (engineCounts[row.engine] ?? 0) + 1;
      statusCounts[row.status] = (statusCounts[row.status] ?? 0) + 1;
      expect(HUB_FORMATS, key).toContain(row.format);
      expect(ENGINE_ORDER, key).toContain(row.engine);
      expect(STATUS_ORDER, key).toContain(row.status);
      expect(row.label.length, key).toBeGreaterThan(0);
      expect(row.scope.length, key).toBeGreaterThan(0);
      expect(Array.isArray(row.aliases), key).toBe(true);
      expect(row.evidence.length, key).toBeGreaterThan(0);
      for (const link of row.evidence) {
        expect(link.label.length, key).toBeGreaterThan(0);
        expect(link.url, key).toMatch(
          /^https:\/\/github\.com\/(eikogram|eikopixel|claricle)\/[\w.-]+\/(blob|tree)\/main\/.+/,
        );
      }
      expect(
        row.evidence.some(
          (link) => link.url.includes('/blob/main/') || link.url.includes('/tree/main/')
        ),
        key
      ).toBe(true);
      if (row.profile === null) {
        expect(row.engine, key).toBe('none');
        expect(row.status, key).toBe('no-lens');
        expect(row.rules, key).toBeNull();
        expect(row.registered, key).toBeNull();
        expect(row.parity, key).toBe('none');
        expect(row.parity_flavour, key).toBeNull();
      } else if (row.format === 'pdf' && row.profile === 'structural') {
        expect(row.engine, key).toBe('rust');
        expect(row.rules, key).toBeNull();
        expect(row.registered, key).toBeNull();
        expect(row.parity, key).toBe('none');
      } else {
        expect(row.engine, key).not.toBe('none');
        expect(typeof row.rules, key).toBe('number');
        expect(row.rules, key).toBeGreaterThan(0);
      }
    }
    expect(engineCounts).toEqual({ ruby: 44, rust: 5, both: 8, none: 16 });
    expect(statusCounts).toEqual({ shipped: 53, partial: 4, 'no-lens': 16 });
  });

  it('matches every one of the 52 published measurement profiles exactly', () => {
    for (const section of CONFORMANCE_SECTIONS) {
      const format = (section.family === 'postscript' ? 'ps' : section.family) as FormatSlug;
      for (const profile of section.measurement.profiles) {
        const row = conformanceMatrixRow(format, profile.profile);
        expect(row, `${format}:${profile.profile}`).toBeDefined();
        expect(row?.rules, `${format}:${profile.profile}`).toBe(profile.rules);
        expect(row?.registered, `${format}:${profile.profile}`).toBe(profile.registered);
        expect(['ruby', 'both'], `${format}:${profile.profile}`).toContain(row?.engine);
        expect(row?.status, `${format}:${profile.profile}`).toBe('shipped');
      }
    }
    const measured = CONFORMANCE_SECTIONS.reduce(
      (sum, section) => sum + section.measurement.profiles.length,
      0
    );
    expect(measured).toBe(52);
    const profiles = rows.filter((row) => row.profile !== null);
    expect(profiles).toHaveLength(57);
    const hubOnly = profiles.filter(
      (row) =>
        !CONFORMANCE_SECTIONS.some(
          (section) =>
            (section.family === 'postscript' ? 'ps' : section.family) === row.format &&
            section.measurement.profiles.some((profile) => profile.profile === row.profile)
        )
    );
    expect(hubOnly.map((row) => `${row.format}:${row.profile}`).sort()).toEqual([
      'emf:emf',
      'emf:emf-strict',
      'emf:emf-tolerant',
      'pdf:structural',
      'png:png-1.2',
    ]);
    const keys = profiles.map((row) => `${row.format}:${row.profile}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('marks the 8 profiles shipped in Ruby and composed by the Rust hub', () => {
    const both = rows
      .filter((row) => row.engine === 'both')
      .map((row) => `${row.format}:${row.profile}`);
    expect(both).toEqual([
      'svg:svg_2_secure_static',
      'cgm:webcgm-2.1',
      'pdf:pdf_a/a4',
      'pdf:pdf_ua/ua2',
      'pdf:wtpdf/wt1a',
      'ps:postscript-level-1',
      'ps:postscript-level-2',
      'ps:postscript-level-3',
    ]);
    const svg = conformanceMatrixRow('svg', 'svg_2_secure_static');
    expect(svg?.aliases).toEqual(['svg-secure-static']);
    expect(svg?.notes.join(' ')).toContain('Rust hub composes only this profile');
    expect(svg?.scope).toContain('secure-static resource behaviour');
    expect(conformanceMatrixRow('svg', 'base')?.engine).toBe('ruby');
    expect(conformanceMatrixRow('svg', 'base')?.notes.join(' ')).toContain(
      'Rust hub conform composes the svg_2_secure_static profile only'
    );
    const cgm = conformanceMatrixRow('cgm', 'webcgm-2.1');
    expect(cgm?.aliases).toEqual(['webcgm21']);
    expect(cgm?.rules).toBe(32);
    expect(cgm?.notes.join(' ')).toContain('same 32 WebCGM 2.1 diagnostic codes');
    expect(conformanceMatrixRow('pdf', 'pdf_a/a4')?.notes.join(' ')).toContain(
      'PDFA4-001..008'
    );
    expect(conformanceMatrixRow('pdf', 'pdf_ua/ua2')?.notes.join(' ')).toContain(
      'PDFUA2-001..008'
    );
    expect(conformanceMatrixRow('pdf', 'wtpdf/wt1a')?.notes.join(' ')).toContain(
      'WTPDF-001..005'
    );
    expect(conformanceMatrixRow('pdf', 'wtpdf/wt1r')?.engine).toBe('ruby');
    expect(conformanceMatrixRow('pdf', 'wtpdf/wt1r')?.notes.join(' ')).toContain('wt1r');
    for (const level of ['1', '2', '3']) {
      const row = conformanceMatrixRow('ps', `postscript-level-${level}`);
      expect(row?.engine).toBe('both');
      expect(row?.rules).toBe(381);
      expect(row?.notes.join(' ')).toContain('postscript.level.operator-available');
    }
  });

  it('records the Rust hub-only lenses and their narrower scopes', () => {
    const rust = rows
      .filter((row) => row.engine === 'rust')
      .map((row) => `${row.format}:${row.profile}`);
    expect(rust).toEqual([
      'emf:emf',
      'emf:emf-strict',
      'emf:emf-tolerant',
      'pdf:structural',
      'png:png-1.2',
    ]);
    for (const profile of ['emf', 'emf-strict', 'emf-tolerant']) {
      const row = conformanceMatrixRow('emf', profile);
      expect(row?.engine, profile).toBe('rust');
      expect(row?.status, profile).toBe('partial');
      expect(row?.rules, profile).toBe(23);
      expect(row?.registered, profile).toBeNull();
      expect(row?.parity, profile).toBe('none');
      expect(row?.notes.join(' '), profile).toContain('structural core');
    }
    const emfStrict = conformanceMatrixRow('emf', 'emf-strict');
    expect(emfStrict?.notes.join(' ')).toContain('shared with the Ruby strict profile');
    const emfTolerant = conformanceMatrixRow('emf', 'emf-tolerant');
    expect(emfTolerant?.scope).toContain('13 rules carrying a tolerant reason');
    expect(conformanceMatrixRow('emf', 'strict')?.engine).toBe('ruby');
    expect(conformanceMatrixRow('emf', 'strict')?.rules).toBe(374);
    expect(conformanceMatrixRow('emf', 'strict')?.registered).toBe(287);
    expect(conformanceMatrixRow('emf', 'tolerant')?.engine).toBe('ruby');
    expect(conformanceMatrixRow('emf', 'tolerant')?.rules).toBe(374);
    expect(conformanceMatrixRow('emf', 'tolerant')?.scope).toContain('106');

    const png = conformanceMatrixRow('png', 'png-1.2');
    expect(png?.engine).toBe('rust');
    expect(png?.status).toBe('partial');
    expect(png?.rules).toBe(80);
    expect(png?.registered).toBeNull();
    expect(png?.aliases).toEqual(['png', 'png1']);
    expect(png?.notes.join(' ')).toContain('never inflates IDAT');
    expect(png?.notes.join(' ')).toContain('chunk-level');
    expect(png?.notes.join(' ')).toContain('MNG and JNG');
    const pngRuby = conformanceRowsForFormat('png').filter((row) => row.engine === 'ruby');
    expect(pngRuby.map((row) => row.profile)).toEqual([
      'archive',
      'default',
      'minimal',
      'print',
      'strict',
      'web',
    ]);
    for (const row of pngRuby) {
      expect(row.rules, row.profile ?? '').toBe(368);
      expect(row.registered, row.profile ?? '').toBe(368);
      expect(row.notes.join(' '), row.profile ?? '').toContain('192 of 192');
    }

    const structural = conformanceMatrixRow('pdf', 'structural');
    expect(structural?.engine).toBe('rust');
    expect(structural?.scope).toContain('Well-formedness only');
    expect(structural?.parity).toBe('none');
  });

  it('covers the PDF profile families, including every PDF/A flavour and signature profile', () => {
    const pdfProfiles = conformanceRowsForFormat('pdf')
      .map((row) => row.profile)
      .filter((profile): profile is string => profile !== null);
    expect(pdfProfiles).toHaveLength(33);
    for (const id of [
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
      'wtpdf/wt1a',
      'wtpdf/wt1r',
      'pdf_x/x1a',
      'pdf_x/x3',
      'pdf_x/x4',
      'pdf_x/x6',
      'pdf_vt/vt1',
      'pdf_vt/vt2',
      'pades/B-B',
      'pades/B-T',
      'pades/B-LT',
      'pades/B-LTA',
      'ltv',
      'pdf_2_af',
      'tagged_pdf',
      'structure_elements',
      'structural',
    ]) {
      expect(conformanceMatrixRow('pdf', id), id).toBeDefined();
    }
    for (const row of conformanceRowsForFormat('pdf')) {
      if (row.profile !== 'structural') {
        expect(row.evidence.some((link) => link.url.includes('eikogram-pdf-ruby')), row.profile ?? '').toBe(true);
        expect(row.evidence.some((link) => link.url.includes('/lib/eikogram/pdf/conformance/')), row.profile ?? '').toBe(true);
        expect(row.evidence.some((link) => link.url.endsWith('README.adoc')), row.profile ?? '').toBe(true);
      } else {
        expect(row.evidence.some((link) => link.url.includes('eikogram-pdf')), 'structural').toBe(true);
      }
    }
  });

  it('records the 12-flavour veraPDF parity figure and self-reported parity elsewhere', () => {
    const parityRows = veraPdfParityRows();
    expect(parityRows).toHaveLength(12);
    expect(conformanceMatrixStats().verapdfParity).toBe(12);
    expect(parityRows.map((row) => row.parity_flavour)).toEqual(parityFlavours());
    const expectedParity = `veraPDF ${CONFORMANCE.verapdf_parity.validator_version} ${parityAgreeText()}`;
    expect(expectedParity).toBe('veraPDF 1.30.2 180/180');
    for (const row of parityRows) {
      expect(row.format).toBe('pdf');
      expect(isVeraPdfParityRow(row)).toBe(true);
      expect(row.parity).toBe(expectedParity);
      expect(row.parity_detail).toContain(`Flavour ${row.parity_flavour}`);
      expect(row.parity_detail).toContain('15 fixtures');
      expect(row.evidence.some((link) => link.url.endsWith('verapdf_parity_spec.rb'))).toBe(true);
    }
    expect(parityRows.map((row) => row.profile)).toEqual([
      'pdf_a/a1b',
      'pdf_a/a2b',
      'pdf_a/a2u',
      'pdf_a/a3b',
      'pdf_a/a3u',
      'pdf_a/a4',
      'pdf_a/a4e',
      'pdf_a/a4f',
      'pdf_ua/ua1',
      'pdf_ua/ua2',
      'wtpdf/wt1a',
      'wtpdf/wt1r',
    ]);
    for (const row of rows) {
      if (isVeraPdfParityRow(row)) continue;
      expect(['self-reported', 'none'], `${row.format}:${row.profile}`).toContain(row.parity);
      expect(row.parity_flavour, `${row.format}:${row.profile}`).toBeNull();
      if (row.engine === 'none' || row.engine === 'rust') {
        expect(row.parity, `${row.format}:${row.profile}`).toBe('none');
      } else {
        expect(row.parity, `${row.format}:${row.profile}`).toBe('self-reported');
      }
    }
  });

  it('lists every no-lens format explicitly with Error::NoConformLens and the WMF caveat', () => {
    for (const slug of ['wmf', 'dib', 'jpeg', 'webp', 'tiff', 'gif', 'bmp', 'avif', 'jxl', 'heic', 'psd', 'pnm', 'tga', 'qoi', 'dds', 'qr'] as FormatSlug[]) {
      const formatRows = conformanceRowsForFormat(slug);
      expect(formatRows, slug).toHaveLength(1);
      const row = formatRows[0];
      expect(row.profile, slug).toBeNull();
      expect(row.engine, slug).toBe('none');
      expect(row.status, slug).toBe('no-lens');
      expect(row.scope, slug).toContain('Error::NoConformLens');
      expect(row.scope.toLowerCase(), slug).toContain('conform lens');
      expect(row.parity, slug).toBe('none');
      expect(row.evidence.some((link) => link.url.includes('claricle-rs')), slug).toBe(true);
    }
    const wmf = conformanceRowsForFormat('wmf')[0];
    expect(wmf.scope).toContain('MS-WMF');
    expect(wmf.scope).toContain('102 implemented');
    expect(wmf.notes.join(' ')).toContain('eikogram-emf');
    expect(wmf.evidence.some((link) => link.url.endsWith('wmf.yml'))).toBe(true);
    const qr = conformanceRowsForFormat('qr')[0];
    expect(qr.scope).toContain('Eikomatrix Matrix');
    expect(conformanceFormatEntry('wmf')?.summary).toContain('inspect and convert both ways');
  });
});
