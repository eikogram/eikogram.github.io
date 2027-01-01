/**
 * The format register and conversion matrix of the eikogram hub.
 *
 * This module is the single source of truth for the `/formats/` section: the
 * conversion matrix, the capability badges, the conformance-profile
 * references and the published package versions all derive from here, so the
 * matrix table, the per-format pages and the tests cannot drift apart.
 *
 * The conversion matrix is the matrix of the Rust hub crate `claricle`
 * 0.4.12 (its 17-format, 289-pair ledger is unchanged from 0.4.7), exposed
 * to other runtimes through `claricle-ffi` 0.1.1 (published on crates.io and
 * shipped in the eikogram-svg 0.14.12 platform gems, rebuilt from claricle
 * 0.4.12 with the full 17-format wire table: WMF and the eight raster codec
 * formats included). Every
 * conversion composes through one of the three typed super-models:
 *
 *   - the Eikogram Drawing Model (`eikogram`) for the vector formats,
 *   - the Eikopixel Surface (`eikopixel`) for the raster formats,
 *   - the Eikomatrix Matrix (`eikomatrix`) for the QR lane.
 *
 * The matrix data in `conversion-matrix.json` is generated from the
 * deterministic conversion ledger of claricle-rs
 * (`tests/fixtures/conversion-matrix.tsv`) by
 * `scripts/generate-conversion-matrix.mjs`; every cell and every loss code
 * comes from that ledger, not from this file.
 *
 * WMF is a source-only vector format: the eikogram-emf 0.1.1 Rust model
 * plays standard and placeable WMF metafiles into the Eikogram Drawing
 * Model, and the hub has no WMF writer, so every pair targeting WMF is
 * unsupported.
 */

import matrixData from './conversion-matrix.json';
import {
  CONFORMANCE_SECTIONS,
  type ConformanceSectionKey,
} from './measurements';

export type FormatSlug =
  | 'svg'
  | 'emf'
  | 'cgm'
  | 'pdf'
  | 'ps'
  | 'wmf'
  | 'png'
  | 'dib'
  | 'jpeg'
  | 'webp'
  | 'tiff'
  | 'gif'
  | 'bmp'
  | 'avif'
  | 'jxl'
  | 'heic'
  | 'qr';

/** Every format the hub names; WMF is a hub format too, source-only. */
export type HubFormatSlug = FormatSlug;

export type ModelId = 'drawing' | 'surface' | 'matrix';

export interface ModelMeta {
  id: ModelId;
  name: string;
  short: string;
  crate: string;
  description: string;
}

export const MODELS: Record<ModelId, ModelMeta> = {
  drawing: {
    id: 'drawing',
    name: 'Eikogram Drawing Model',
    short: 'Drawing Model',
    crate: 'eikogram',
    description:
      'The format-free vector super-model: canvas, shapes, paths, paint, text and clip, with the ToDrawing and FromDrawing projection traits and the shared LossReport. WMF is a source-only projection: it plays into the model and has no writer.',
  },
  surface: {
    id: 'surface',
    name: 'Eikopixel Surface',
    short: 'Pixel Surface',
    crate: 'eikopixel',
    description:
      'The format-free raster super-model: pixel surfaces, palettes, colour spaces and alpha, with the ToSurface and FromSurface projection traits and the codec decode/encode contract over the 0.2 Surface.',
  },
  matrix: {
    id: 'matrix',
    name: 'Eikomatrix Matrix',
    short: 'Matrix Model',
    crate: 'eikomatrix',
    description:
      'The two-dimensional matrix-symbol super-model: a symbol as an explicit module matrix, with the ToMatrix and FromMatrix projection traits.',
  },
};

/** The seventeen hub formats in matrix order. */
export const HUB_FORMATS: FormatSlug[] = [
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
  'qr',
];

/** Every format the hub names (the seventeen hub formats). */
export const ALL_FORMATS: FormatSlug[] = [...HUB_FORMATS];

export const VECTOR_FORMATS: FormatSlug[] = ['svg', 'emf', 'cgm', 'pdf', 'ps', 'wmf'];
export const RASTER_FORMATS: FormatSlug[] = [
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
];
export const MATRIX_FORMATS: FormatSlug[] = ['qr'];

/** Formats the hub reads but cannot write (WMF: no writer). */
export const SOURCE_ONLY_FORMATS: FormatSlug[] = ['wmf'];

/** The five vector targets raster -> vector tracing can reach. */
export const TRACING_TARGETS: FormatSlug[] = ['svg', 'emf', 'cgm', 'pdf', 'ps'];

export type PairStatus = 'supported' | 'unsupported';
export type PairOutcome = 'faithful' | 'lossy' | 'refused';
export type PairLane = 'vector' | 'raster' | 'matrix';

export interface MatrixRow {
  from: FormatSlug;
  to: FormatSlug;
  status: PairStatus;
  lane: PairLane | null;
  projection: string | null;
  reason: 'same-format' | 'no-projection' | null;
  fixture: string | null;
  outcome: PairOutcome | null;
  loss_codes: string[];
}

export interface MatrixSource {
  source: string;
  commit: string | null;
  hubVersion: string;
}

export const MATRIX_SOURCE: MatrixSource = {
  source: matrixData.source,
  commit: matrixData.commit,
  hubVersion: matrixData.hub_version,
};

/** The 289 ordered pairs of the conversion ledger, as generated. */
export const MATRIX_ROWS: MatrixRow[] = matrixData.rows as MatrixRow[];

export interface MatrixStats {
  formats: number;
  orderedPairs: number;
  supported: number;
  faithful: number;
  lossy: number;
  refused: number;
  unsupported: number;
  sameFormat: number;
  targetWmf: number;
}

const countRows = (rows: MatrixRow[]) => {
  const supportedRows = rows.filter((row) => row.status === 'supported');
  const unsupportedRows = rows.filter((row) => row.status === 'unsupported');
  return {
    formats: HUB_FORMATS.length,
    orderedPairs: rows.length,
    supported: supportedRows.length,
    faithful: supportedRows.filter((row) => row.outcome === 'faithful').length,
    lossy: supportedRows.filter((row) => row.outcome === 'lossy').length,
    refused: supportedRows.filter((row) => row.outcome === 'refused').length,
    unsupported: unsupportedRows.length,
    sameFormat: unsupportedRows.filter((row) => row.reason === 'same-format').length,
    targetWmf: unsupportedRows.filter((row) => row.reason === 'no-projection').length,
  };
};

export const MATRIX_STATS: MatrixStats = countRows(MATRIX_ROWS);

/**
 * The hub's conversion matrix: for each source format, every target format
 * the hub wires, in matrix order. Derived from the conversion ledger; a
 * same-format pair and every pair targeting WMF are never wired.
 */
export const CONVERSION_MATRIX: Record<FormatSlug, FormatSlug[]> = Object.fromEntries(
  HUB_FORMATS.map((from) => [
    from,
    MATRIX_ROWS.filter((row) => row.from === from && row.status === 'supported').map(
      (row) => row.to,
    ),
  ]),
) as Record<FormatSlug, FormatSlug[]>;

export const isVector = (slug: FormatSlug): boolean =>
  (VECTOR_FORMATS as FormatSlug[]).includes(slug);
