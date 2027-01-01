import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  ALL_FORMATS,
  CAPABILITY_ORDER,
  CONVERSION_MATRIX,
  FORMATS,
  HUB_FORMATS,
  MATRIX_FORMATS,
  MATRIX_ROWS,
  MATRIX_SOURCE,
  MATRIX_STATS,
  MODELS,
  PACKAGES,
  RASTER_FORMATS,
  SOURCE_ONLY_FORMATS,
  TRACING_TARGETS,
  VECTOR_FORMATS,
  conformanceProfileCount,
  conversionPairCount,
  formatHref,
  isMatrix,
  isRaster,
  isVector,
  matrixCell,
  matrixPairCount,
  matrixRow,
  packageRef,
  profilesFor,
  type FormatSlug,
} from '../src/data/formats';
import { PRIMARY_NAV, FOOTER_GROUPS, isActivePath } from '../src/data/ia';
import {
  QUICKSTARTS,
  BINDING_RUNTIMES,
  LOSS_EXAMPLES,
  DEVELOPER_SUBNAV,
} from '../src/data/developers';
import {
  GUIDE_FOOTER_LINKS,
  GUIDE_PAGES,
  GUIDE_SECTIONS,
} from '../src/data/guides';
import {
  SOLUTIONS,
  DEVELOPER_PATH,
  solutionHref,
} from '../src/data/solutions';
import {
  ROADMAP,
  ROADMAP_STATUS_META,
  ROADMAP_STATUS_ORDER,
} from '../src/data/roadmap';
import { CONFORMANCE_SECTIONS } from '../src/data/measurements';
import {
  BENCHMARKS,
  BENCHMARK_CASE_NAMES,
  fidelityCases,
  measuredRowCount,
  measuredToolCount,
  toolFor,
} from '../src/data/benchmarks';
import {
  CONFORMANCE,
  CONFORMANCE_STATUS_LABEL,
  embeddedProfileCount,
  embeddedProfiles,
  parityAgreeText,
  parityFlavours,
} from '../src/data/conformance';
import {
  CONFORMANCE_MATRIX,
  ENGINE_LABELS,
  STATUS_LABELS,
  conformanceMatrixFormats,
  conformanceMatrixRows,
  conformanceMatrixStats,
} from '../src/data/conformance-matrix';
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

const RETIRED_NAMES = [
  'eikogram-postsvg',
  'eikogram-emfsvg',
  'eikogram-postscript',
  'eikogram-svg-conform',
  'eikogram-pdf-conform',
  'eikogram-cgm-conform',
  'eikogram-emf-conform',
  'eikogram-postscript-conform',
  'eikogram-ps-conform',
  'vectory',
  'pixel-surface',
];

/** Resolve an internal href to a built file. */
function builtFile(outDir: string, href: string): string | null {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean.startsWith('/') || clean.startsWith('//')) return null;
  const rel = clean.replace(/^\/+/, '');
  const candidates =
    rel === ''
      ? ['index.html']
      : clean.endsWith('/')
        ? [`${rel}index.html`]
        : [rel, `${rel}.html`, `${rel}/index.html`];
  for (const candidate of candidates) {
    const full = join(outDir, candidate);
    if (existsSync(full)) return full;
  }
  return null;
}

const readBuilt = (outDir: string, route: string): string => {
  const file = builtFile(outDir, route);
  expect(file, `missing built page ${route}`).not.toBeNull();
  return readFileSync(file!, 'utf8');
};