export const isRaster = (slug: FormatSlug): boolean =>
  (RASTER_FORMATS as FormatSlug[]).includes(slug);
export const isMatrix = (slug: FormatSlug): boolean =>
  (MATRIX_FORMATS as FormatSlug[]).includes(slug);

/** The number of directed conversions wired in the hub. */
export const conversionPairCount = (): number => MATRIX_STATS.supported;

/** The number of ordered format pairs in the matrix (17 × 17). */
export const matrixPairCount = (): number => MATRIX_STATS.orderedPairs;

/** The ledger row for one ordered pair, if the pair is in the matrix. */
export const matrixRow = (from: FormatSlug, to: FormatSlug): MatrixRow | undefined =>
  MATRIX_ROWS.find((row) => row.from === from && row.to === to);

/** The wired rows of one source format, in matrix order. */
export const matrixRowsFor = (from: FormatSlug): MatrixRow[] =>
  MATRIX_ROWS.filter((row) => row.from === from && row.status === 'supported');

/** The loss codes the ledger records for one wired pair. */
export const lossCodesFor = (from: FormatSlug, to: FormatSlug): string[] =>
  matrixRow(from, to)?.loss_codes ?? [];

export type CellStatus = 'supported' | 'self' | 'source-only-target' | 'unsupported';

export interface MatrixCell {
  status: CellStatus;
  /** The short visible mark printed in the cell. */
  mark: string;
  /** A sentence stating what the cell means. Also the cell's title. */
  note: string;
  /** For wired pairs: the measured outcome on the canonical fixture. */
  outcome?: PairOutcome;
  /** For wired pairs: the stable loss codes the fixture records. */
  lossCodes?: string[];
}

/** Classify one cell of the conversion matrix. */
export const matrixCell = (from: FormatSlug, to: FormatSlug): MatrixCell => {
  if (from === to) {
    return { status: 'self', mark: '\u00b7', note: 'Same format: not a conversion.' };
  }
  const row = matrixRow(from, to);
  if (row && row.status === 'supported') {
    const outcome = row.outcome as PairOutcome;
    const losses =
      row.loss_codes.length > 0 ? ` (${row.loss_codes.join(', ')})` : '';
    return {
      status: 'supported',
      mark: '\u2713',
      outcome,
      lossCodes: row.loss_codes,
      note: `${from.toUpperCase()} \u2192 ${to.toUpperCase()} is wired; on the canonical fixture it is ${outcome}${losses}.`,
    };
  }
  if (to === 'wmf') {
    return {
      status: 'source-only-target',
      mark: '\u2014',
      note: 'WMF is source-only: the hub has no WMF writer, so WMF is not a conversion target.',
    };
  }
  return {
    status: 'unsupported',
    mark: '\u2014',
    note: `${from.toUpperCase()} \u2192 ${to.toUpperCase()} is not wired in the hub.`,
  };
};

export interface PackageRef {
  id: string;
  name: string;
  version: string;
  ecosystem: 'RubyGems' | 'crates.io' | 'PyPI';
  url?: string;
  note?: string;
}

/**
 * The published package versions the site states. Only packages that are
 * actually published appear here; in-progress bindings live in
 * `IN_PROGRESS_RUNTIMES` in the developer data.
 */
export const PACKAGES: Record<string, PackageRef> = {
  'claricle-gem': {
    id: 'claricle-gem',
    name: 'claricle',
    version: '0.3.15',
    ecosystem: 'RubyGems',
    url: 'https://rubygems.org/gems/claricle',
    note: 'Ruby gem and CLI (0.3.15: eight raster codec hub-only handlers with magic detection and the 17-format wire table; 0.13.7 parity: Publish, publish CLI, PNG render options, Asciidoctor in 0.3.14)',
  },
  'claricle-crate': {
    id: 'claricle-crate',
    name: 'claricle',
    version: '0.4.12',
    ecosystem: 'crates.io',
    url: 'https://crates.io/crates/claricle',
    note: 'Rust hub crate (17 formats, 289 ordered pairs, 256 wired, ledger unchanged from 0.4.7; deterministic SVG repair since 0.4.8)',
  },
  'eikogram-crate': {
    id: 'eikogram-crate',
    name: 'eikogram',
    version: '0.1.7',
    ecosystem: 'crates.io',
    url: 'https://crates.io/crates/eikogram',
    note: 'Eikogram Drawing Model super-model (text-run rasterization with supplied fonts in 0.1.7)',
  },
  'eikogram-svg-gem': {
    id: 'eikogram-svg-gem',
    name: 'eikogram-svg',
    version: '0.14.12',
    ecosystem: 'RubyGems',
    url: 'https://rubygems.org/gems/eikogram-svg',
    note: 'SVG model, lens and native hub library rebuilt from claricle 0.4.12 through claricle-ffi 0.1.1 with the full 17-format wire table (10 platform gems + ruby, including both musl variants)',
  },
  'eikogram-ps-gem': {
    id: 'eikogram-ps-gem',
    name: 'eikogram-ps',
    version: '0.2.9',
    ecosystem: 'RubyGems',
    url: 'https://rubygems.org/gems/eikogram-ps',
  },
  'eikogram-ps-crate': {
    id: 'eikogram-ps-crate',
    name: 'eikogram-ps',
    version: '0.1.6',
    ecosystem: 'crates.io',
    url: 'https://crates.io/crates/eikogram-ps',
    note: 'Rust PostScript model and folded conform lens (levels 1–3)',
  },
  'eikogram-pdf-gem': {
    id: 'eikogram-pdf-gem',
    name: 'eikogram-pdf',
    version: '0.8.19',
    ecosystem: 'RubyGems',
    url: 'https://rubygems.org/gems/eikogram-pdf',
  },
  'eikogram-cgm-gem': {
    id: 'eikogram-cgm-gem',
    name: 'eikogram-cgm',
    version: '0.1.4',
    ecosystem: 'RubyGems',
    url: 'https://rubygems.org/gems/eikogram-cgm',
  },
  'eikogram-emf-gem': {
    id: 'eikogram-emf-gem',
    name: 'eikogram-emf',
    version: '0.2.7',
    ecosystem: 'RubyGems',
    url: 'https://rubygems.org/gems/eikogram-emf',
    note: 'WMF, EMF and EMF+ model and folded conform lens',
  },
  'eikogram-emf-crate': {
    id: 'eikogram-emf-crate',
    name: 'eikogram-emf',
    version: '0.1.1',
    ecosystem: 'crates.io',
    url: 'https://crates.io/crates/eikogram-emf',
    note: 'Rust metafile model with WMF playback into the Drawing Model',
  },
  'eikogram-ps-py': {
    id: 'eikogram-ps-py',
    name: 'eikogram-ps-py',
    version: '0.1.2',
    ecosystem: 'PyPI',
    note: 'Python binding for the PostScript model',
  },
  'claricle-py': {
    id: 'claricle-py',
    name: 'claricle',
    version: '0.1.0',
    ecosystem: 'PyPI',
    url: 'https://pypi.org/project/claricle/',
    note: 'Python hub binding: formats, supports, matrix over 17 formats, convert, convert_page, conform, repair, loss reports and exceptions (152 tests; PyO3 abi3-py310, PEP 561 stubs)',
  },
  'eikomatrix-py': {
    id: 'eikomatrix-py',
    name: 'eikomatrix',
    version: '0.1.0',
    ecosystem: 'PyPI',
    url: 'https://pypi.org/project/eikomatrix/',
    note: 'Python Matrix and LossReport binding (23 tests; PyO3 abi3-py310, PEP 561 stubs)',
  },
  eikopixel: {
    id: 'eikopixel',
    name: 'eikopixel',
    version: '0.2.0',
    ecosystem: 'crates.io',
    url: 'https://crates.io/crates/eikopixel',
    note: 'Eikopixel Surface super-model (0.2 Surface and codec contract)',
  },
  'eikopixel-png': {
    id: 'eikopixel-png',
    name: 'eikopixel-png',
    version: '0.2.2',
    ecosystem: 'crates.io',
    url: 'https://crates.io/crates/eikopixel-png',
    note: 'PNG/APNG/MNG/JNG model and chunk lens (wasm allocator fix in 0.2.2)',
  },
};