const internalHrefs = (html: string): string[] =>
  [...html.matchAll(/href="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((href) => href.startsWith('/') && !href.startsWith('//'));

const stripTags = (html: string): string => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('format register and conversion matrix', () => {
  it('covers the twenty-two hub formats and the 484 ordered pairs exactly once', () => {
    expect(HUB_FORMATS).toEqual([
      'svg',
      'emf',
      'cgm',
      'pdf',
      'ps',
      'wmf',
      'png',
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
    expect(ALL_FORMATS).toEqual(HUB_FORMATS);
    expect(Object.keys(CONVERSION_MATRIX).sort()).toEqual([...ALL_FORMATS].sort());
    for (const slug of ALL_FORMATS) {
      expect(FORMATS[slug], `${slug} missing from FORMATS`).toBeDefined();
      expect(FORMATS[slug].slug).toBe(slug);
    }
    expect(MATRIX_ROWS).toHaveLength(484);
    const pairs = new Set(MATRIX_ROWS.map((row) => `${row.from}->${row.to}`));
    expect(pairs.size).toBe(484);
    for (const from of ALL_FORMATS) {
      for (const to of ALL_FORMATS) {
        expect(pairs.has(`${from}->${to}`), `${from}->${to}`).toBe(true);
      }
    }
  });

  it('imports the ledger counts: 462 wired (299 faithful, 136 lossy, 27 refused) and 22 same-format unsupported', () => {
    expect(MATRIX_STATS).toEqual({
      formats: 22,
      orderedPairs: 484,
      supported: 462,
      faithful: 299,
      lossy: 136,
      refused: 27,
      unsupported: 22,
      sameFormat: 22,
    });
    expect(conversionPairCount()).toBe(462);
    expect(matrixPairCount()).toBe(484);
    const supported = MATRIX_ROWS.filter((row) => row.status === 'supported');
    const unsupported = MATRIX_ROWS.filter((row) => row.status === 'unsupported');
    expect(supported).toHaveLength(462);
    expect(supported.filter((row) => row.outcome === 'faithful')).toHaveLength(299);
    expect(supported.filter((row) => row.outcome === 'lossy')).toHaveLength(136);
    expect(supported.filter((row) => row.outcome === 'refused')).toHaveLength(27);
    expect(unsupported).toHaveLength(22);
    for (const row of unsupported) {
      expect(row.from, `${row.from}->${row.to}`).toBe(row.to);
      expect(row.reason, `${row.from}->${row.to}`).toBe('same-format');
    }
    expect(MATRIX_SOURCE.hubVersion).toBe('0.4.13');
    expect(MATRIX_SOURCE.hubStatus).toContain('main after the 0.4.13 release');
    expect(MATRIX_SOURCE.hubStatus).toContain('17-format, 289-pair ledger');
    expect(MATRIX_SOURCE.commit).toMatch(/^[0-9a-f]{40}$/);
  });

  it('derives the matrix from the ledger rows without drift', () => {
    for (const from of ALL_FORMATS) {
      const targetFromRows = MATRIX_ROWS.filter(
        (row) => row.from === from && row.status === 'supported',
      ).map((row) => row.to);
      expect(CONVERSION_MATRIX[from], from).toEqual(targetFromRows);
      expect(CONVERSION_MATRIX[from]).not.toContain(from);
      expect(CONVERSION_MATRIX[from]).toHaveLength(21);
    }
    for (const row of MATRIX_ROWS.filter((item) => item.status === 'supported')) {
      expect(CONVERSION_MATRIX[row.from], `${row.from}->${row.to}`).toContain(row.to);
    }
  });

  it('wires the lanes: six vectors, fifteen rasters and QR, every format to every other', () => {
    expect(VECTOR_FORMATS).toEqual(['svg', 'emf', 'cgm', 'pdf', 'ps', 'wmf']);
    expect(RASTER_FORMATS).toEqual([
      'png',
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
    ]);
    expect(MATRIX_FORMATS).toEqual(['qr']);
    expect(SOURCE_ONLY_FORMATS).toEqual([]);
    expect(TRACING_TARGETS).toEqual(['svg', 'emf', 'cgm', 'pdf', 'ps', 'wmf']);
    for (const source of VECTOR_FORMATS) {
      const targets = CONVERSION_MATRIX[source];
      for (const other of VECTOR_FORMATS) {
        if (other === source) continue;
        expect(targets, `${source} -> ${other}`).toContain(other);
      }
      for (const raster of RASTER_FORMATS) {
        expect(targets, `${source} -> ${raster}`).toContain(raster);
      }
      expect(targets, `${source} -> qr`).toContain('qr');
    }
    expect(CONVERSION_MATRIX.wmf).toHaveLength(21);
    expect(CONVERSION_MATRIX.wmf).not.toContain('wmf');
    expect(CONVERSION_MATRIX.wmf).toContain('svg');
    expect(CONVERSION_MATRIX.wmf).toContain('qr');
    for (const source of RASTER_FORMATS) {
      const targets = CONVERSION_MATRIX[source];
      expect(targets, source).toHaveLength(21);
      for (const target of [...VECTOR_FORMATS, ...RASTER_FORMATS, 'qr']) {
        if (target !== source) {
          expect(targets, `${source} -> ${target}`).toContain(target);
        }
      }
    }
    expect(CONVERSION_MATRIX.qr).toHaveLength(21);
    expect(CONVERSION_MATRIX.qr).not.toContain('qr');
    for (const source of ALL_FORMATS) {
      expect(CONVERSION_MATRIX[source], `${source} targets`).toHaveLength(21);
      expect(CONVERSION_MATRIX[source]).not.toContain(source);
    }
  });

  it('holds the recorded outcomes and loss codes for representative cells', () => {
    expect(matrixRow('svg', 'cgm')).toMatchObject({
      status: 'supported',
      outcome: 'refused',
      loss_codes: ['cgm-lower-draw-field'],
    });
    expect(matrixRow('svg', 'pdf')).toMatchObject({
      outcome: 'lossy',
      loss_codes: ['run-device-paint'],
    });
    expect(matrixRow('svg', 'jxl')).toMatchObject({ outcome: 'faithful', loss_codes: [] });
    expect(matrixRow('svg', 'jpeg')).toMatchObject({
      outcome: 'lossy',
      loss_codes: ['alpha_dropped', 'chroma_subsampling', 'lossy_compression'],
    });
    expect(matrixRow('svg', 'avif')).toMatchObject({
      outcome: 'lossy',
      loss_codes: ['lossy_compression'],
    });
    expect(matrixRow('svg', 'heic')).toMatchObject({
      outcome: 'lossy',
      loss_codes: ['chroma_subsampling', 'lossy_compression'],
    });
    expect(matrixRow('wmf', 'cgm')).toMatchObject({ outcome: 'faithful', loss_codes: [] });
    expect(matrixRow('wmf', 'ps')).toMatchObject({
      outcome: 'refused',
      loss_codes: ['shape-approximated'],
    });
    expect(matrixRow('wmf', 'qr')).toMatchObject({
      outcome: 'refused',
      loss_codes: ['empty-matrix'],
    });
    expect(matrixRow('jpeg', 'jxl')).toMatchObject({
      outcome: 'lossy',
      loss_codes: ['chroma_subsampling', 'lossy_compression'],
    });
    expect(matrixRow('jxl', 'qr')).toMatchObject({
      outcome: 'refused',
      loss_codes: ['module-size'],
    });
    expect(matrixRow('avif', 'svg')).toMatchObject({
      outcome: 'lossy',
      loss_codes: ['lossy_compression', 'partial-alpha'],
    });
    expect(matrixRow('heic', 'gif')).toMatchObject({
      outcome: 'lossy',
      loss_codes: ['alpha_binarized', 'lossy_compression'],
    });
    expect(matrixRow('emf', 'gif')).toMatchObject({
      outcome: 'lossy',
      loss_codes: ['alpha_binarized'],
    });
    expect(matrixRow('webp', 'png')).toMatchObject({ outcome: 'faithful' });
    expect(matrixRow('png', 'qr')).toMatchObject({
      outcome: 'refused',
      loss_codes: ['module-size'],
    });
    expect(matrixRow('qr', 'ps')).toMatchObject({
      outcome: 'refused',
      loss_codes: ['shape-approximated'],
    });
    expect(matrixRow('dib', 'wmf')).toMatchObject({
      status: 'supported',
      outcome: 'faithful',
    });
    expect(matrixRow('svg', 'wmf')).toMatchObject({ status: 'supported', outcome: 'faithful' });
    expect(matrixRow('psd', 'svg')).toMatchObject({
      outcome: 'lossy',
      loss_codes: ['layers_flattened'],
    });
    expect(matrixRow('svg', 'psd')).toMatchObject({ outcome: 'faithful', loss_codes: [] });
    expect(matrixRow('psd', 'qr')).toMatchObject({
      outcome: 'refused',
      loss_codes: ['module-size'],
    });
    expect(matrixRow('png', 'wmf')).toMatchObject({ status: 'supported', outcome: 'faithful' });
  });

  it('classifies every matrix cell without ambiguity', () => {
    for (const source of ALL_FORMATS) {
      for (const target of ALL_FORMATS) {
        const cell = matrixCell(source, target);
        expect(cell.mark.length, `${source} -> ${target}`).toBeGreaterThan(0);
        expect(cell.note.length, `${source} -> ${target}`).toBeGreaterThan(0);
        if (source === target) {
          expect(cell.status).toBe('self');
        } else if (CONVERSION_MATRIX[source].includes(target)) {
          expect(cell.status).toBe('supported');
          const row = matrixRow(source, target)!;
          expect(cell.outcome).toBe(row.outcome);
          expect(cell.lossCodes).toEqual(row.loss_codes);
          expect(cell.note).toContain(row.outcome!);
        } else {
          expect(cell.status).toBe('unsupported');
        }
      }
    }
    expect(isMatrix('qr')).toBe(true);
    expect(isVector('qr')).toBe(false);
    expect(isRaster('qr')).toBe(false);
    for (const slug of RASTER_FORMATS) expect(isRaster(slug), slug).toBe(true);
    expect(isVector('wmf')).toBe(true);
    expect(isRaster('wmf')).toBe(false);
  });

  it('derives each format page entry from the matrix', () => {
    for (const slug of ALL_FORMATS) {
      const entry = FORMATS[slug];
      expect(Object.keys(entry.capabilities).sort()).toEqual([...CAPABILITY_ORDER].sort());
      for (const key of CAPABILITY_ORDER) {
        expect(typeof entry.capabilities[key]).toBe('boolean');
      }
      if (slug === 'wmf') {
        expect(entry.capabilities.detect).toBe(true);
        expect(entry.capabilities.inspect).toBe(true);
        expect(entry.capabilities.conform).toBe(false);
        expect(entry.capabilities.convert).toBe(true);
        expect(entry.model).toBe('drawing');
      } else {
        expect(entry.model, `${slug} model`).not.toBeNull();
        expect(Object.keys(MODELS)).toContain(entry.model);
      }
      for (const target of entry.withoutNativeHub) {
        expect(CONVERSION_MATRIX[slug], `${slug} native-free target ${target}`).toContain(target);
      }
      for (const packageId of entry.packages) {
        expect(packageRef(packageId).version).toMatch(/^\d+\.\d+\.\d+$/);
      }
      expect(entry.boundaries.length).toBeGreaterThan(0);
      expect(entry.statusNote.length).toBeGreaterThan(0);
    }
  });

  it('aligns conformance capability with the published measurements sections', () => {
    const sectionsWithProfiles = new Set(CONFORMANCE_SECTIONS.map((section) => section.key));
    let total = 0;
    for (const section of CONFORMANCE_SECTIONS) total += section.measurement.profiles.length;
    expect(conformanceProfileCount()).toBe(total);
    expect(conformanceProfileCount()).toBe(52);
    for (const slug of ALL_FORMATS) {
      const entry = FORMATS[slug];
      if (entry.profileSection) {
        expect(sectionsWithProfiles, `${slug} profile section`).toContain(entry.profileSection);
        expect(entry.capabilities.conform).toBe(true);
        const section = CONFORMANCE_SECTIONS.find((item) => item.key === entry.profileSection)!;
        expect(profilesFor(slug).map((row) => row.profile)).toEqual(
          section.measurement.profiles.map((row) => row.profile)
        );
      } else {
        expect(entry.capabilities.conform, `${slug} conform without a lens`).toBe(false);
        expect(profilesFor(slug)).toEqual([]);
      }
    }
  });

  it('states only the published package versions', () => {
    const expected: Record<string, string> = {
      'claricle-gem': '0.3.15',
      'claricle-crate': '0.4.13',
      'eikogram-crate': '0.1.8',
      'eikogram-svg-gem': '0.14.12',
      'eikogram-svg-crate': '0.2.4',
      'eikogram-ps-gem': '0.2.9',
      'eikogram-ps-crate': '0.1.7',
      'eikogram-pdf-gem': '0.8.19',
      'eikogram-pdf-crate': '0.1.5',
      'eikogram-cgm-gem': '0.1.4',
      'eikogram-emf-gem': '0.2.7',
      'eikogram-emf-crate': '0.1.2',
      'eikogram-ps-py': '0.1.2',
      'claricle-py': '0.1.0',
      'eikomatrix-py': '0.1.0',
      eikopixel: '0.2.1',
      'eikopixel-png': '0.2.2',
      'eikopixel-dib': '0.1.1',
      'eikopixel-cms': '0.1.0',
      'eikopixel-caps': '0.1.0',
      'eikopixel-psd': '0.1.0',
      'eikopixel-pnm': '0.1.0',
      'eikopixel-tga': '0.1.0',
      'eikopixel-qoi': '0.1.0',
      'eikopixel-dds': '0.1.0',
    };
    expect(Object.keys(PACKAGES).sort()).toEqual(Object.keys(expected).sort());
    for (const [id, version] of Object.entries(expected)) {
      expect(PACKAGES[id].version, id).toBe(version);
    }
  });

  it('states the 0.3.15 raster codec handlers and the 0.14.12 17-format wire table', () => {
    const codecs: FormatSlug[] = ['jpeg', 'webp', 'tiff', 'gif', 'bmp', 'avif', 'jxl', 'heic'];
    for (const slug of codecs) {
      const entry = FORMATS[slug];
      expect(entry.capabilities.detect, `${slug} detect`).toBe(true);
      expect(entry.capabilities.inspect, `${slug} inspect`).toBe(false);
      expect(entry.capabilities.conform, `${slug} conform`).toBe(false);
      expect(entry.capabilityNotes?.detect, `${slug} detect note`).toContain('0.3.15');
      expect(entry.capabilityNotes?.detect, `${slug} detect note`).toMatch(
        /signature|RIFF|marker|version tag|ftyp|brands/i
      );
      expect(entry.statusNote, `${slug} status`).toContain('0.3.15');
      expect(entry.statusNote, `${slug} status`).toContain('0.1.1');
    }
    expect(PACKAGES['claricle-gem'].version).toBe('0.3.15');
    expect(PACKAGES['claricle-gem'].note).toContain('magic detection');
    expect(PACKAGES['eikogram-svg-gem'].version).toBe('0.14.12');
    expect(PACKAGES['eikogram-svg-gem'].note).toContain('17-format wire table');
    expect(PACKAGES['eikogram-svg-gem'].note).toContain('claricle-ffi 0.1.1');
    expect(PACKAGES['claricle-py'].name).toBe('claricle');
    expect(PACKAGES['claricle-py'].ecosystem).toBe('PyPI');
    expect(PACKAGES['claricle-py'].url).toBe('https://pypi.org/project/claricle/');
    expect(PACKAGES['claricle-py'].note).toContain('convert_page');
    expect(PACKAGES['claricle-py'].note).toContain('PEP 561');
    expect(PACKAGES['claricle-py'].note).toContain('152 tests');
    expect(PACKAGES['eikomatrix-py'].name).toBe('eikomatrix');
    expect(PACKAGES['eikomatrix-py'].ecosystem).toBe('PyPI');
    expect(PACKAGES['eikomatrix-py'].url).toBe('https://pypi.org/project/eikomatrix/');
    expect(PACKAGES['eikomatrix-py'].note).toContain('23 tests');
  });
});

describe('audiences, developers and roadmap data', () => {
  it('registers one solution page per non-developer audience', () => {
    const slugs = SOLUTIONS.map((solution) => solution.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs).toEqual([
      'technical-documentation',
      'digital-preservation',
      'accessibility',
      'print-engineering',
      'ai-agents',
      'security-offline',
    ]);
    for (const solution of SOLUTIONS) {
      expect(solution.problem.length).toBeGreaterThan(0);
      expect(solution.provides.length).toBeGreaterThan(0);
      expect(solution.guarantees.length).toBeGreaterThan(0);
      expect(solution.formats.length).toBeGreaterThan(0);
      for (const format of solution.formats) {
        expect(ALL_FORMATS, `${solution.slug} format ${format}`).toContain(format);
      }
      expect(solution.example.code.length).toBeGreaterThan(0);
      expect(solution.example.note.length).toBeGreaterThan(0);
      for (const link of solution.links) {
        expect(link.href.startsWith('/'), `${solution.slug} link ${link.href}`).toBe(true);
      }
      expect(solutionHref(solution.slug)).toBe(`/solutions/${solution.slug}/`);
    }
    expect(DEVELOPER_PATH.href).toBe('/developers/');
  });

  it('publishes quickstarts only for published packages and states each binding package status', () => {
    expect(QUICKSTARTS.map((entry) => entry.id)).toEqual(['rust', 'ruby', 'cli']);
    for (const entry of QUICKSTARTS) {
      expect(entry.status).toBe('published');
      expect(entry.version).toMatch(/^\d+\.\d+\.\d+$/);
      expect(entry.install.length).toBeGreaterThan(0);
      expect(entry.code.length).toBeGreaterThan(0);
    }
    expect(BINDING_RUNTIMES.map((runtime) => runtime.id)).toEqual(['python', 'typescript']);
    for (const runtime of BINDING_RUNTIMES) {
      expect(['in-progress', 'planned']).toContain(runtime.status);
      expect(runtime.statusLabel.length).toBeGreaterThan(0);
      expect(runtime.summary).toMatch(/in progress|pending|not (yet )?published/i);
      expect(runtime.install.length).toBeGreaterThan(0);
      expect(runtime.code.length).toBeGreaterThan(0);
      expect(runtime.href.startsWith('/developers/quickstarts/#'), runtime.href).toBe(true);
      expect(runtime.packages).toHaveLength(4);
      for (const pkg of runtime.packages) {
        expect(pkg.version).toBe('0.1.0');
        expect(['published', 'pending']).toContain(pkg.status);
        expect(pkg.url.startsWith('https://'), `${pkg.name} url`).toBe(true);
        expect(pkg.statusNote.length).toBeGreaterThan(0);
        if (pkg.status === 'pending') {
          expect(pkg.statusNote, `${pkg.name} pending note`).toMatch(/pending|Built/);
        }
      }
    }
    const python = BINDING_RUNTIMES.find((runtime) => runtime.id === 'python')!;
    expect(Object.fromEntries(python.packages.map((pkg) => [pkg.name, pkg.status]))).toEqual({
      claricle: 'published',
      eikomatrix: 'published',
      eikogram: 'pending',
      eikopixel: 'pending',
    });
    for (const name of ['claricle', 'eikomatrix']) {
      const pkg = python.packages.find((entry) => entry.name === name)!;
      expect(pkg.registry).toBe('PyPI');
      expect(pkg.url).toBe(`https://pypi.org/project/${name}/`);
    }
    for (const name of ['eikogram', 'eikopixel']) {
      const pkg = python.packages.find((entry) => entry.name === name)!;
      expect(pkg.statusNote).toMatch(/rate limit|429/i);
    }
    const typescript = BINDING_RUNTIMES.find((runtime) => runtime.id === 'typescript')!;
    for (const pkg of typescript.packages) {
      expect(pkg.registry).toBe('npm');
      expect(pkg.status).toBe('pending');
      expect(pkg.statusNote).toContain('2FA');
    }
    expect(typescript.summary).toContain('claricle-wasm');
    expect(typescript.summary).toContain('renamed');
    // Python and TypeScript no longer appear as published hub quickstarts.
    for (const runtime of BINDING_RUNTIMES) {
      expect(QUICKSTARTS.map((entry) => entry.id)).not.toContain(runtime.id);
    }
    expect(LOSS_EXAMPLES.map((entry) => entry.code)).toContain('shape-approximated');
    expect(LOSS_EXAMPLES.map((entry) => entry.code)).toContain('run-device-paint');
    for (const code of ['partial-alpha', 'color-bands', 'small-region', 'polygon-limit', 'vertex-limit', 'color-space', 'gradient-fill']) {
      expect(LOSS_EXAMPLES.map((entry) => entry.code), code).toContain(code);
    }
  });

  it('lists the 2027 roadmap workstreams with closed status labels', () => {
    expect(ROADMAP.map((item) => item.id)).toEqual([
      'bidirectional-conversions',
      'raster-codec-parity',
      'rendering-fidelity',
      'pdf-engine-gaps',
      'mcp-server',
      'verifiable-receipts',
      'benchmarks',
      'vectory-retirement',
      'bindings-wasm',
      'trust-community-adoption',
    ]);
    expect(ROADMAP_STATUS_ORDER).toEqual(['shipped', 'in-progress', 'planned']);
    for (const label of ROADMAP_STATUS_ORDER) {
      expect(ROADMAP_STATUS_META[label].label.length).toBeGreaterThan(0);
    }
    for (const item of ROADMAP) {
      expect(ROADMAP_STATUS_ORDER, item.id).toContain(item.status);
      expect(item.summary.length).toBeGreaterThan(0);
      expect(item.now.length).toBeGreaterThan(0);
      expect(item.next.length).toBeGreaterThan(0);
    }
    const byStatus = (status: string) =>
      ROADMAP.filter((item) => item.status === status).map((item) => item.id);
    expect(byStatus('shipped')).toEqual([
      'bidirectional-conversions',
      'raster-codec-parity',
      'mcp-server',
      'verifiable-receipts',
      'benchmarks',
      'vectory-retirement',
    ]);
    expect(byStatus('in-progress')).toEqual([
      'rendering-fidelity',
      'pdf-engine-gaps',
      'bindings-wasm',
      'trust-community-adoption',
    ]);
    expect(byStatus('planned')).toEqual([]);
    const roadmapText = JSON.stringify(ROADMAP);
    for (const term of [
      'veraPDF',
      '180/180',
      'claricle-mcp',
      'claricle.receipt',
      'Ed25519',
      'C2PA',
      'SBOM',
      'AVIF',
      'HEIC',
      'JPEG XL',
      'WMF writer',
      '22 formats',
      '484 ordered pairs',
      '462 wired',
      '299 faithful',
      '136 lossy',
      '27 refused',
      'ConvertOptions',
      '2FA',
      'blend modes',
      'ICC',
      'PDF/X-4',
      'PDF/X-1a',
      'PDF/A-2b',
      'SVG 2',
      'Visio',
      'eikobar',
      'npm',
      'security and licence FAQ',
      'community page',
      'adoption snapshot',
      'claricle-py',
      'eikomatrix-py',
      'eikogram-py',
      'eikopixel-py',
      'eikogram-ts',
      'eikopixel-ts',
      'eikomatrix-ts',
      'convert_page',
      'convertPage',
      '335',
      '4.5 MiB',
      'HTTP 429',
      'renamed from claricle-wasm',
      '#184',
      'MCP registry',
      'external case studies',
    ]) {
      expect(roadmapText, term).toContain(term);
    }
    const prominence = ROADMAP.find((item) => item.id === 'trust-community-adoption');
    expect(prominence, 'trust, community and adoption workstream').toBeDefined();
    expect(prominence?.status).toBe('in-progress');
    const prominenceNow = prominence?.now.join(' ') ?? '';
    const prominenceNext = prominence?.next.join(' ') ?? '';
    expect(prominenceNow).toContain('/trust/security/');
    expect(prominenceNow).toContain('/community/');
    expect(prominenceNow).toContain('/adoption.json');
    expect(prominenceNext).toContain('#184');
    expect(prominenceNext).toContain('npm');
    expect(prominenceNext).toContain('MCP registry');
    expect(prominenceNext).toContain('case studies');
    const retirement = ROADMAP.find((item) => item.id === 'vectory-retirement');
    expect(retirement, 'vectory retirement workstream').toBeDefined();
    expect(retirement?.status).toBe('shipped');
    const retirementNow = retirement?.now.join(' ') ?? '';
    const retirementNext = retirement?.next.join(' ') ?? '';
    expect(retirementNow).toContain('migration guide');
    expect(retirementNow).toContain('Claricle::Publish');
    expect(retirementNow).toContain('claricle 0.3.14');
    expect(retirementNow).toContain('eikogram-svg 0.14.11');
    expect(retirementNow).toMatch(/archived/);
    expect(retirementNow).toMatch(/issues are migrated/);
    expect(retirementNow).toContain('eikogram/vectory-rs-legacy');
    expect(retirementNow).toContain('eikogram/eikogram-emfsvg');
    expect(retirementNow).toContain('eikogram/eikogram-postsvg');
    expect(retirementNow).not.toMatch(/pending the owner/);
    expect(retirementNext).toMatch(/stays frozen/);
    expect(retirementNext).toMatch(/redirects to the active/);
    expect(retirementNext).toContain('eikogram-svg-ruby');
    expect(retirementNext).not.toMatch(/pending the owner/);
  });
});

describe('navigation', () => {
  it('marks a section active for its own page and every page beneath it', () => {
    expect(isActivePath('/', '/')).toBe(true);
    expect(isActivePath('/formats/', '/')).toBe(false);
    expect(isActivePath('/formats/', '/formats/')).toBe(true);
    expect(isActivePath('/formats/svg/', '/formats/')).toBe(true);
    expect(isActivePath('/formats', '/formats/')).toBe(true);
    expect(isActivePath('/developers/rust/', '/developers/')).toBe(true);
    expect(isActivePath('/developers/rust/', '/formats/')).toBe(false);
  });

  it('keeps the new sections in the primary navigation and the old routes in the footer', () => {
    const primary = PRIMARY_NAV.map((link) => link.href);
    for (const href of ['/formats/', '/solutions/', '/developers/', '/trust/', '/compare/', '/benchmarks/', '/roadmap/', '/community/']) {
      expect(primary).toContain(href);
    }
    const footer = FOOTER_GROUPS.flatMap((group) => group.links.map((link) => link.href));
    for (const href of [
      '/guide/',
      '/blog/',
      '/projects/',
      '/measurements/',
      '/benchmarks/',
      '/receipts/',
      '/privacy/',
      '/terms/',
      '/trust/',
      '/trust/security/',
      '/community/',
      '/compare/',
      '/roadmap/',
      '/developers/loss-report/',
      '/developers/mcp/',
      '/guide/conversion-receipts/',
      ...GUIDE_FOOTER_LINKS.map((link) => link.href),
      '/developers/quickstarts/',
    ]) {
      expect(footer, `footer link ${href}`).toContain(href);
    }
    expect(DEVELOPER_SUBNAV.map((link) => link.href)).toContain('/developers/quickstarts/');
  });
});

describe('built information architecture', () => {
  let outDir: string;

  beforeAll(() => {
    outDir = mkdtempSync(join(tmpdir(), 'eikogram-ia-'));
    execFileSync('node', ['node_modules/astro/bin/astro.mjs', 'build', '--outDir', outDir], {
      stdio: 'pipe',
    });
  }, 180_000);

  afterAll(() => {
    if (outDir) rmSync(outDir, { recursive: true, force: true });
  });

  it('resolves every primary and footer navigation route', () => {
    const navHrefs = [
      ...PRIMARY_NAV.map((link) => link.href),
      ...FOOTER_GROUPS.flatMap((group) => group.links.map((link) => link.href)),
    ].filter((href) => href.startsWith('/'));
    for (const href of navHrefs) {
      expect(builtFile(outDir, href), `nav route ${href}`).not.toBeNull();
    }
  });

  it('keeps every existing route reachable', () => {
    const existing = [
      '/',
      '/about/',
      '/blog/',
      '/guide/',
      '/guide/getting-started/',
      '/guide/models/',
      '/guide/lenses/',
      '/guide/transformers/',
      '/guide/engines/',
      '/guide/rasterization/',
      '/guide/document-pipeline/',
      '/guide/conversion-receipts/',
      '/developers/mcp/',
      '/projects/',
      '/measurements/',
      '/benchmarks/',
      '/receipts/',
      '/privacy/',
      '/terms/',
    ];
    for (const route of existing) {
      expect(builtFile(outDir, route), `existing route ${route}`).not.toBeNull();
    }
  });

  it('renders the home page with the USP, proof strip, audience cards, quickstarts and trust links', () => {
    const home = stripTags(readBuilt(outDir, '/'));
    expect(home).toContain('Convert through models');
    expect(home).toContain('Conform in the same call');
    expect(home).toContain('wired conversions');
    expect(home).toContain('conformance profiles');
    expect(home).toContain('No GPL. No Ghostscript.');
    expect(home).toContain('LossReport');
    expect(home).toContain('Rust, Ruby, Python, WASM');
    expect(home).toContain('SLSA');
    expect(home).toContain('2027 roadmap');
    const rawHome = readBuilt(outDir, '/');
    for (const href of ['/formats/', '/solutions/', '/developers/', '/trust/', '/compare/', '/roadmap/', '/developers/loss-report/', '/developers/mcp/']) {
      expect(rawHome, `home link ${href}`).toContain(`href="${href}"`);
    }
    expect(rawHome).toContain('cargo add claricle');
    expect(rawHome).toContain('gem install claricle');
    for (const solution of SOLUTIONS) {
      expect(rawHome, `home audience card ${solution.slug}`).toContain(`href="${solutionHref(solution.slug)}"`);
    }
    expect(rawHome).toContain(`href="${DEVELOPER_PATH.href}"`);
  });

  it('renders the formats index with the conversion matrix and unavailable cells marked', () => {
    const html = readBuilt(outDir, '/formats/');
    expect(html).toContain('Conversion matrix');
    expect(html).toContain('format-matrix');
    const text = stripTags(html);
    for (const slug of ALL_FORMATS) {
      expect(text, `format ${slug}`).toContain(FORMATS[slug].name);
      expect(html, `format card ${slug}`).toContain(`href="${formatHref(slug)}"`);
    }
    expect(text).toContain('Twenty-two hub formats');
    expect(text).toContain('every raster format traces to the six vector formats through the eikogram tracing lane');
    expect(text).toContain('484 ordered pairs');
    expect(text).toContain('462 wired conversions');
    expect(text).toContain('299 faithful, 136 lossy and 27 refused');
    expect(text).toContain('22 same-format pairs only');
    expect(text).toContain('claricle 0.4.13');
    expect(text).toContain('17-format, 289-pair ledger');
    expect(text).toContain('0.3.15');
    expect(text).toContain('0.14.12');
    expect(text).toContain('0.1.1');
    expect(text).toContain('17-format wire table');
    expect(text).toContain('LossReport');
    expect(text).toContain('WMF converts both ways');
    expect(text).not.toContain('detect-only');
  });

  it('renders the measurement page with the conversion matrix coverage ledger', () => {
    const html = readBuilt(outDir, '/measurements/');
    const text = stripTags(html);
    expect(text).toContain('Conversion matrix coverage');
    expect(text).toContain('tests/fixtures/conversion-matrix.tsv');
    expect(text).toContain('22');
    expect(text).toContain('484');
    expect(text).toContain('462');
    expect(text).toContain('299 / 136 / 27');
    expect(text).toContain('22 (22 same-format)');
    expect(text).toContain('17-format, 289-pair ledger');
  });

  it('renders the conformance status matrix on the measurements page with every format, profile and the JSON endpoint', () => {
    const html = readBuilt(outDir, '/measurements/');
    expect(html).toContain('id="conformance-matrix"');
    expect(html).toContain('Conformance status matrix');
    expect(html).toContain('href="/conformance-matrix.json"');
    const section = html.match(/<section\b[^>]*id="conformance-matrix"[\s\S]*?<\/section>/)?.[0];
    expect(section, 'conformance matrix section').toBeDefined();
    const decodeEntities = (value: string): string =>
      value
        .replace(/&#39;|&#x27;|&apos;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&');
    const text = decodeEntities(stripTags(section!));
    const stats = conformanceMatrixStats();
    expect(stats.rows).toBe(73);
    expect(stats.formats).toBe(22);
    for (const term of [
      'Formats with a lens',
      'Formats without a lens',
      'Rows',
      'Profiles',
      'veraPDF parity rows',
      'Ruby 44',
      'Rust 5',
      'Both 8',
      'None 16',
      '53 shipped',
      '4 partial',
      '16 no lens',
      '73',
      '57',
    ]) {
      expect(text, `matrix summary ${term}`).toContain(term);
    }
    expect(text).toContain('eikogram-conformance-matrix/1');
    expect(section).toContain(CONFORMANCE_MATRIX.note);
    expect((section!.match(/class="format-block"/g) ?? []).length).toBe(22);
    expect((section!.match(/class="ia-table conformance-matrix-table"/g) ?? []).length).toBe(22);
    expect((section!.match(/class="badge engine-ruby"/g) ?? []).length).toBe(44);
    expect((section!.match(/class="badge engine-rust"/g) ?? []).length).toBe(5);
    expect((section!.match(/class="badge engine-both"/g) ?? []).length).toBe(8 + 6);
    expect((section!.match(/class="badge engine-none"/g) ?? []).length).toBe(16 + 16);
    expect((section!.match(/class="status shipped"/g) ?? []).length).toBe(53 + 6);
    expect((section!.match(/class="status partial"/g) ?? []).length).toBe(4);
    expect((section!.match(/class="status no-lens"/g) ?? []).length).toBe(16 + 16);
    expect((section!.match(/class="badge parity-verapdf"/g) ?? []).length).toBe(12);
    for (const entry of conformanceMatrixFormats()) {
      expect(text, `matrix format ${entry.format}`).toContain(entry.name);
      expect(section, `matrix format link ${entry.format}`).toContain(`href="/formats/${entry.format}/"`);
      expect(text, `matrix format summary ${entry.format}`).toContain(entry.summary);
      for (const note of entry.notes) {
        expect(text, `matrix format note ${entry.format}`).toContain(note);
      }
      expect(text, `matrix engine label ${entry.format}`).toContain(ENGINE_LABELS[entry.engine]);
      expect(text, `matrix status label ${entry.format}`).toContain(STATUS_LABELS[entry.status]);
    }
    for (const row of conformanceMatrixRows()) {
      const key = `${row.format}:${row.profile ?? 'no-lens'}`;
      expect(text, key).toContain(row.scope);
      expect(text, key).toContain(row.label);
      expect(text, key).toContain(row.parity);
      expect(text, key).toContain(STATUS_LABELS[row.status]);
      if (row.profile) expect(text, key).toContain(row.profile);
      if (row.rules !== null) expect(text, key).toContain(`${row.rules} declared rules`);
      if (row.registered !== null) expect(text, key).toContain(`${row.registered} registered checks`);
      for (const note of row.notes) expect(text, key).toContain(note);
      for (const link of row.evidence) {
        expect(section, `matrix evidence ${key} ${link.url}`).toContain(`href="${link.url}"`);
      }
    }
    for (const term of [
      'Ruby + Rust',
      'No lens',
      'No conform lens',
      'Error::NoConformLens',
      'veraPDF 1.30.2 180/180',
      'Flavour 1b',
      'SVG 2 secure-static (opt-in)',
      'svg-secure-static',
      'structural core',
      'never inflates IDAT',
      '102 implemented',
      'MS-WMF',
      'Eikomatrix Matrix',
    ]) {
      expect(text, `matrix term ${term}`).toContain(term);
    }
    expect(section).toContain(
      `https://github.com/eikogram/eikogram-pdf-ruby/blob/main/lib/eikogram/pdf/conformance/pdf_a.rb`
    );
    expect(section).toContain(
      'https://github.com/claricle/claricle-rs/blob/main/src/emf_conform.rs'
    );
    // The machine-readable matrix is served statically and matches the module.
    const published = JSON.parse(readFileSync(join(outDir, 'conformance-matrix.json'), 'utf8'));
    expect(published).toEqual(CONFORMANCE_MATRIX);
    expect(published.schema).toBe('eikogram-conformance-matrix/1');
    expect(published.formats).toHaveLength(22);
    expect(published.rows).toHaveLength(73);
  });

  it('renders every format page with capabilities, profiles, targets and status', () => {
    for (const slug of ALL_FORMATS) {
      const html = readBuilt(outDir, formatHref(slug));
      const text = stripTags(html);
      const entry = FORMATS[slug];
      expect(text, slug).toContain(entry.name);
      expect(text, slug).toContain(entry.longName);
      for (const heading of ['Capabilities', 'Conformance profiles', 'Conversion targets', 'Status', 'Published packages', 'Boundaries']) {
        expect(text, `${slug} heading ${heading}`).toContain(heading);
      }
      for (const key of CAPABILITY_ORDER) {
        expect(text, `${slug} capability ${key}`).toContain(key === 'convert' ? 'Convert' : key.charAt(0).toUpperCase() + key.slice(1));
      }
      if (entry.profileSection) {
        for (const row of profilesFor(slug)) {
          expect(text, `${slug} profile ${row.profile}`).toContain(row.profile);
        }
      } else {
        expect(text, `${slug} no lens`).toContain('No conformance lens');
      }
      for (const target of CONVERSION_MATRIX[slug]) {
        expect(html, `${slug} target ${target}`).toContain(`href="${formatHref(target as FormatSlug)}"`);
      }
      for (const packageId of entry.packages) {
        expect(text, `${slug} package ${packageId}`).toContain(packageRef(packageId).name);
      }
      if (slug === 'wmf') {
        expect(text).toContain('bidirectional');
        expect(text).toContain('WMF converts to 21 targets');
        expect(text).toContain('WMF writer');
        expect(text).not.toContain('detect-only');
        expect(text).toContain('wmf-playback');
      }
      if (RASTER_FORMATS.includes(slug)) {
        expect(text).toContain(`Raster → vector tracing: ${FORMATS[slug].name} traces to SVG, EMF, CGM, PDF`);
        expect(text).toContain('eikogram tracing lane');
      }
      if (slug === 'pdf') {
        expect(text).toContain('PDF/A in all 11 flavours');
        expect(text).toContain('180/180');
      }
      for (const target of CONVERSION_MATRIX[slug]) {
        const row = matrixRow(slug, target as FormatSlug)!;
        for (const code of row.loss_codes) {
          expect(text, `${slug} loss code ${code} for ${target}`).toContain(code);
        }
        expect(html, `${slug} outcome table`).toContain(`href="${formatHref(target as FormatSlug)}"`);
      }
      if (slug === 'jpeg' || slug === 'avif' || slug === 'heic') {
        expect(text).toContain('lossy_compression');
      }
      if (['jpeg', 'webp', 'tiff', 'gif', 'bmp', 'avif', 'jxl', 'heic'].includes(slug)) {
        expect(text, `${slug} Ruby detection`).toContain('Detected in Ruby');
        expect(text, `${slug} wire table`).toContain('17-format wire table');
      }
      if (slug === 'jxl') {
        expect(text).toContain('lossless distance 0');
        expect(text).toContain('module-size');
      }
      if (slug === 'wmf') {
        expect(text).toContain('shape-approximated');
        expect(text).toContain('empty-matrix');
      }
      if (slug === 'svg') {
        expect(text).toContain('shape-approximated');
        expect(text).toContain('cgm-lower-draw-field');
        expect(text).toContain('quiet-zone');
      }
    }
  });

  it('renders the solutions overview and every audience page', () => {
    const index = stripTags(readBuilt(outDir, '/solutions/'));
    for (const solution of SOLUTIONS) {
      expect(index, `solutions index ${solution.slug}`).toContain(solution.name);
      const html = readBuilt(outDir, solutionHref(solution.slug));
      const text = stripTags(html);
      expect(text, solution.slug).toContain(solution.name);
      for (const heading of [
        'The problem',
        'What eikogram provides',
        'Relevant formats',
        'Guarantees',
        'Example',
        'Read next',
      ]) {
        expect(text, `${solution.slug} heading ${heading}`).toContain(heading);
      }
      for (const provider of solution.provides) {
        expect(text, `${solution.slug} provides ${provider.title}`).toContain(provider.title);
      }
      if (solution.integration) {
        expect(text, `${solution.slug} integration heading`).toContain('Integration');
        expect(text, `${solution.slug} integration title`).toContain(solution.integration.title);
        for (const step of solution.integration.steps) {
          expect(text, `${solution.slug} integration step ${step.title}`).toContain(step.title);
        }
        expect(text, `${solution.slug} integration boundary`).toContain(solution.integration.boundary);
      }
      for (const format of solution.formats) {
        expect(html, `${solution.slug} format link ${format}`).toContain(`href="${formatHref(format)}"`);
      }
      expect(html, `${solution.slug} example`).toContain('ia-code');
    }
    expect(index).toContain('Developers and SDKs');
    expect(readBuilt(outDir, '/solutions/')).toContain(`href="${DEVELOPER_PATH.href}"`);
  });

  it('renders the developer hub with published quickstarts, in-progress runtimes, LossReport and roadmap pointers', () => {
    const html = readBuilt(outDir, '/developers/');
    const text = stripTags(html);
    for (const term of ['Rust', 'Ruby', 'CLI', 'Python', 'TypeScript', 'WASM', 'LossReport', 'MCP server']) {
      expect(text, `developers term ${term}`).toContain(term);
    }
    expect(text).toContain('Quickstarts');
    expect(text).toContain('In progress');
    expect(text).toContain('cargo add claricle');
    expect(text).toContain('gem install claricle');
    expect(text).toContain('pip install claricle');
    expect(text).toContain('npm install claricle');
    expect(text).toContain('not published yet');
    expect(text).toContain('Partially published');
    expect(text).toContain('Built, not yet published');
    expect(text).toContain('claricle-wasm');
    expect(html).toContain('href="/developers/loss-report/"');
    expect(html).toContain('href="/developers/mcp/"');
    expect(html).toContain('href="/developers/quickstarts/"');
    expect(html).toContain('href="/developers/quickstarts/#python"');
    expect(html).toContain('href="/developers/quickstarts/#typescript"');
    expect(html).toContain('href="/roadmap/#bindings-wasm"');
    expect(html).toContain('href="/guide/lenses/"');
    for (const term of ['claricle_formats', 'claricle_supports', 'claricle_convert', 'claricle_conform']) {
      expect(text, `developers MCP term ${term}`).toContain(term);
    }

    for (const route of ['/developers/rust/', '/developers/ruby/', '/developers/cli/', '/developers/mcp/', '/developers/loss-report/']) {
      expect(builtFile(outDir, route), route).not.toBeNull();
    }
    const rust = stripTags(readBuilt(outDir, '/developers/rust/'));
    expect(rust).toContain('cargo add claricle');
    expect(rust).toContain('claricle::convert');
    expect(rust).toContain('LossReport');
    expect(rust).toContain('diagnostics-v1');
    expect(rust).toContain('Format::Png');
    expect(rust).toContain('Heic');
    expect(rust).toContain('Wmf');
    expect(rust).toContain('0.4.13');
    expect(rust).toContain('0.1.8');
    expect(rust).toContain('0.2.4');
    expect(rust).toContain('0.4.12');
    expect(rust).toContain('ConvertOptions');
    expect(rust).toContain('C2PA');
    expect(rust).toContain('claricle-wasm');
    expect(rust).toContain('claricle 0.1.0');
    expect(rust).toContain('eikomatrix');
    expect(rust).toContain('rate-limited PyPI upload');
    const ruby = stripTags(readBuilt(outDir, '/developers/ruby/'));
    expect(ruby).toContain('gem install claricle');
    expect(ruby).toContain('Claricle.convert');
    expect(ruby).toContain('Eikogram::Svg::Conform');
    expect(ruby).toContain('Claricle::Receipt.verify');
    expect(ruby).toContain('Claricle.repair');
    expect(ruby).toContain('Models::Issue#remediation');
    expect(ruby).toContain('Python');
    expect(ruby).toContain('TypeScript');
    const cli = stripTags(readBuilt(outDir, '/developers/cli/'));
    expect(cli).toContain('claricle conform');
    expect(cli).toContain('claricle convert');
    expect(cli).toContain('claricle repair');
    expect(cli).toContain('claricle verify-receipt');
    expect(cli).toContain('Exit codes');
    expect(cli).toContain('Python bindings');
    const mcp = stripTags(readBuilt(outDir, '/developers/mcp/'));
    for (const term of ['claricle-mcp', 'claricle_formats', 'claricle_supports', 'claricle_convert', 'claricle_conform', 'claricle_repair', 'Claude Code', 'Cursor', 'Codex', 'no_conform_lens', 'no_repair', 'publish = false', 'claricle-wasm', 'convertPage', 'eikomatrix']) {
      expect(mcp, `mcp term ${term}`).toContain(term);
    }
    const loss = stripTags(readBuilt(outDir, '/developers/loss-report/'));
    expect(loss).toContain('faithful');
    expect(loss).toContain('LossReport');
    expect(loss).toContain('shape-approximated');
    expect(loss).toContain('run-device-paint');
  });

  it('renders the trust page with conformance, security, licence, provenance and verifiable receipts', () => {
    const html = readBuilt(outDir, '/trust/');
    const text = stripTags(html);
    for (const term of [
      'Conformance evidence',
      'Security and fuzzing',
      'No panics',
      'Typed errors only',
      'Bounded memory',
      'No GPL',
      'Ghostscript',
      'SLSA',
      'Sigstore',
      'SHA256SUMS',
      'Verifiable conversion receipts',
    ]) {
      expect(text, `trust term ${term}`).toContain(term);
    }
    expect(html).toContain('href="/measurements/"');
    expect(html).toContain('href="/receipts/"');
    expect(html).toContain('id="conformance"');
    expect(html).toContain('id="conformance-matrix"');
    expect(html).toContain('href="/measurements/#conformance-matrix"');
    expect(html).toContain('href="/conformance-matrix.json"');
    expect(html).toContain('id="security"');
    expect(html).toContain('id="license"');
    expect(html).toContain('id="provenance"');
    expect(html).toContain('id="verifiable-receipts"');
    expect(text).toContain('Conformance status matrix');
    expect(text).toContain('73 rows across');
    expect(text).toContain('22 formats');
    expect(text).toContain('16 formats with no conform lens');
    expect(text).toContain('Error::NoConformLens');
    expect(text).toContain('conformance-matrix.json');
    expect(text).toContain('fuzz');
    expect(text).toContain('emf-rs');
    expect(text).toContain('eikogram-ps');
    expect(text).toContain('eikopixel-png');
    for (const term of ['180/180', 'veraPDF 1.30.2', 'Ed25519', 'claricle.receipt', 'verify-receipt', 'claricle-rs main after the 0.4.13 release', '17-format, 289-pair ledger', 'claricle-ffi 0.1.1', 'eikogram tracing lane', 'Comparative benchmarks', 'C2PA']) {
      expect(text, `trust evidence ${term}`).toContain(term);
    }
    expect(html).toContain('href="/benchmarks/"');
    expect(html).toContain('href="/guide/conversion-receipts/"');
    expect(html).toContain('href="/trust/security/"');
  });

  it('renders the security and licence FAQ with the security model, published bounds, SVG policy, receipts, licence table and disclosure channel', () => {
    const html = readBuilt(outDir, '/trust/security/');
    const text = stripTags(html);
    for (const term of [
      'Security and licence FAQ',
      'Local, in-process conversion with no interpreter',
      'serde_json',
      'RFC 3161',
      'No external interpreter',
      'Ghostscript',
      'ImageMagick',
      'Deterministic output',
      'Fuzz testing',
      'emf-rs',
      'eikogram-ps',
      'eikopixel-png',
      'Resource bounds on hostile input',
      '256 MiB input',
      '1,000,000 chunks',
      '64 Mi pixels',
      '10,000 diagnostics',
      '5-second deadline',
      '16 MiB',
      'filter.max_decoded_bytes',
      'pdf.decompression_bound_exceeded',
      'pdf.timeout',
      '64 MiB',
      'parser.max_nesting_depth',
      'content.max_form_depth',
      '32,768 pixels per output axis',
      '64,000,000 output pixels',
      '256 MiB output buffer',
      'DOCTYPE',
      'internal',
      'external DTD',
      'data:',
      '@import',
      'svg_2_secure_static',
      'svg-secure-static',
      'svg2.secure_static.external_reference',
      'svg.illegal_character_removed',
      'svg.xml_declaration_position',
      'svg.namespace_declaration_added',
      'viewbox_generation',
      'REPAIR_MAX_BYTES',
      'Claricle::UnsupportedFormat',
      'claricle.receipt',
      'Ed25519',
      'verify-receipt',
      'no GPL or AGPL',
      'BSD-2-Clause',
      'BSD-3-Clause',
      'libz-sys',
      'jxl-encoder',
      'AGPL-3.0-only',
      'jixel',
      'IJG',
      'security.reports@ribose.com',
      'RFC 9116',
      'security.txt',
      'coordinated disclosure',
      'CVE Numbering Authority',
    ]) {
      expect(text, `security FAQ term ${term}`).toContain(term);
    }
    expect(html).toContain('id="model"');
    expect(html).toContain('id="bounds"');
    expect(html).toContain('id="svg"');
    expect(html).toContain('id="receipts"');
    expect(html).toContain('id="licences"');
    expect(html).toContain('id="disclosure"');
    expect(html).toContain('id="sources"');
    expect(html).toContain('href="/guide/clean-room-no-gpl/"');
    expect(html).toContain('href="/guide/conversion-receipts/"');
    expect(html).toContain('href="/trust/"');
    expect(html).toContain('href="/roadmap/#verifiable-receipts"');
    expect(html).toContain('href="https://www.ribose.com/.well-known/security.txt"');
    expect(html).toContain('href="https://www.ribose.com/security"');
    expect(html).toContain('href="mailto:security.reports@ribose.com"');
    expect(html).toContain('href="https://crates.io/api/v1/crates/claricle/0.4.13/dependencies"');
  });

  it('renders the community page with trackers, architecture rulings, contribution rules, release train, roadmap process and the adoption snapshot', () => {
    const html = readBuilt(outDir, '/community/');
    const text = stripTags(html);
    for (const term of [
      'Community, issues and the roadmap process',
      'Where to file issues and pull requests',
      'claricle/claricle',
      'eikogram',
      'eikopixel',
      'eikomatrix',
      'eikobar',
      'Architecture rulings and the RFC process',
      'claricle/claricle#125',
      'claricle/claricle#202',
      'Contributor License Agreement',
      'cla.ribose.com/icla',
      '@ribose-cla agree',
      'cla.ribose.com/organizations',
      'riboseinc/oss-guides',
      'CODE_OF_CONDUCT',
      'test doubles',
      'Release train and cadence',
      'workflow_dispatch',
      'Trusted Publishing',
      'SHA256SUMS',
      'Sigstore',
      'How the roadmap is updated',
      'Owner-gated items still open',
      'claricle/claricle#184',
      'MCP registry',
      'external case studies',
      'Adoption snapshot',
      'point-in-time snapshot',
      'RubyGems API',
      'crates.io API',
      'PyPI JSON API',
      'GitHub REST API',
      'HTTP 404',
      'claricle-wasm',
      'renamed from claricle-wasm',
      'not part of this snapshot',
      'pending a PyPI rate limit',
      'Every crate in the snapshot was published in December 2026',
      'PyPI JSON API publishes no download counts',
    ]) {
      expect(text, `community term ${term}`).toContain(term);
    }
    expect(html).toContain('href="/adoption.json"');
    expect(html).toContain('href="/trust/security/#disclosure"');
    expect(html).toContain('href="/roadmap/#trust-community-adoption"');
    expect(html).toContain('id="orgs"');
    expect(html).toContain('id="architecture"');
    expect(html).toContain('id="contributing"');
    expect(html).toContain('id="releases"');
    expect(html).toContain('id="roadmap-process"');
    expect(html).toContain('id="adoption"');
    expect(text).toContain(ADOPTION.snapshot_date);
    expect(text).toContain(ADOPTION_SCHEMA);
    // The rendered summary totals and table values agree with the data module.
    expect(text).toContain(formatCount(rubyGemsDownloadsTotal()));
    expect(text).toContain(formatCount(cratesDownloadsTotal()));
    expect(text).toContain(formatCount(cratesRecentDownloadsTotal()));
    expect(text).toContain(formatCount(githubStarsTotal()));
    expect(text).toContain(formatCount(githubArchivedStarsTotal()));
    expect(text).toContain(String(githubNonForkRepoTotal()));
    expect(text).toContain(String(githubRepoTotal()));
    expect(text).toContain(String(pypiReleaseTotal()));
    expect(text).toContain(String(npmPublishedCount()));
    for (const row of ADOPTION.rubygems) {
      expect(text, `rubygems row ${row.name}`).toContain(row.name);
      expect(text, `rubygems version ${row.name}`).toContain(row.latest_version);
      expect(text, `rubygems downloads ${row.name}`).toContain(formatCount(row.downloads));
      expect(text, `rubygems versions ${row.name}`).toContain(String(row.versions));
      expect(html, `rubygems source ${row.name}`).toContain(`href="${row.url}"`);
      expect(html, `rubygems api ${row.name}`).toContain(`href="${row.api}"`);
    }
    for (const row of ADOPTION.crates) {
      expect(text, `crate row ${row.name}`).toContain(row.name);
      expect(text, `crate version ${row.name}`).toContain(row.latest_version);
      expect(text, `crate downloads ${row.name}`).toContain(formatCount(row.downloads));
      expect(html, `crate source ${row.name}`).toContain(`href="${row.url}"`);
    }
    for (const row of ADOPTION.pypi) {
      expect(text, `pypi row ${row.name}`).toContain(row.name);
      expect(text, `pypi version ${row.name}`).toContain(row.latest_version);
      expect(text, `pypi releases ${row.name}`).toContain(String(row.releases));
      expect(formatMetric(row.downloads)).toBe('—');
    }
    for (const row of ADOPTION.npm) {
      expect(text, `npm row ${row.name}`).toContain(row.name);
      expect(text, `npm row ${row.name} status`).toContain(`No (HTTP ${row.http_status})`);
      expect(text, `npm row ${row.name} note`).toContain(
        'Not found on the npm registry at snapshot time (HTTP 404)'
      );
      expect(text, `npm row ${row.name} note`).toContain('2FA step');
    }
    for (const org of ADOPTION.github.orgs) {
      expect(text, `github org ${org.org}`).toContain(org.org);
      expect(html, `github source ${org.org}`).toContain(`href="${org.url}"`);
      for (const repo of org.starred_repos) {
        expect(html, `github starred ${repo.name}`).toContain(`href="${repo.url}"`);
        expect(text, `github starred stars ${repo.name}`).toContain(`${repo.stars}`);
      }
    }
    expect(html).toContain('aria-current="page"');
  });

  it('serves the adoption snapshot at /adoption.json matching the committed data file', () => {
    const built = JSON.parse(readFileSync(join(outDir, 'adoption.json'), 'utf8'));
    const source = JSON.parse(
      readFileSync(new URL('../src/data/adoption.json', import.meta.url), 'utf8')
    );
    expect(built).toEqual(source);
    expect(built.schema).toBe(ADOPTION_SCHEMA);
    expect(built.snapshot_date).toBe('2027-01-01');
    expect(built.rubygems).toHaveLength(8);
    expect(built.crates).toHaveLength(17);
    expect(built.pypi).toHaveLength(7);
    expect(built.npm).toHaveLength(1);
    expect(built.github.orgs).toHaveLength(4);
  });

  it('renders the compare page with every named alternative and the measured benchmark pointer', () => {
    const html = readBuilt(outDir, '/compare/');
    const text = stripTags(html);
    for (const name of [
      'ImageMagick',
      'Ghostscript',
      'fig2dev-rs',
      'resvg',
      'hayro',
      'krilla',
      'veraPDF',
      'Arlington',
      'Cloud converters',
    ]) {
      expect(text, `compare name ${name}`).toContain(name);
    }
    for (const differentiator of [
      'Model-native',
      'A LossReport on every conversion',
      'Embedded conformance lenses',
      'Permissive, clean-room stack',
      'Multi-runtime backend',
      'Deterministic output',
    ]) {
      expect(text, `differentiator ${differentiator}`).toContain(differentiator);
    }
    expect(text).toContain('Comparative speed and size figures are published');
    expect(text).toMatch(/\d+ successful measured rows/);
    expect(text).toContain(`medians of ${BENCHMARKS.methodology.runs} runs`);
    expect(html).toContain('href="/benchmarks/"');
    expect(text).toContain('What eikogram does not claim');
    expect(text).toContain('180/180');
    expect(text).toContain('32 measured profile entries');
    expect(text).toContain('Raster → vector tracing is polygonal and lossy');
    expect(text).toContain('484 ordered pairs');
    expect(text).toContain('462 of them wired');
    expect(text).toContain('299 faithful, 136 lossy and 27 refused');
    // Recorded conformance evidence table and pointers.
    expect(html).toContain('id="conformance-evidence"');
    expect(text).toContain('Recorded veraPDF parity evidence');
    expect(text).toContain(CONFORMANCE_STATUS_LABEL);
    expect(text).toContain(parityAgreeText());
    expect(text).toContain('15 fixtures');
    expect(text).toContain('12 flavours');
    expect(text).toContain('PDF/A');
    expect(text).toContain('PDF/UA-1');
    expect(text).toContain('WTPDF');
    expect(text).toContain('pull request #209');
    expect(html).toContain('href="/benchmarks/#conformance"');
    expect(html).toContain('href="/benchmarks/#fidelity"');
    expect(html).toContain('href="/measurements/#conformance-matrix"');
    expect(html).toContain('href="/conformance-matrix.json"');
    expect(text).toContain('conformance status matrix');
    expect(text).toContain('73 format-and-profile rows across 22 formats');
    expect(text).toContain('16 formats with no conform lens');
    for (const flavour of parityFlavours()) {
      expect(text, `compare conformance flavour ${flavour}`).toContain(flavour);
    }
    for (const family of embeddedProfiles()) {
      for (const profile of family.profiles) {
        expect(text, `compare embedded profile ${profile}`).toContain(profile);
      }
    }
    // No comparative performance numbers are asserted in the comparison table.
    expect(text).not.toMatch(/\d+(\.\d+)?\s*(x|times)\s+(faster|slower)/i);
  });

  it('renders the benchmarks page with measured tables, methodology, caveats and the reproducible command', () => {
    const html = readBuilt(outDir, '/benchmarks/');
    const text = stripTags(html);
    expect(text).toContain('Measured on a real machine, reproducible');
    expect(text).toContain('Environment and tools');
    expect(text).toContain('Results by case');
    expect(text).toContain('Methodology');
    expect(text).toContain('What was not measured');
    expect(text).toContain('What these numbers do not say');
    expect(text).toContain('node benchmarks/run.mjs');
    expect(text).toContain('benchmarks/claricle_runner.rb');
    expect(text).toContain(`${measuredRowCount()} measured rows`);
    expect(text).toContain(`${measuredToolCount()} tools`);
    expect(text).toContain('fastest in this run');
    expect(text).toContain('SHA-256');
    expect(text).toContain('Deterministic');
    expect(text).not.toContain('NaN');
    expect(text).not.toContain('undefined');
    expect(html).toContain('href="/compare/"');
    expect(html).toContain('href="/measurements/"');
    expect(html).toMatch(/<a[^>]*href="\/benchmarks\/"[^>]*aria-current="page"[^>]*>\s*Benchmarks\s*<\/a>/);
    for (const name of BENCHMARK_CASE_NAMES) {
      const rows = BENCHMARKS.cases.filter((row) => row.name === name);
      const first = rows[0];
      expect(html, `benchmark case anchor ${name}`).toContain(`id="case-${name}"`);
      expect(text, `benchmark case ${name}`).toContain(`${first.from.toUpperCase()} → ${first.to.toUpperCase()}`);
      for (const row of rows) {
        const toolName = toolFor(row.tool)?.name ?? row.tool;
        expect(text, `${name} tool ${row.tool}`).toContain(toolName);
        expect(text, `${name} version ${row.tool_version}`).toContain(row.tool_version);
      }
    }
    for (const entry of BENCHMARKS.not_measured) {
      expect(text, `not measured ${entry.tool}`).toContain(entry.tool);
      expect(text, `not measured reason ${entry.tool}`).toContain(entry.reason);
    }
    for (const tool of ['claricle', 'resvg', 'rsvg-convert (librsvg)', 'ImageMagick (magick)', 'Inkscape', 'MuPDF (mutool draw)', 'Ghostscript (gs)', 'potrace']) {
      expect(text, `benchmark tool ${tool}`).toContain(tool);
    }
    for (const caveat of ['load average', 'process start and exit', 'structural check', 'pixel-difference fidelity score']) {
      expect(text, `benchmark caveat ${caveat}`).toContain(caveat);
    }
    // Fidelity vs reference section, rendered from the fidelity block.
    expect(html).toContain('id="fidelity"');
    expect(text).toContain('Fidelity vs reference');
    expect(text).toContain('Fidelity caveats');
    expect(text).toContain(BENCHMARKS.fidelity.definition);
    expect(text).toContain(BENCHMARKS.fidelity.normalization);
    expect(text).toContain(BENCHMARKS.fidelity.reference_policy);
    expect(text).toContain(BENCHMARKS.fidelity.reproduce);
    expect(text).toContain('Differing pixels');
    for (const caveat of BENCHMARKS.fidelity.caveats) {
      expect(text, `fidelity caveat ${caveat}`).toContain(caveat);
    }
    for (const caseDef of fidelityCases()) {
      expect(html, `fidelity case anchor ${caseDef.name}`).toContain(`id="fidelity-${caseDef.name}"`);
      expect(text, `fidelity case ${caseDef.name} reference`).toContain(caseDef.reference_label);
      expect(text, `fidelity case ${caseDef.name} basis`).toContain(caseDef.reference_basis);
      expect(text, `fidelity case ${caseDef.name} note`).toContain(caseDef.note);
      for (const row of caseDef.rows) {
        expect(text, `fidelity tool ${caseDef.name}/${row.tool}`).toContain(
          toolFor(row.tool)?.name ?? row.tool,
        );
      }
    }
    // Recorded conformance comparison section.
    expect(html).toContain('id="conformance"');
    expect(text).toContain('Conformance comparison');
    expect(text).toContain('Recorded veraPDF parity evidence');
    expect(text).toContain(CONFORMANCE_STATUS_LABEL);
    expect(text).toContain(parityAgreeText());
    expect(text).toContain(
      `${CONFORMANCE.verapdf_parity.validator} ${CONFORMANCE.verapdf_parity.validator_version}`,
    );
    expect(text).toContain(CONFORMANCE.recorded_from.harness);
    expect(text).toContain(CONFORMANCE.recorded_from.reproduce);
    expect(html).toContain(CONFORMANCE.recorded_from.pull_request);
    expect(html).toContain(CONFORMANCE.recorded_from.harness_url);
    expect(text).toContain(CONFORMANCE.boundary);
    expect(text).toContain(`${embeddedProfileCount()} entries`);
    expect(text).toContain(`${CONFORMANCE.verapdf_parity.fixtures} (3 pinned corpus + 12 generated)`);
    for (const flavour of parityFlavours()) {
      expect(text, `conformance flavour ${flavour}`).toContain(flavour);
    }
    for (const family of embeddedProfiles()) {
      expect(text, `embedded family ${family.key}`).toContain(family.label);
      expect(text, `embedded profiles ${family.key}`).toContain(family.profiles.join(', '));
    }
  });

  it('renders the roadmap page with every workstream and its status label', () => {
    const html = readBuilt(outDir, '/roadmap/');
    const text = stripTags(html);
    for (const item of ROADMAP) {
      expect(html, `roadmap anchor ${item.id}`).toContain(`id="${item.id}"`);
      expect(text, `roadmap title ${item.id}`).toContain(item.title);
    }
    for (const label of ['Shipped', 'In progress', 'Planned']) {
      expect(text, `status ${label}`).toContain(label);
    }
    expect(html).toContain('https://github.com/claricle/claricle/issues/202');
  });

  it('sets page metadata, structured data and current-page navigation on every new page', () => {
    const routes = [
      '/',
      '/formats/',
      ...ALL_FORMATS.map((slug) => formatHref(slug)),
      '/solutions/',
      ...SOLUTIONS.map((solution) => solutionHref(solution.slug)),
      '/developers/',
      '/developers/rust/',
      '/developers/ruby/',
      '/developers/cli/',
      '/developers/mcp/',
      '/developers/loss-report/',
      '/trust/',
      '/trust/security/',
      '/community/',
      '/compare/',
      '/benchmarks/',
      '/roadmap/',
    ];
    for (const route of routes) {
      const html = readBuilt(outDir, route);
      expect(html, route).toContain('<main id="main"');
      expect((html.match(/<h1\b/g) ?? []).length, `${route} h1 count`).toBe(1);
      expect(html, `${route} canonical`).toContain(`<link rel="canonical" href="https://www.eikogram.org${route}"`);
      expect(html, `${route} description`).toMatch(/<meta name="description" content="[^"]{40,}"/);
      expect(html, `${route} JSON-LD`).toContain('application/ld+json');
      expect(html, `${route} skip link`).toContain('Skip to content');
      expect(html, `${route} nav toggle`).toContain('aria-controls="primary-nav"');
      expect(html, `${route} nav menu`).toContain('id="primary-nav"');
    }
    const formatPage = readBuilt(outDir, '/formats/pdf/');
    expect(formatPage).toMatch(/<a[^>]*href="\/formats\/"[^>]*aria-current="page"[^>]*>\s*Formats\s*<\/a>/);
    const developerPage = readBuilt(outDir, '/developers/rust/');
    expect(developerPage).toMatch(/<a[^>]*href="\/developers\/"[^>]*aria-current="page"[^>]*>\s*Developers\s*<\/a>/);
    const roadmap = JSON.parse(
      readBuilt(outDir, '/roadmap/').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)!
        .map((block) => block.replace(/<script[^>]*>|<\/script>/g, ''))
        .find((json) => json.includes('"BreadcrumbList"'))!
    );
    expect(roadmap['@type']).toBe('BreadcrumbList');
    expect(roadmap.itemListElement[0].item).toBe('https://www.eikogram.org/roadmap/');
  });

  it('resolves every internal link on the new pages', () => {
    const routes = [
      '/',
      '/formats/',
      ...ALL_FORMATS.map((slug) => formatHref(slug)),
      '/solutions/',
      ...SOLUTIONS.map((solution) => solutionHref(solution.slug)),
      '/developers/',
      '/developers/rust/',
      '/developers/ruby/',
      '/developers/cli/',
      '/developers/mcp/',
      '/developers/loss-report/',
      '/trust/',
      '/trust/security/',
      '/community/',
      '/compare/',
      '/benchmarks/',
      '/roadmap/',
    ];
    const broken: string[] = [];
    for (const route of routes) {
      const html = readBuilt(outDir, route);
      for (const href of internalHrefs(html)) {
        if (!builtFile(outDir, href)) broken.push(`${route} -> ${href}`);
      }
    }
    expect(broken).toEqual([]);
  });


  it('builds the migration guides, whitepapers and integration pages', () => {
    const added = GUIDE_SECTIONS.filter((section) => section.key !== 'core')
      .flatMap((section) => section.pages);
    expect(added.length).toBe(8);
    for (const page of added) {
      expect(builtFile(outDir, page.path), `new guide route ${page.path}`).not.toBeNull();
      expect(page.title, page.path).toBeTruthy();
      expect((page.description ?? '').length, page.path).toBeGreaterThanOrEqual(40);
    }
    expect(builtFile(outDir, '/developers/quickstarts/'), 'quickstarts route').not.toBeNull();
    for (const href of GUIDE_FOOTER_LINKS.map((link) => link.href)) {
      expect(builtFile(outDir, href), `footer guide route ${href}`).not.toBeNull();
    }
  });

  it('renders the Ghostscript migration guide with real commands, lenses and boundaries', () => {
    const html = readBuilt(outDir, '/guide/migrating-from-ghostscript/');
    const text = stripTags(html);
    for (const term of [
      'Ghostscript',
      'claricle convert figure.eps --to png',
      'claricle convert document.pdf --to svg',
      'LossReport',
      'conformance',
      'verify-receipt',
      'claricle.receipt',
      'PDF/A-4',
      'PDF/UA-2',
      'WTPDF',
      'No PDF editing or signing; tagged generation pending',
      'Eikogram::Pdf.validate_file',
      'operator-unsupported',
    ]) {
      expect(text, `ghostscript guide term ${term}`).toContain(term);
    }
    expect(html).toContain('href="/guide/pdf-a4-ua2-wtpdf/"');
    expect(html).toContain('href="/developers/loss-report/"');
  });

  it('renders the ImageMagick migration guide with the matrix and codec facts', () => {
    const html = readBuilt(outDir, '/guide/migrating-from-imagemagick/');
    const text = stripTags(html);
    for (const term of [
      'ImageMagick',
      '484 ordered pairs',
      '462 wired',
      '299',
      '22-format',
      'WMF converts both ways',
      'PSD',
      'PNM',
      'TGA',
      'QOI',
      'DDS',
      'LossReport',
      'alpha_dropped',
      'chroma_subsampling',
      'lossy_compression',
      'Eikopixel Surface',
      'JPEG',
      'WebP',
      'TIFF',
      'GIF',
      'BMP',
      'AVIF',
      'JPEG XL',
      'HEIC',
      'Format::Jpeg',
      'eikogram validate',
      'eikopixel validate',
      'eikomatrix validate',
      'pixel editing',
    ]) {
      expect(text, `imagemagick guide term ${term}`).toContain(term);
    }
    expect(html).toContain('href="/formats/"');
  });

  it('renders the vectory migration guide as the complete parity mapping', () => {
    const html = readBuilt(outDir, '/guide/migrating-from-vectory/');
    const text = stripTags(html);
    for (const term of [
      'vectory',
      'eikogram-svg',
      '0.14.12',
      'claricle 0.3.15',
      'claricle 0.4.12',
      'eikogram 0.1.7',
      '0.1.1',
      '17-format wire table',
      '10 platform gems',
      'x86_64-linux-musl',
      'aarch64-linux-musl',
      'arm-linux-musl',
      'native hub',
      'Eikogram::Svg',
      'Claricle.convert',
      'Claricle::ImageResize',
      'Eikogram::Svg.image_resize',
      'Claricle::Publish',
      'Claricle::Asciidoctor',
      'claricle/asciidoctor',
      'claricle-conformance',
      'vectory-conformance',
      'claricle-receipt',
      'vectory-receipt',
      ':claricle',
      'Claricle::InvocationError',
      'Claricle::InvalidFormatError',
      'font_substitution',
      'claricle convert diagram.emf --to svg',
      'claricle convert diagram.emf -f svg -o out.svg',
      'claricle publish diagram.svg --targets html,print --out build/diagram',
      'vectory publish',
      'eikogram-svg publish',
      'eikogram-svg CLI',
      'png_options:',
      '--font-manifest',
      '--fallback-font',
      'Exit codes',
      'Behaviour differences and gaps',
      'Issue transfer and legacy repositories',
      'eikogram/vectory-rs-legacy',
      'eikogram/eikogram-emfsvg',
      'eikogram/eikogram-postsvg',
      'claricle/vectory',
      'eikogram/eikogram-svg-ruby',
      'archived',
      'closed with evidence',
      'no open issues',
      'not a separate repository',
      'redirect',
      '#228',
      '#229',
      '#230',
      '#231',
      '#232',
      '#233',
      'claricle/claricle#125',
      'eikogram/eikogram-svg-ruby#159',
      'docs/migration-from-vectory.adoc',
    ]) {
      expect(text, `vectory guide term ${term}`).toContain(term);
    }
    expect(html).toContain('href="/guide/document-pipeline/"');
    expect(html).toContain('href="/guide/metanorma-figure-pipeline/"');
    expect(html).toContain('claricle/&lt;basename&gt;/&lt;target&gt;');
    expect(html).toContain('https://github.com/claricle/claricle/blob/main/docs/migration-from-vectory.adoc');
    for (const href of [
      'https://github.com/eikogram/vectory-rs-legacy',
      'https://github.com/eikogram/eikogram-emfsvg',
      'https://github.com/eikogram/eikogram-postsvg',
      'https://github.com/eikogram/eikogram-svg-ruby',
      'https://github.com/claricle/claricle/issues/228',
      'https://github.com/claricle/claricle/issues/229',
      'https://github.com/claricle/claricle/issues/230',
      'https://github.com/claricle/claricle/issues/231',
      'https://github.com/claricle/claricle/issues/232',
      'https://github.com/claricle/claricle/issues/233',
    ]) {
      expect(html, `vectory guide link ${href}`).toContain(`href="${href}"`);
    }
  });

  it('renders the S1000D/ATA WebCGM guide with the shipped lens and roadmap boundary', () => {
    const html = readBuilt(outDir, '/guide/webcgm-s1000d-ata/');
    const text = stripTags(html);
    for (const term of [
      'S1000D',
      'ATA',
      'WebCGM 2.1',
      'eikogram-cgm 0.1.4',
      'Eikogram::Cgm.validate_file',
      'webcgm-2.1',
      'clear-text',
      'webcgm.non_binary_encoding',
      'S1000D/ATA-specific WebCGM profile refresh',
      'Roadmap',
      'claricle convert illustration.cgm --to svg',
      'claricle convert illustration.cgm --to pdf',
      'cgm-lower-draw-field',
    ]) {
      expect(text, `webcgm guide term ${term}`).toContain(term);
    }
  });

  it('renders the PDF archival and accessibility guide with the 0.8.19 evidence', () => {
    const html = readBuilt(outDir, '/guide/pdf-a4-ua2-wtpdf/');
    const text = stripTags(html);
    for (const term of [
      'eikogram-pdf 0.8.19',
      '11 flavours',
      'PDF/UA-1',
      'PDF/UA-2',
      'WTPDF',
      'wt1a',
      'wt1r',
      '180/180',
      'veraPDF 1.30.2',
      '12 flavours',
      '15 fixtures',
      'pull request',
      'Eikogram::Pdf.validate_file',
      'pdfa4',
      'pdfua2',
      'wtpdf',
      'tagged generation',
      'Roadmap',
    ]) {
      expect(text, `pdf guide term ${term}`).toContain(term);
    }
    expect(html).toContain('href="/measurements/"');
    expect(html).toContain('href="/compare/#conformance-evidence"');
  });

  it('renders the AI-agent guide with five MCP tools, wasm repair and receipts', () => {
    const html = readBuilt(outDir, '/guide/ai-agent-graphics-pipelines/');
    const text = stripTags(html);
    for (const term of [
      'claricle-mcp',
      'claricle_repair',
      'claricle_formats',
      'claricle_supports',
      'claricle_convert',
      'claricle_conform',
      'claricle-wasm',
      'repair',
      'verify-receipt',
      'Ed25519',
      'validate → repair → convert → receipt',
      'svg.illegal_character_removed',
      'viewbox_generation',
      '2FA',
      'not yet published on npm',
      'publish = false',
      'convertPage',
      'renamed',
      '4.5 MiB',
      'smoke test passes 335 checks',
    ]) {
      expect(text, `ai-agent guide term ${term}`).toContain(term);
    }
    expect(html).toContain('href="/developers/mcp/"');
    expect(html).toContain('href="/guide/conversion-receipts/"');
  });

  it('renders the clean-room guide with licences, codec dependencies and the jixel choice', () => {
    const html = readBuilt(outDir, '/guide/clean-room-no-gpl/');
    const text = stripTags(html);
    for (const term of [
      'Clean-room',
      'BSD-2-Clause',
      'BSD-3-Clause',
      'jxl-encoder',
      'AGPL-3.0-only',
      'jixel',
      'jxl-oxide',
      'heifer',
      'ravif',
      'image-webp',
      'libz-sys',
      'eikopixel-bmp',
      'no GPL',
      'Ghostscript',
      'ImageMagick',
    ]) {
      expect(text, `clean-room guide term ${term}`).toContain(term);
    }
    expect(html).toContain('href="/trust/#license"');
  });

  it('renders the Metanorma figure pipeline guide with the Asciidoctor extension and receipts', () => {
    const html = readBuilt(outDir, '/guide/metanorma-figure-pipeline/');
    const text = stripTags(html);
    for (const term of [
      'Asciidoctor',
      'Metanorma',
      'eikogram/svg/asciidoctor',
      'eikogram-svg-conformance=error',
      'eikogram-svg-receipt',
      'claricle convert',
      'claricle conform',
      'verify-receipt',
      'eikopixel validate',
      'receipt',
      'explicit fonts',
      'claricle/asciidoctor',
      'claricle-conformance=error',
      'Claricle::Publish',
      'claricle publish',
    ]) {
      expect(text, `metanorma guide term ${term}`).toContain(term);
    }
    expect(html).toContain('href="/guide/document-pipeline/"');
    expect(html).toContain('href="/guide/conversion-receipts/"');
  });

  it('renders the quickstarts and MCP clients page with registries, npm status and client configs', () => {
    const html = readBuilt(outDir, '/developers/quickstarts/');
    const text = stripTags(html);
    for (const term of [
      'Quickstarts and MCP clients',
      'RubyGems',
      'crates.io',
      'PyPI',
      'npm',
      'claricle',
      '0.3.15',
      '0.4.12',
      '0.14.12',
      '0.1.7',
      '0.1.1',
      '17-format wire table',
      'claricle-ffi',
      'claricle publish',
      'eikogram-svg',
      'claricle-wasm',
      'not yet published',
      '2FA',
      'eikogram-ps==0.1.2',
      'eikogram-svg==0.1.0',
      'eikogram-pdf==0.1.1',
      'eikogram-cgm==0.1.2',
      'eikogram-emf==0.1.0',
      'eikopixel-png==0.1.0',
      'eikomatrix-qr==0.1.0',
      'claude mcp add claricle',
      'mcpServers',
      'mcp_servers.claricle',
      '.cursor/mcp.json',
      'claude_desktop_config.json',
      'eikogram validate',
      'eikopixel validate',
      'eikomatrix validate',
      'claricle_repair',
      'pip install claricle',
      'pip install eikomatrix',
      'pip install eikogram',
      'pip install eikopixel',
      'npm install claricle',
      'npm install eikogram',
      'npm install eikopixel',
      'npm install eikomatrix',
      'renamed from claricle-wasm',
      'convert_page',
      'convertPage',
      'PEP 561',
      'mypy --strict',
      '152 tests',
      '104 tests',
      '23 tests',
      '77 tests',
      '103 tests',
      '35 tests',
      '41 model classes',
      '429',
      'rate limit',
    ]) {
      expect(text, `quickstarts term ${term}`).toContain(term);
    }
    expect(html).toContain('href="/developers/mcp/"');
    expect(html).toMatch(/<a[^>]*href="\/developers\/quickstarts\/"[^>]*aria-current="page"[^>]*>\s*Quickstarts\s*<\/a>/);
  });

  it('sets page metadata, structured data and guide sub-navigation on every new guide page', () => {
    const routes = [
      ...GUIDE_SECTIONS.filter((section) => section.key !== 'core').flatMap((section) =>
        section.pages.map((page) => page.path),
      ),
      '/developers/quickstarts/',
    ];
    for (const route of routes) {
      const html = readBuilt(outDir, route);
      expect(html, route).toContain('<main id="main"');
      expect((html.match(/<h1\b/g) ?? []).length, `${route} h1 count`).toBe(1);
      expect(html, `${route} canonical`).toContain(`<link rel="canonical" href="https://www.eikogram.org${route}"`);
      expect(html, `${route} description`).toMatch(/<meta name="description" content="[^"]{40,}"/);
      expect(html, `${route} JSON-LD`).toContain('application/ld+json');
      expect(html, `${route} TechArticle`).toContain('"TechArticle"');
      expect(html, `${route} breadcrumb`).toContain('"BreadcrumbList"');
      expect(html, `${route} skip link`).toContain('Skip to content');
      expect(html, `${route} nav toggle`).toContain('aria-controls="primary-nav"');
      expect(html, `${route} nav menu`).toContain('id="primary-nav"');
      expect(html, `${route} footer link`).toContain(`href="${route}"`);
    }
    for (const page of GUIDE_PAGES.filter((entry) => entry.group !== 'core')) {
      const html = readBuilt(outDir, page.path);
      expect(html, `${page.path} guide nav current`).toMatch(
        new RegExp(`<a[^>]*href="${page.path}"[^>]*aria-current="page"[^>]*>`),
      );
      expect(html, `${page.path} guide group`).toContain('Migration guides');
    }
    const quickstarts = readBuilt(outDir, '/developers/quickstarts/');
    expect(quickstarts).toMatch(/<a[^>]*href="\/developers\/quickstarts\/"[^>]*aria-current="page"[^>]*>\s*Quickstarts\s*<\/a>/);
  });

  it('resolves every internal link on the new guide and integration pages', () => {
    const routes = [
      ...GUIDE_SECTIONS.filter((section) => section.key !== 'core').flatMap((section) =>
        section.pages.map((page) => page.path),
      ),
      '/developers/quickstarts/',
    ];
    const broken: string[] = [];
    for (const route of routes) {
      const html = readBuilt(outDir, route);
      for (const href of internalHrefs(html)) {
        if (!builtFile(outDir, href)) broken.push(`${route} -> ${href}`);
      }
    }
    expect(broken).toEqual([]);
  });

  it('keeps the guide register and developer sub-navigation consistent', () => {
    const paths = GUIDE_PAGES.map((page) => page.path);
    expect(new Set(paths).size).toBe(paths.length);
    expect(GUIDE_SECTIONS.map((section) => section.key)).toEqual([
      'core',
      'migration',
      'whitepapers',
      'integration',
    ]);
    for (const section of GUIDE_SECTIONS.filter((entry) => entry.key !== 'core')) {
      for (const page of section.pages) {
        expect(page.title, page.path).toBeTruthy();
        expect((page.description ?? '').length, page.path).toBeGreaterThanOrEqual(40);
        expect(page.group, page.path).toBe(section.key);
      }
    }
    for (const link of GUIDE_FOOTER_LINKS) {
      expect(link.href.startsWith('/'), link.href).toBe(true);
      expect(link.label.length, link.href).toBeGreaterThan(0);
    }
    expect(DEVELOPER_SUBNAV.map((link) => link.href)).toEqual([
      '/developers/',
      '/developers/rust/',
      '/developers/ruby/',
      '/developers/cli/',
      '/developers/mcp/',
      '/developers/quickstarts/',
      '/developers/loss-report/',
    ]);
  });

  it('uses no retired package name in the new pages or their data', () => {
    const routes = [
      '/',
      '/formats/',
      ...ALL_FORMATS.map((slug) => formatHref(slug)),
      '/solutions/',
      ...SOLUTIONS.map((solution) => solutionHref(solution.slug)),
      '/developers/',
      '/developers/rust/',
      '/developers/ruby/',
      '/developers/cli/',
      '/developers/mcp/',
      '/developers/loss-report/',
      '/trust/',
      '/trust/security/',
      '/community/',
      '/compare/',
      '/benchmarks/',
      '/roadmap/',
    ];
    // The home page embeds the register-driven featured-project grid, whose
    // cards carry the register's previous-name notes by design; the IA
    // content itself is scanned apart from that grid.
    const withoutProjectGrid = (html: string): string => {
      const start = html.indexOf('id="projects"');
      if (start === -1) return html;
      const end = html.indexOf('cta-band', start);
      return end === -1 ? html.slice(0, start) : html.slice(0, start) + html.slice(end);
    };
    // The vectory migration guide is the one page that names the retired
    // package deliberately. It is linked from the footer of every page, so
    // that one footer anchor is removed before the scan; the guide itself is
    // checked separately for its migration content.
    const withoutVectoryMigrationLink = (html: string): string =>
      html.replace(/<a\b[^>]*href="\/guide\/migrating-from-vectory\/"[^>]*>[\s\S]*?<\/a>/gi, '');
    for (const route of routes) {
      const raw = readBuilt(outDir, route);
      const roadmapScanned =
        route === '/roadmap/'
          ? raw.replace(
              /<section\b[^>]*id="vectory-retirement"[^>]*>[\s\S]*?<\/section>/gi,
              ''
            )
          : raw;
      const html = withoutVectoryMigrationLink(route === '/' ? withoutProjectGrid(roadmapScanned) : roadmapScanned).toLowerCase();
      for (const retired of RETIRED_NAMES) {
        expect(html, `${route} mentions retired name ${retired}`).not.toContain(retired);
      }
    }
    const dataFiles = [
      'src/data/formats.ts',
      'src/data/solutions.ts',
      'src/data/developers.ts',
      'src/data/roadmap.ts',
      'src/data/ia.ts',
      'src/data/seo.ts',
      'src/data/adoption.ts',
      'src/data/adoption.json',
    ];
    for (const file of dataFiles) {
      if (file === 'src/data/roadmap.ts') {
        // The vectory-retirement workstream (and only it) names the retired
        // packages and repositories; the roadmap test pins that workstream
        // separately, and the rendered roadmap page strips that section above.
        const content = JSON.stringify(
          ROADMAP.filter((item) => item.id !== 'vectory-retirement')
        ).toLowerCase();
        for (const retired of RETIRED_NAMES) {
          expect(content, `${file} mentions retired name ${retired} outside vectory-retirement`).not.toContain(retired);
        }
        continue;
      }
      const content = readFileSync(file, 'utf8').toLowerCase();
      for (const retired of RETIRED_NAMES) {
        expect(content, `${file} mentions retired name ${retired}`).not.toContain(retired);
      }
    }
  });
});