export const packageRef = (id: string): PackageRef => {
  const ref = PACKAGES[id];
  if (!ref) throw new Error(`Unknown package ${id}`);
  return ref;
};

export type CapabilityKey = 'detect' | 'inspect' | 'conform' | 'convert';

export const CAPABILITY_ORDER: CapabilityKey[] = ['detect', 'inspect', 'conform', 'convert'];

export const CAPABILITY_LABELS: Record<CapabilityKey, string> = {
  detect: 'Detect',
  inspect: 'Inspect',
  conform: 'Conform',
  convert: 'Convert',
};

export type FormatCapabilities = Record<CapabilityKey, boolean>;

export interface FormatEntry {
  slug: FormatSlug;
  name: string;
  longName: string;
  family: string;
  /** The super-model the format projects through. */
  model: ModelId | null;
  summary: string;
  capabilities: FormatCapabilities;
  capabilityNotes?: Partial<Record<CapabilityKey, string>>;
  /** The conformance section of `measurements.json` whose profiles apply. */
  profileSection?: ConformanceSectionKey;
  profileSummary: string;
  /** Targets reachable without the native hub library (Ruby handlers). */
  withoutNativeHub: HubFormatSlug[];
  withoutNativeNote?: string;
  packages: string[];
  statusNote: string;
  boundaries: string[];
}

const NO_LENS = 'No conformance lens; conform answers unsupported rather than a fake pass.';
const NO_INSPECT = 'No inspect implementation.';
const HUB_ONLY = 'Requires the native hub library (claricle-ffi 0.1.1 built from claricle 0.4.12, shipped in the eikogram-svg 0.14.12 platform gems with the full 17-format wire table).';

export const FORMATS: Record<FormatSlug, FormatEntry> = {
  svg: {
    slug: 'svg',
    name: 'SVG',
    longName: 'Scalable Vector Graphics',
    family: 'Vector drawing',
    model: 'drawing',
    summary:
      'Scalable Vector Graphics (SVG) is a first-class vector format: the eikogram-svg model parses, walks and serialises it, projects it to the Eikogram Drawing Model, and embeds the SVG conformance lens.',
    capabilities: { detect: true, inspect: true, conform: true, convert: true },
    capabilityNotes: {
      conform: 'Embedded in eikogram-svg as Eikogram::Svg::Conform; diagnostics are SVGCheck-compatible.',
      convert: 'The claricle Ruby handler converts svg → emf, eps and ps; the native hub (claricle 0.4.12) adds the remaining targets.',
    },
    profileSection: 'conformance',
    profileSummary:
      'Eight profiles, from the base requirement set and the Metanorma sample profile to SVG 1.1 Full static, SVG 1.2 RFC and the opt-in SVG 2 secure-static profile.',
    withoutNativeHub: ['emf', 'ps'],
    withoutNativeNote: 'PS and EPS are the same lane in the hub; the Ruby handler writes both.',
    packages: ['eikogram-svg-gem', 'claricle-gem', 'claricle-crate', 'eikogram-crate'],
    statusNote:
      'eikogram-svg 0.14.12 carries the SVG model, the lens and the native hub library rebuilt from claricle 0.4.12 through claricle-ffi 0.1.1 with the full 17-format wire table (eikogram-emf 0.1.1, eikogram-ps 0.1.6); the claricle 0.3.15 Ruby handler converts svg → emf, eps and ps; the full SVG row runs through the Rust hub claricle 0.4.12 via claricle-ffi 0.1.1.',
    boundaries: [
      'A bare <svg> root without the SVG namespace is not detected by the base detector; claricle repair adds a missing root namespace as a safe pre-pass remediation.',
      'SVG → raster renders clip-from-path, pattern and hatch fills and embedded PNG/JPEG images through the eikogram 0.1.5 raster feature and gradient fills through eikogram 0.1.6; eikogram 0.1.7 rasterizes text runs when fonts are supplied, and without fonts text runs remain recorded in the LossReport.',
      'On the canonical fixtures SVG → CGM (cgm-lower-draw-field), SVG → PS (empty-paint, run-device-paint, shape-approximated) and SVG → QR (quiet-zone) are refused; SVG → PDF records run-device-paint, and the JPEG, AVIF and HEIC targets record their codec losses.',
      'The SVG 2 secure-static profile is opt-in; base remains the default profile.',
    ],
  },
  emf: {
    slug: 'emf',
    name: 'EMF',
    longName: 'Enhanced Metafile (WMF, EMF, EMF+)',
    family: 'Metafile',
    model: 'drawing',
    summary:
      'The Windows Metafile family — WMF, EMF and EMF+ — is parsed into typed records by eikogram-emf, checked against the Microsoft specifications, and converted through the Eikogram Drawing Model.',
    capabilities: { detect: true, inspect: true, conform: true, convert: true },
    capabilityNotes: {
      conform: 'Embedded in eikogram-emf as Eikogram::Emf::Conform over the MS-WMF, MS-EMF and MS-EMFPLUS rules.',
      convert: 'The claricle Ruby handler converts emf → svg, eps and ps; the native hub (claricle 0.4.12) adds the remaining targets.',
    },
    profileSection: 'conformance_emf',
    profileSummary:
      'Two profiles over the WMF, EMF and EMF+ rules: strict, which runs every registered rule at its declared severity, and tolerant, which downgrades rules carrying a tolerant reason to warnings.',
    withoutNativeHub: ['svg', 'ps'],
    withoutNativeNote: 'PS and EPS are the same lane in the hub; the Ruby handler writes both.',
    packages: ['eikogram-emf-gem', 'eikogram-emf-crate', 'claricle-gem', 'claricle-crate', 'eikogram-crate'],
    statusNote:
      'eikogram-emf 0.2.7 carries the Ruby metafile model, the lens and the emf → svg/eps/ps handlers; the Rust crate eikogram-emf 0.1.1 is published on crates.io and implements the record model and WMF playback into the Eikogram Drawing Model.',
    boundaries: [
      'WMF is a source-only format with its own page; EMF has a writer and is a target of every other hub format.',
      'On the canonical fixtures EMF → CGM (cgm-lower-line-style), EMF → PS (paint-split) and EMF → QR (empty-matrix) are refused, and EMF → GIF records alpha_binarized.',
      'The Rust crate eikogram-emf 0.1.1 is published; the emf-rs engine entry in the project register remains in build.',
      'Stroke line style lowers into CGM with a cgm-lower-line-style loss entry.',
    ],
  },
  cgm: {
    slug: 'cgm',
    name: 'CGM',
    longName: 'Computer Graphics Metafile (ISO/IEC 8632) / WebCGM 2.1',
    family: 'Vector metafile',
    model: 'drawing',
    summary:
      'The binary Computer Graphics Metafile (ISO/IEC 8632-3) is decoded through a 116-element catalogue and checked against the WebCGM 2.1 profile used by S1000D and ATA illustrations.',
    capabilities: { detect: true, inspect: true, conform: true, convert: true },
    capabilityNotes: {
      conform: 'Embedded in eikogram-cgm as Eikogram::Cgm::Conform; the Rust hub composes the folded CGM lens under the webcgm21 profile.',
      convert: 'cgm → pdf runs in pure Ruby; the native hub (claricle 0.4.12) adds the other targets.',
    },
    profileSection: 'conformance_cgm',
    profileSummary: 'One profile: WebCGM 2.1 (W3C Recommendation) over the typed CGM model.',
    withoutNativeHub: ['pdf'],
    packages: ['eikogram-cgm-gem', 'claricle-gem', 'claricle-crate', 'eikogram-crate'],
    statusNote:
      'eikogram-cgm 0.1.4 carries the CGM model and the WebCGM 2.1 lens; cgm → pdf runs in pure Ruby, and the full CGM row runs through claricle 0.4.12.',
    boundaries: [
      'Binary CGM is detected from its headers; ISO/IEC 8632-4 clear-text CGM is detected and decoded by the claricle 0.3.9+ handler.',
      'The claricle Ruby CLI registers CGM for inspect and conform (webcgm-2.1) since 0.3.9; the Rust hub conform composes the folded CGM lens.',
      'On the canonical fixtures CGM → QR is refused (empty-matrix); the JPEG, AVIF and HEIC targets record their codec losses.',
      'The Rust core cgm-rs carries the framing and the 116-element catalogue behind the gem.',
    ],
  },
  pdf: {
    slug: 'pdf',
    name: 'PDF',
    longName: 'Portable Document Format (ISO 32000-2)',
    family: 'Vector document',
    model: 'drawing',
    summary:
      'PDF (ISO 32000-2) is modelled from the Arlington PDF Model tables and checked by a lens that spans archival, print, accessibility and signature profiles.',
    capabilities: { detect: true, inspect: true, conform: true, convert: true },
    capabilityNotes: {
      conform: 'Embedded in eikogram-pdf as Eikogram::Pdf::Conform; the Rust hub composes the folded PDF lens under the pdfa4, pdfua2 and wtpdf profiles.',
      convert: 'Requires the native hub library (claricle-ffi, shipped in the eikogram-svg platform gems).',
    },
    profileSection: 'conformance_pdf',
    profileSummary:
      '32 measured profile entries. eikogram-pdf 0.8.19 covers PDF/A in all 11 flavours (a1a, a1b, a2a, a2b, a2u, a3a, a3b, a3u, a4, a4e, a4f), PDF/UA-1 and PDF/UA-2, WTPDF 1.0 (wt1a Accessibility, wt1r Reuse), PDF/X-1a, X-3, X-4 and X-6, PDF/VT-1 and VT-2, PAdES B-B, B-T, B-LT and B-LTA, LTV, PDF 2.0 AF, tagged PDF and structure elements, with the deep checks.',
    withoutNativeHub: [],
    packages: ['eikogram-pdf-gem', 'claricle-gem', 'claricle-crate', 'eikogram-crate'],
    statusNote:
      'eikogram-pdf 0.8.19 carries the Arlington-driven model and the in-repo conformance lens; its veraPDF 1.30.2 parity harness records 180/180 agreeing verdicts across 12 flavours. The Rust port is published on crates.io as eikogram-pdf and the Rust hub composes the PDF lens.',
    boundaries: [
      'PDF conversion requires the native hub library.',
      'On the canonical fixtures PDF → QR is refused (empty-matrix); the JPEG, AVIF and HEIC targets record their codec losses.',
      'Inspect is bounded in time, not yet in memory; run it on trusted input or in a process you can cap and kill.',
      'The lens covers the structural requirements decidable over the typed model; table-regularity geometry, glyph-level font checks, marked-content/StructParent mapping and PDF/UA-2 FENote/TOCI details remain outside it.',
      'The lens checks PAdES and LTV signature profiles but the library does not generate, edit or sign PDFs.',
    ],
  },
  ps: {
    slug: 'ps',
    name: 'PS',
    longName: 'PostScript and EPS',
    family: 'Page description language',
    model: 'drawing',
    summary:
      'PostScript and Encapsulated PostScript (EPS) are parsed into a typed program model by eikogram-ps, validated against language levels 1–3, and converted without Ghostscript or any external interpreter.',
    capabilities: { detect: true, inspect: true, conform: true, convert: true },
    capabilityNotes: {
      conform: 'Embedded in eikogram-ps as Eikogram::Ps::Conform; the claricle 0.3.15 Ruby CLI runs it for EPS and PS since 0.3.9; the Rust hub conform composes the folded PostScript lens under the postscript-level-1, postscript-level-2 and postscript-level-3 profiles.',
      convert: 'The claricle Ruby handler converts ps and eps to svg, emf and the other PostScript spelling; the native hub (claricle 0.4.12) adds the remaining targets.',
    },
    profileSection: 'conformance_postscript',
    profileSummary:
      'Three profiles, one per target language level: postscript-level-1, postscript-level-2 and postscript-level-3.',
    withoutNativeHub: ['svg', 'emf'],
    withoutNativeNote: 'EPS and PS share one lane in the hub.',
    packages: ['eikogram-ps-gem', 'eikogram-ps-crate', 'eikogram-ps-py', 'claricle-gem', 'claricle-crate', 'eikogram-crate'],
    statusNote:
      'eikogram-ps 0.2.9 (Ruby) and eikogram-ps 0.1.6 (Rust) carry the PostScript/EPS model and the level 1–3 lens; the Python binding eikogram-ps-py 0.1.2 is published; conversions run without Ghostscript.',
    boundaries: [
      'The Rust hub conform composes the SVG, PDF, CGM and PostScript lenses plus the hub’s PNG and EMF lenses; the PostScript lens takes postscript-level-1, postscript-level-2 and postscript-level-3, using the source’s %%LanguageLevel when no profile is named.',
      'PostScript content the drawing model does not carry — CMYK colour, fill rule, multiple pages and unsupported operators — is recorded in the LossReport.',
      'On the canonical fixtures PS → QR is refused (empty-matrix); the JPEG, AVIF and HEIC targets record their codec losses.',
      'The Rust core postscript-rs gates on token-stream parity with the Ruby lexer.',
    ],
  },
  wmf: {
    slug: 'wmf',
    name: 'WMF',
    longName: 'Windows Metafile',
    family: 'Metafile',
    model: 'drawing',
    summary:
      'Windows Metafile (WMF) is a source-only vector format: eikogram-emf 0.1.1 plays standard and placeable WMF metafiles into the Eikogram Drawing Model, and the hub converts WMF to the sixteen targetable formats. The hub has no WMF writer, so no conversion targets WMF.',
    capabilities: { detect: true, inspect: true, conform: false, convert: true },
    capabilityNotes: {
      detect: 'Detected from the WMF record header (Eikogram::Emf.detect_format); standard and placeable metafiles.',
      inspect: 'The claricle 0.3.15 Ruby WMF handler inspects placeable bounds, header metadata, record-type inventory and parse status through the eikogram-emf WMF parser.',
      conform: 'No WMF conform lens at the hub: the hub answers Error::NoConformLens. The eikogram-emf lens covers the WMF rules under its strict and tolerant profiles alongside EMF and EMF+.',
      convert: 'Source-only: WMF → SVG, EMF, CGM, PDF, PS, PNG, DIB, JPEG, WebP, TIFF, GIF, BMP, AVIF, JPEG XL, HEIC and QR through WMF playback into the Eikogram Drawing Model. Requires the native hub library built from claricle 0.4.5 or later (eikogram-svg 0.14.12 ships claricle-ffi 0.1.1 rebuilt from claricle 0.4.12, carrying the full 17-format wire table).',
    },
    profileSummary:
      'No hub conformance profile: the hub answers Error::NoConformLens for WMF. The eikogram-emf lens covers the WMF, EMF and EMF+ rules under the strict and tolerant profiles.',
    withoutNativeHub: [],
    packages: ['eikogram-emf-gem', 'eikogram-emf-crate', 'claricle-gem', 'claricle-crate', 'eikogram-crate'],
    statusNote:
      'WMF is a source-only hub format (introduced in the claricle 0.4.7 ledger, current hub 0.4.12): eikogram-emf 0.1.1 plays standard and placeable WMF into the Eikogram Drawing Model, and the claricle 0.3.15 Ruby handler inspects WMF and converts it through the native hub lane (claricle-ffi 0.1.1 built from claricle 0.4.12, shipped in eikogram-svg 0.14.12). No WMF writer exists, so every pair targeting WMF is unsupported; the eikogram-emf 0.2.7 gem and its lens cover WMF records and rules.',
    boundaries: [
      'Source-only: WMF converts to sixteen targets, and no format converts to WMF because the hub has no WMF writer.',
      'WMF playback records its stable wmf-* loss codes in the LossReport (unsupported records, escapes, versions, mapping modes, text options, pen styles), and a whole-projection playback failure answers Error::Projection with wmf-playback; on the canonical fixture WMF → PS refuses with shape-approximated and WMF → QR with empty-matrix, while the JPEG, AVIF and HEIC targets record their codec losses.',
      'No WMF conform lens in the hub; the eikogram-emf lens validates WMF rules under the strict and tolerant profiles in Ruby.',
      'WMF conversion requires the native hub library built from claricle 0.4.5 or later (eikogram-svg 0.14.12 ships claricle-ffi 0.1.1 rebuilt from claricle 0.4.12, carrying the full 17-format wire table); the claricle 0.3.15 Ruby handler adds WMF inspect and the hub conversion lane.',
    ],
  },
  png: {
    slug: 'png',
    name: 'PNG',
    longName: 'Portable Network Graphics (PNG, APNG, MNG, JNG)',
    family: 'Raster',
    model: 'surface',
    summary:
      'PNG is the raster projection of every vector format and one of the ten raster formats of the hub: PNG, APNG, MNG and JNG are checked down to the chunk by eikopixel-png under six profiles.',
    capabilities: { detect: true, inspect: true, conform: true, convert: true },
    capabilityNotes: {
      conform: 'eikopixel-png carries 47 chunk validators and checks CRCs and ordering across PNG, APNG, MNG and JNG with pngcheck-compatible output.',
      convert: 'Requires the native hub library; PNG ↔ DIB, PNG ↔ every raster codec format and every vector/raster pair compose through the Eikopixel Surface.',
    },
    profileSection: 'conformance_png',
    profileSummary:
      'Six profiles: archive, default, minimal, print, strict and web, with 47 chunk validators across the PNG, APNG, MNG and JNG subformats.',
    withoutNativeHub: [],
    packages: ['eikopixel-png', 'eikopixel', 'claricle-gem', 'claricle-crate'],
    statusNote:
      'eikopixel-png 0.2.2 carries the PNG/APNG/MNG/JNG lens and its Rust chunk core is published on crates.io; the eikopixel 0.2.0 Surface is the hub raster super-model; PNG conversion runs through claricle 0.4.12 via claricle-ffi 0.1.1 (shipped in the eikogram-svg 0.14.12 platform gems), and PNG traces to the five vector formats through the eikogram tracing lane.',
    boundaries: [
      'PNG conversion requires the native hub library.',
      'Raster → vector tracing is polygonal and lossy: partial-alpha pixels, colour bands, dropped small regions, exhausted contour or vertex budgets and non-sRGB colour spaces are recorded in the LossReport.',
      'On the canonical fixtures PNG → QR is refused (module-size); the JPEG, AVIF and HEIC targets record their codec losses.',
      'Rasterization renders clip-from-path, pattern and hatch fills and embedded PNG/JPEG images through eikogram 0.1.5 and gradient fills through eikogram 0.1.6; eikogram 0.1.7 rasterizes text runs when fonts are supplied, and without fonts text runs remain lossy and are recorded in the LossReport.',
    ],
  },
  dib: {
    slug: 'dib',
    name: 'DIB',
    longName: 'Device-Independent Bitmap (BMP/DIB)',
    family: 'Raster',
    model: 'surface',
    summary:
      'The Device-Independent Bitmap (DIB) is the Windows bitmap format of the raster lane: detected from its header, converted to and from PNG, the other raster codecs and every other targetable hub format, and projected through the Eikopixel Surface by the Rust hub.',
    capabilities: { detect: true, inspect: false, conform: false, convert: true },
    capabilityNotes: {
      detect: 'Recognised from the leading BITMAPCOREHEADER or BITMAPINFOHEADER after the built-in probes decline.',
      inspect: NO_INSPECT,
      conform: NO_LENS,
      convert: HUB_ONLY,
    },
    profileSummary: 'No conformance lens: conform answers unsupported rather than a fake pass.',
    withoutNativeHub: [],
    packages: ['eikopixel', 'claricle-gem', 'claricle-crate'],
    statusNote:
      'DIB is a hub format of claricle 0.4.12 (the unchanged 0.4.7 ledger): it converts to fifteen targets — every other hub format except WMF — including PNG and the eight raster codec formats, every vector format rasterises to it, and DIB traces to the five vector formats through the eikogram tracing lane.',
    boundaries: [
      'No inspect or conformance lens.',
      'Conversions require the native hub library.',
      'On the canonical fixtures DIB → QR is refused (module-size); the JPEG, AVIF and HEIC targets record their codec losses.',
      'Raster → vector tracing is polygonal and lossy, with the tracer loss codes recorded in the LossReport.',
    ],
  },
  jpeg: {
    slug: 'jpeg',
    name: 'JPEG',
    longName: 'JPEG image (ISO/IEC 10918)',
    family: 'Raster',
    model: 'surface',
    summary:
      'JPEG is a lossy raster codec of the Eikopixel Surface lane: eikopixel-jpeg 0.1.0 decodes and encodes JPEG over the eikopixel 0.2 Surface, and the hub converts JPEG to and from the other sixteen formats (WMF as source only).',
    capabilities: { detect: true, inspect: false, conform: false, convert: true },
    capabilityNotes: {
      detect: 'Detected in Ruby by the claricle 0.3.15 handler from the JPEG SOI marker followed by the first byte of the next marker (FF D8 FF); the hub addresses the format as Format::Jpeg.',
      inspect: NO_INSPECT,
      conform: NO_LENS,
      convert: 'Requires the native hub library (claricle-ffi 0.1.1 built from claricle 0.4.12, shipped in the eikogram-svg 0.14.12 platform gems); decode and encode compose through the Eikopixel Surface and eikopixel-jpeg 0.1.0.',
    },
    profileSummary: 'No conformance lens: conform answers unsupported rather than a fake pass.',
    withoutNativeHub: [],
    packages: ['eikopixel', 'claricle-gem', 'claricle-crate'],
    statusNote:
      'eikopixel-jpeg 0.1.0 is published on crates.io as one of the eight raster codec crates of the eikopixel workspace; the hub claricle 0.4.12 wires JPEG into the matrix through eikopixel 0.2.0, and the claricle 0.3.15 Ruby handler detects JPEG by its signature and converts it through the native hub lane (claricle-ffi 0.1.1, shipped in eikogram-svg 0.14.12).',
    boundaries: [
      'Lossy codec: the default encode is JPEG quality 85 with 4:2:0 chroma subsampling, and every JPEG decode or encode records its losses (alpha_dropped, chroma_subsampling, lossy_compression).',
      'Every supported JPEG source pair is lossy on the canonical fixture (decode losses composed into each target), and every target JPEG pair records alpha_dropped, chroma_subsampling and lossy_compression; JPEG → QR refuses with module-size.',
      'Detected in Ruby by its signature; there is no inspect or conformance lens, and conversion requires the native hub library (claricle-ffi 0.1.1, shipped in eikogram-svg 0.14.12).',
    ],
  },
  webp: {
    slug: 'webp',
    name: 'WebP',
    longName: 'WebP image',
    family: 'Raster',
    model: 'surface',
    summary:
      'WebP is a raster codec of the Eikopixel Surface lane: eikopixel-webp 0.1.0 decodes and encodes WebP over the eikopixel 0.2 Surface, and the hub converts WebP to and from the other sixteen formats (WMF as source only).',
    capabilities: { detect: true, inspect: false, conform: false, convert: true },
    capabilityNotes: {
      detect: 'Detected in Ruby by the claricle 0.3.15 handler from the RIFF container with form type WEBP; the hub addresses the format as Format::Webp.',
      inspect: NO_INSPECT,
      conform: NO_LENS,
      convert: 'Requires the native hub library (claricle-ffi 0.1.1 built from claricle 0.4.12, shipped in the eikogram-svg 0.14.12 platform gems); decode and encode compose through the Eikopixel Surface and eikopixel-webp 0.1.0.',
    },
    profileSummary: 'No conformance lens: conform answers unsupported rather than a fake pass.',
    withoutNativeHub: [],
    packages: ['eikopixel', 'claricle-gem', 'claricle-crate'],
    statusNote:
      'eikopixel-webp 0.1.0 is published on crates.io as one of the eight raster codec crates of the eikopixel workspace; the hub claricle 0.4.12 wires WebP into the matrix through eikopixel 0.2.0, and the claricle 0.3.15 Ruby handler detects WebP by its signature and converts it through the native hub lane (claricle-ffi 0.1.1, shipped in eikogram-svg 0.14.12).',
    boundaries: [
      'The default WebP encode is lossless, so on the canonical fixture WebP → SVG/EMF/CGM/PDF/PS/PNG/DIB/TIFF/GIF/BMP/JPEG XL are faithful.',
      'WebP → JPEG, AVIF and HEIC are lossy on the canonical fixture, and WebP → QR refuses with module-size.',
      'Detected in Ruby by its signature; there is no inspect or conformance lens, and conversion requires the native hub library (claricle-ffi 0.1.1, shipped in eikogram-svg 0.14.12).',
    ],
  },
  tiff: {
    slug: 'tiff',
    name: 'TIFF',
    longName: 'Tagged Image File Format (TIFF)',
    family: 'Raster',
    model: 'surface',
    summary:
      'TIFF is a raster codec of the Eikopixel Surface lane: eikopixel-tiff 0.1.0 decodes and encodes TIFF over the eikopixel 0.2 Surface, and the hub converts TIFF to and from the other sixteen formats (WMF as source only).',
    capabilities: { detect: true, inspect: false, conform: false, convert: true },
    capabilityNotes: {
      detect: 'Detected in Ruby by the claricle 0.3.15 handler from the II*\\0 or MM\\0* TIFF signature; the hub addresses the format as Format::Tiff.',
      inspect: NO_INSPECT,
      conform: NO_LENS,
      convert: 'Requires the native hub library (claricle-ffi 0.1.1 built from claricle 0.4.12, shipped in the eikogram-svg 0.14.12 platform gems); decode and encode compose through the Eikopixel Surface and eikopixel-tiff 0.1.0.',
    },
    profileSummary: 'No conformance lens: conform answers unsupported rather than a fake pass.',
    withoutNativeHub: [],
    packages: ['eikopixel', 'claricle-gem', 'claricle-crate'],
    statusNote:
      'eikopixel-tiff 0.1.0 is published on crates.io as one of the eight raster codec crates of the eikopixel workspace; the hub claricle 0.4.12 wires TIFF into the matrix through eikopixel 0.2.0, and the claricle 0.3.15 Ruby handler detects TIFF by its signature and converts it through the native hub lane (claricle-ffi 0.1.1, shipped in eikogram-svg 0.14.12).',
    boundaries: [
      'The default TIFF encode is uncompressed, so on the canonical fixture TIFF → SVG/EMF/CGM/PDF/PS/PNG/DIB/WebP/GIF/BMP/JPEG XL are faithful.',
      'TIFF → JPEG, AVIF and HEIC are lossy on the canonical fixture, and TIFF → QR refuses with module-size.',
      'Multi-page TIFF decodes its first page only (multi_page_first_page_only), and the 0.2-to-0.1 surface bridge records bit_depth_reduced for 16-bit channels and colorspace_converted for CMYK.',
      'Detected in Ruby by its signature; there is no inspect or conformance lens, and conversion requires the native hub library (claricle-ffi 0.1.1, shipped in eikogram-svg 0.14.12).',
    ],
  },
  gif: {
    slug: 'gif',
    name: 'GIF',
    longName: 'Graphics Interchange Format (GIF)',
    family: 'Raster',
    model: 'surface',
    summary:
      'GIF is a raster codec of the Eikopixel Surface lane: eikopixel-gif 0.1.0 decodes and encodes GIF over the eikopixel 0.2 Surface, and the hub converts GIF to and from the other sixteen formats (WMF as source only).',
    capabilities: { detect: true, inspect: false, conform: false, convert: true },
    capabilityNotes: {
      detect: 'Detected in Ruby by the claricle 0.3.15 handler from the GIF87a or GIF89a version tag; the hub addresses the format as Format::Gif.',
      inspect: NO_INSPECT,
      conform: NO_LENS,
      convert: 'Requires the native hub library (claricle-ffi 0.1.1 built from claricle 0.4.12, shipped in the eikogram-svg 0.14.12 platform gems); decode and encode compose through the Eikopixel Surface and eikopixel-gif 0.1.0.',
    },
    profileSummary: 'No conformance lens: conform answers unsupported rather than a fake pass.',
    withoutNativeHub: [],
    packages: ['eikopixel', 'claricle-gem', 'claricle-crate'],
    statusNote:
      'eikopixel-gif 0.1.0 is published on crates.io as one of the eight raster codec crates of the eikopixel workspace; the hub claricle 0.4.12 wires GIF into the matrix through eikopixel 0.2.0, and the claricle 0.3.15 Ruby handler detects GIF by its signature and converts it through the native hub lane (claricle-ffi 0.1.1, shipped in eikogram-svg 0.14.12).',
    boundaries: [
      'GIF records palette quantisation and alpha binarization; on the canonical fixture GIF → SVG/EMF/CGM/PDF/PS/PNG/DIB/WebP/TIFF/BMP/JPEG XL are faithful, while EMF → GIF records alpha_binarized.',
      'GIF → JPEG, AVIF and HEIC are lossy on the canonical fixture, and GIF → QR refuses with module-size.',
      'Animated GIF decodes its first frame only (animation_first_frame_only), and the default encode applies GIF’s palette and depth choices.',
      'Detected in Ruby by its signature; there is no inspect or conformance lens, and conversion requires the native hub library (claricle-ffi 0.1.1, shipped in eikogram-svg 0.14.12).',
    ],
  },
  bmp: {
    slug: 'bmp',
    name: 'BMP',
    longName: 'Bitmap image (BMP)',
    family: 'Raster',
    model: 'surface',
    summary:
      'BMP is a raster codec of the Eikopixel Surface lane: eikopixel-bmp 0.1.0 decodes and encodes BMP over the eikopixel 0.2 Surface, and the hub converts BMP to and from the other sixteen formats (WMF as source only).',
    capabilities: { detect: true, inspect: false, conform: false, convert: true },
    capabilityNotes: {
      detect: 'Detected in Ruby by the claricle 0.3.15 handler from the BM signature with a known DIB header size; the hub addresses the format as Format::Bmp.',
      inspect: NO_INSPECT,
      conform: NO_LENS,
      convert: 'Requires the native hub library (claricle-ffi 0.1.1 built from claricle 0.4.12, shipped in the eikogram-svg 0.14.12 platform gems); decode and encode compose through the Eikopixel Surface and eikopixel-bmp 0.1.0.',
    },
    profileSummary: 'No conformance lens: conform answers unsupported rather than a fake pass.',
    withoutNativeHub: [],
    packages: ['eikopixel', 'claricle-gem', 'claricle-crate'],
    statusNote:
      'eikopixel-bmp 0.1.0 is published on crates.io as one of the eight raster codec crates of the eikopixel workspace; the hub claricle 0.4.12 wires BMP into the matrix through eikopixel 0.2.0, and the claricle 0.3.15 Ruby handler detects BMP by its signature and converts it through the native hub lane (claricle-ffi 0.1.1, shipped in eikogram-svg 0.14.12).',
    boundaries: [
      'The default BMP encode uses the codec crate’s depth choice; a 24-bit BMP target drops alpha and records alpha_dropped. On the canonical fixture BMP → SVG/EMF/CGM/PDF/PS/PNG/DIB/WebP/TIFF/GIF/JPEG XL are faithful.',
      'BMP → JPEG, AVIF and HEIC are lossy on the canonical fixture, and BMP → QR refuses with module-size.',
      'Detected in Ruby by its signature; there is no inspect or conformance lens, and conversion requires the native hub library (claricle-ffi 0.1.1, shipped in eikogram-svg 0.14.12).',
    ],
  },
  avif: {
    slug: 'avif',
    name: 'AVIF',
    longName: 'AV1 Image File Format (AVIF)',
    family: 'Raster',
    model: 'surface',
    summary:
      'AVIF is a lossy raster codec of the Eikopixel Surface lane: eikopixel-avif 0.1.0 decodes AVIF with heifer and encodes it with ravif/rav1e over the eikopixel 0.2 Surface, and the hub converts AVIF to and from the other sixteen formats (WMF as source only).',
    capabilities: { detect: true, inspect: false, conform: false, convert: true },
    capabilityNotes: {
      detect: 'Detected in Ruby by the claricle 0.3.15 handler from an ISO-BMFF ftyp box carrying an avif or avis brand; the hub addresses the format as Format::Avif.',
      inspect: NO_INSPECT,
      conform: NO_LENS,
      convert: 'Requires the native hub library (claricle-ffi 0.1.1 built from claricle 0.4.12, shipped in the eikogram-svg 0.14.12 platform gems); decode and encode compose through the Eikopixel Surface and eikopixel-avif 0.1.0.',
    },
    profileSummary: 'No conformance lens: conform answers unsupported rather than a fake pass.',
    withoutNativeHub: [],
    packages: ['eikopixel', 'claricle-gem', 'claricle-crate'],
    statusNote:
      'eikopixel-avif 0.1.0 is published on crates.io as one of the eight raster codec crates of the eikopixel workspace; the hub claricle 0.4.12 wires AVIF into the matrix through eikopixel 0.2.0, and the claricle 0.3.15 Ruby handler detects AVIF from its ISO-BMFF ftyp brands and converts it through the native hub lane (claricle-ffi 0.1.1, shipped in eikogram-svg 0.14.12).',
    boundaries: [
      'Lossy codec: the default encode is AVIF quality 80 at speed 6 with alpha quality 80, and every pair targeting AVIF records lossy_compression.',
      'Every supported AVIF source pair is lossy on the canonical fixture (decode lossy_compression, plus partial-alpha on vector tracing, alpha_binarized on GIF and alpha_dropped/chroma_subsampling on JPEG); AVIF → QR refuses with module-size.',
      'Detected in Ruby by its signature; there is no inspect or conformance lens, and conversion requires the native hub library (claricle-ffi 0.1.1, shipped in eikogram-svg 0.14.12).',
    ],
  },
  jxl: {
    slug: 'jxl',
    name: 'JPEG XL',
    longName: 'JPEG XL (ISO/IEC 18181)',
    family: 'Raster',
    model: 'surface',
    summary:
      'JPEG XL is a raster codec of the Eikopixel Surface lane: eikopixel-jxl 0.1.0 decodes with jxl-oxide and encodes with jixel over the eikopixel 0.2 Surface at lossless distance 0 by default, and the hub converts JPEG XL to and from the other sixteen formats (WMF as source only).',
    capabilities: { detect: true, inspect: false, conform: false, convert: true },
    capabilityNotes: {
      detect: 'Detected in Ruby by the claricle 0.3.15 handler from the bare FF 0A codestream signature, the JXL container signature box or an ISO-BMFF ftyp brand of jxl; the hub addresses the format as Format::Jxl.',
      inspect: NO_INSPECT,
      conform: NO_LENS,
      convert: 'Requires the native hub library (claricle-ffi 0.1.1 built from claricle 0.4.12, shipped in the eikogram-svg 0.14.12 platform gems); decode and encode compose through the Eikopixel Surface and eikopixel-jxl 0.1.0.',
    },
    profileSummary: 'No conformance lens: conform answers unsupported rather than a fake pass.',
    withoutNativeHub: [],
    packages: ['eikopixel', 'claricle-gem', 'claricle-crate'],
    statusNote:
      'eikopixel-jxl 0.1.0 is published on crates.io as one of the eight raster codec crates of the eikopixel workspace; the hub claricle 0.4.12 wires JPEG XL (format name jxl) into the matrix through eikopixel 0.2.0, and the claricle 0.3.15 Ruby handler detects JPEG XL from its codestream, container and ftyp signatures and converts it through the native hub lane (claricle-ffi 0.1.1, shipped in eikogram-svg 0.14.12).',
    boundaries: [
      'The default encode is lossless (distance 0, effort 2), so on the canonical fixture JPEG XL → SVG/EMF/CGM/PDF/PS/PNG/DIB/WebP/TIFF/GIF/BMP are faithful, as are every other source targeting JPEG XL except JPEG (decode losses).',
      'JPEG XL → JPEG, AVIF and HEIC are lossy; JPEG XL → QR refuses with module-size. A decode of a VarDCT/XYB frame records lossy_compression.',
      'Detected in Ruby by its signature; there is no inspect or conformance lens, and conversion requires the native hub library (claricle-ffi 0.1.1, shipped in eikogram-svg 0.14.12).',
    ],
  },
  heic: {
    slug: 'heic',
    name: 'HEIC',
    longName: 'High Efficiency Image Container (HEIC/HEIF)',
    family: 'Raster',
    model: 'surface',
    summary:
      'HEIC is a lossy raster codec of the Eikopixel Surface lane: eikopixel-heic 0.1.0 decodes and encodes HEIC with heifer over the eikopixel 0.2 Surface, and the hub converts HEIC to and from the other sixteen formats (WMF as source only).',
    capabilities: { detect: true, inspect: false, conform: false, convert: true },
    capabilityNotes: {
      detect: 'Detected in Ruby by the claricle 0.3.15 handler from an ISO-BMFF ftyp box carrying a HEIF brand (heic, heix, hevc, hevx, mif1, msf1, heim, heis, hevm, hevs); the hub addresses the format as Format::Heic.',
      inspect: NO_INSPECT,
      conform: NO_LENS,
      convert: 'Requires the native hub library (claricle-ffi 0.1.1 built from claricle 0.4.12, shipped in the eikogram-svg 0.14.12 platform gems); decode and encode compose through the Eikopixel Surface and eikopixel-heic 0.1.0.',
    },
    profileSummary: 'No conformance lens: conform answers unsupported rather than a fake pass.',
    withoutNativeHub: [],
    packages: ['eikopixel', 'claricle-gem', 'claricle-crate'],
    statusNote:
      'eikopixel-heic 0.1.0 is published on crates.io as one of the eight raster codec crates of the eikopixel workspace; the hub claricle 0.4.12 wires HEIC into the matrix through eikopixel 0.2.0, and the claricle 0.3.15 Ruby handler detects HEIC from its ISO-BMFF ftyp brands and converts it through the native hub lane (claricle-ffi 0.1.1, shipped in eikogram-svg 0.14.12).',
    boundaries: [
      'Lossy codec: the default encode is HEIC quality 80 in YCbCr 4:2:0 at the medium speed preset, and every pair targeting HEIC records chroma_subsampling and lossy_compression.',
      'Every supported HEIC source pair is lossy on the canonical fixture (decode lossy_compression, plus partial-alpha on vector tracing, alpha_binarized on GIF and alpha_dropped/chroma_subsampling on JPEG); HEIC → QR refuses with module-size.',
      'Detected in Ruby by its signature; there is no inspect or conformance lens, and conversion requires the native hub library (claricle-ffi 0.1.1, shipped in eikogram-svg 0.14.12).',
    ],
  },
  qr: {
    slug: 'qr',
    name: 'QR',
    longName: 'QR Code, Micro QR and rMQR',
    family: 'Matrix symbol',
    model: 'matrix',
    summary:
      'QR Code (ISO/IEC 18004), Micro QR and rMQR (ISO/IEC 23941) symbols are modelled as an explicit QrMatrix by the eikomatrix-qr engine, the QR format of the Eikomatrix Matrix super-model.',
    capabilities: { detect: false, inspect: false, conform: false, convert: true },
    capabilityNotes: {
      detect: 'QR has no file signature: its canonical hub bytes are a PNG rendering, so a QR file on disk detects as PNG and the QR lane is selected explicitly (format: :qr).',
      inspect: NO_INSPECT,
      conform: NO_LENS,
      convert: 'Requires the native hub library; the QR lane projects through the Eikomatrix Matrix model.',
    },
    profileSummary: 'No conformance lens: conform answers unsupported rather than a fake pass.',
    withoutNativeHub: [],
    packages: ['claricle-gem', 'claricle-crate'],
    statusNote:
      'The eikomatrix-qr crate carries the encoder, decoder and QrMatrix model, with Ruby bindings in the eikomatrix-qr gem; the hub (claricle 0.4.12) converts QR to fifteen targets and accepts sixteen sources through the Eikomatrix Matrix.',
    boundaries: [
      'No inspect or conformance lens.',
      'QR requires the native hub library and is selected explicitly; on disk its canonical form detects as PNG.',
      'On the canonical fixtures QR → PS is refused (shape-approximated) and QR → JPEG, AVIF and HEIC are lossy; every other supported QR pair is faithful, and QR → SVG/CGM/PDF/PNG/DIB/WebP/TIFF/GIF/BMP/JPEG XL round-trips back to QR faithfully.',
    ],
  },
};

export const formatHref = (slug: FormatSlug): string => `/formats/${slug}/`;

export const getFormat = (slug: FormatSlug): FormatEntry => FORMATS[slug];

/** The conformance profiles of a format, read from the measurements data. */
export const profilesFor = (
  slug: FormatSlug,
): { profile: string; description: string | null; specification: string | null }[] => {
  const section = FORMATS[slug].profileSection;
  if (!section) return [];
  const found = CONFORMANCE_SECTIONS.find((entry) => entry.key === section);
  if (!found) throw new Error(`Missing conformance section ${section}`);
  return found.measurement.profiles.map((row) => ({
    profile: row.profile,
    description: row.description,
    specification: row.specification,
  }));
};

/** The profile count the site states for the embedded lenses. */
export const conformanceProfileCount = (): number =>
  CONFORMANCE_SECTIONS.reduce((total, section) => total + section.measurement.profiles.length, 0);
