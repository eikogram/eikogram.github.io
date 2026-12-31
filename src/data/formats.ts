/**
 * The format register and conversion matrix of the eikogram hub.
 *
 * This module is the single source of truth for the `/formats/` section: the
 * conversion matrix, the capability badges, the conformance-profile
 * references and the published package versions all derive from here, so the
 * matrix table, the per-format pages and the tests cannot drift apart.
 *
 * The conversion matrix is the matrix of the Rust hub crate `claricle`
 * 0.4.4, exposed to other runtimes through `claricle-ffi` 0.1.0 (published
 * on crates.io and shipped in the eikogram-svg platform gems). Every
 * conversion composes through one of the three typed super-models:
 *
 *   - the Eikogram Drawing Model (`eikogram`) for the vector formats,
 *   - the Eikopixel Surface (`eikopixel`) for the raster formats,
 *   - the Eikomatrix Matrix (`eikomatrix`) for the QR lane.
 *
 * Raster sources (PNG, DIB) trace to the five vector targets through the
 * `tracing` feature of the `eikogram` super-model crate (0.1.4): the trace
 * is polygonal and records its losses in the LossReport.
 *
 * WMF is not part of the hub matrix: the hub treats it as detect-only. The
 * eikogram-emf model parses WMF records alongside EMF and EMF+, but no WMF
 * conversion source or target is wired.
 */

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
  | 'png'
  | 'dib'
  | 'qr'
  | 'wmf';

/** The eight formats the hub converts between. WMF is detect-only. */
export type HubFormatSlug = Exclude<FormatSlug, 'wmf'>;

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
      'The format-free vector super-model: canvas, shapes, paths, paint, text and clip, with the ToDrawing and FromDrawing projection traits and the shared LossReport.',
  },
  surface: {
    id: 'surface',
    name: 'Eikopixel Surface',
    short: 'Pixel Surface',
    crate: 'eikopixel',
    description:
      'The format-free raster super-model: pixel surfaces, palettes, colour spaces and alpha, with the ToSurface and FromSurface projection traits.',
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

/** The eight hub formats in matrix order. */
export const HUB_FORMATS: HubFormatSlug[] = [
  'svg',
  'emf',
  'cgm',
  'pdf',
  'ps',
  'png',
  'dib',
  'qr',
];

/** Every format the program works with, including the detect-only WMF. */
export const ALL_FORMATS: FormatSlug[] = [...HUB_FORMATS, 'wmf'];

export const VECTOR_FORMATS: HubFormatSlug[] = ['svg', 'emf', 'cgm', 'pdf', 'ps'];
export const RASTER_FORMATS: HubFormatSlug[] = ['png', 'dib'];
export const MATRIX_FORMATS: HubFormatSlug[] = ['qr'];

/**
 * The hub's conversion matrix: for each source format, every target format
 * the hub wires. Mirrors the `Format coverage` table of the claricle hub
 * crate 0.4.4 (claricle-rs README). A same-format pair is never a conversion.
 * PNG and DIB trace to the five vector targets through the eikogram 0.1.4
 * `tracing` feature.
 */
export const CONVERSION_MATRIX: Record<FormatSlug, FormatSlug[]> = {
  svg: ['emf', 'cgm', 'pdf', 'ps', 'png', 'dib', 'qr'],
  emf: ['svg', 'cgm', 'pdf', 'ps', 'png', 'dib', 'qr'],
  cgm: ['svg', 'emf', 'pdf', 'ps', 'png', 'dib', 'qr'],
  pdf: ['svg', 'emf', 'cgm', 'ps', 'png', 'dib', 'qr'],
  ps: ['svg', 'emf', 'cgm', 'pdf', 'png', 'dib', 'qr'],
  png: ['svg', 'emf', 'cgm', 'pdf', 'ps', 'dib', 'qr'],
  dib: ['svg', 'emf', 'cgm', 'pdf', 'ps', 'png', 'qr'],
  qr: ['svg', 'emf', 'cgm', 'pdf', 'ps', 'png', 'dib'],
  wmf: [],
};

export const isVector = (slug: FormatSlug): boolean =>
  (VECTOR_FORMATS as FormatSlug[]).includes(slug);
export const isRaster = (slug: FormatSlug): boolean =>
  (RASTER_FORMATS as FormatSlug[]).includes(slug);
export const isMatrix = (slug: FormatSlug): boolean =>
  (MATRIX_FORMATS as FormatSlug[]).includes(slug);

/** The number of directed conversions wired in the hub. */
export const conversionPairCount = (): number =>
  ALL_FORMATS.reduce((total, slug) => total + CONVERSION_MATRIX[slug].length, 0);

export type CellStatus =
  | 'supported'
  | 'self'
  | 'detect-only'
  | 'not-a-target';

export interface MatrixCell {
  status: CellStatus;
  /** The short visible mark printed in the cell. */
  mark: string;
  /** A sentence stating what the cell means. Also the cell's title. */
  note: string;
}

/** Classify one cell of the conversion matrix. */
export const matrixCell = (from: FormatSlug, to: FormatSlug): MatrixCell => {
  if (from === to) {
    return { status: 'self', mark: '\u00b7', note: 'Same format: not a conversion.' };
  }
  if (CONVERSION_MATRIX[from].includes(to)) {
    return {
      status: 'supported',
      mark: '\u2713',
      note: `${from.toUpperCase()} \u2192 ${to.toUpperCase()} is wired in the hub.`,
    };
  }
  if (from === 'wmf') {
    return {
      status: 'detect-only',
      mark: 'detect only',
      note: 'WMF is detect-only: the hub wires no conversion from WMF.',
    };
  }
  if (to === 'wmf') {
    return {
      status: 'not-a-target',
      mark: '\u2014',
      note: 'WMF is detect-only and is not a conversion target.',
    };
  }
  return {
    status: 'not-a-target',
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
    version: '0.3.11',
    ecosystem: 'RubyGems',
    url: 'https://rubygems.org/gems/claricle',
    note: 'Ruby gem and CLI',
  },
  'claricle-crate': {
    id: 'claricle-crate',
    name: 'claricle',
    version: '0.4.4',
    ecosystem: 'crates.io',
    url: 'https://crates.io/crates/claricle',
    note: 'Rust hub crate (56-pair matrix incl. raster tracing)',
  },
  'eikogram-crate': {
    id: 'eikogram-crate',
    name: 'eikogram',
    version: '0.1.5',
    ecosystem: 'crates.io',
    url: 'https://crates.io/crates/eikogram',
    note: 'Eikogram Drawing Model super-model',
  },
  'eikogram-svg-gem': {
    id: 'eikogram-svg-gem',
    name: 'eikogram-svg',
    version: '0.14.9',
    ecosystem: 'RubyGems',
    url: 'https://rubygems.org/gems/eikogram-svg',
  },
  'eikogram-ps-gem': {
    id: 'eikogram-ps-gem',
    name: 'eikogram-ps',
    version: '0.2.9',
    ecosystem: 'RubyGems',
    url: 'https://rubygems.org/gems/eikogram-ps',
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
  },
  'eikogram-ps-py': {
    id: 'eikogram-ps-py',
    name: 'eikogram-ps-py',
    version: '0.1.2',
    ecosystem: 'PyPI',
    note: 'Python binding for the PostScript model',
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
  /** The super-model the format projects through; null for detect-only WMF. */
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
      convert: 'The claricle 0.3.11 handler converts svg → emf, eps and ps; the native hub adds the remaining targets.',
    },
    profileSection: 'conformance',
    profileSummary:
      'Eight profiles, from the base requirement set and the Metanorma sample profile to SVG 1.1 Full static, SVG 1.2 RFC and the opt-in SVG 2 secure-static profile.',
    withoutNativeHub: ['emf', 'ps'],
    withoutNativeNote: 'PS and EPS are the same lane in the hub; the Ruby handler writes both.',
    packages: ['eikogram-svg-gem', 'claricle-gem', 'claricle-crate', 'eikogram-crate'],
    statusNote:
      'eikogram-svg 0.14.9 carries the SVG model, the lens and the svg → emf/eps/ps handlers in claricle 0.3.11; the full SVG row runs through the Rust hub claricle 0.4.4 via claricle-ffi.',
    boundaries: [
      'A bare <svg> root without the SVG namespace is not detected by the base detector; claricle repair adds a missing root namespace as a safe pre-pass remediation.',
      'SVG → raster renders clip-from-path, pattern and hatch fills and embedded PNG/JPEG images through the eikogram 0.1.5 raster feature; text runs and gradient fills remain recorded in the LossReport.',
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
      convert: 'The claricle 0.3.11 handler converts emf → svg, eps and ps; the native hub adds the remaining targets.',
    },
    profileSection: 'conformance_emf',
    profileSummary:
      'Two profiles over the WMF, EMF and EMF+ rules: strict, which runs every registered rule at its declared severity, and tolerant, which downgrades rules carrying a tolerant reason to warnings.',
    withoutNativeHub: ['svg', 'ps'],
    withoutNativeNote: 'PS and EPS are the same lane in the hub; the Ruby handler writes both.',
    packages: ['eikogram-emf-gem', 'claricle-gem', 'claricle-crate'],
    statusNote:
      'eikogram-emf 0.2.7 carries the metafile model, the lens and the emf → svg/eps/ps handlers; the Rust core emf-rs is in build.',
    boundaries: [
      'WMF is detect-only in the hub; EMF is the metafile conversion format.',
      'The Rust core emf-rs is in build; parity work against the Ruby model continues.',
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
      convert: 'cgm → pdf runs in pure Ruby; the native hub adds the other targets.',
    },
    profileSection: 'conformance_cgm',
    profileSummary: 'One profile: WebCGM 2.1 (W3C Recommendation) over the typed CGM model.',
    withoutNativeHub: ['pdf'],
    packages: ['eikogram-cgm-gem', 'claricle-gem', 'claricle-crate'],
    statusNote:
      'eikogram-cgm 0.1.4 carries the CGM model and the WebCGM 2.1 lens; cgm → pdf runs in pure Ruby, and the full CGM row runs through claricle 0.4.4.',
    boundaries: [
      'Binary CGM is detected from its headers; ISO/IEC 8632-4 clear-text CGM is detected and decoded by the claricle 0.3.9+ handler.',
      'The claricle Ruby CLI registers CGM for inspect and conform (webcgm-2.1) since 0.3.9; the Rust hub conform composes the folded CGM lens.',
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
    packages: ['eikogram-pdf-gem', 'claricle-gem', 'claricle-crate'],
    statusNote:
      'eikogram-pdf 0.8.19 carries the Arlington-driven model and the in-repo conformance lens; its veraPDF 1.30.2 parity harness records 180/180 agreeing verdicts across 12 flavours. The Rust port is published on crates.io as eikogram-pdf and the Rust hub composes the PDF lens.',
    boundaries: [
      'PDF conversion requires the native hub library.',
      'Inspect is bounded in time, not yet in memory; run it on trusted input or in a process you can cap and kill.',
      'The lens covers the structural requirements decidable over the typed model; table-regularity geometry, glyph-level font checks, marked-content/StructParent mapping and PDF/UA-2 FENote/TOCI details remain outside it.',
      'The lens checks PAdES and LTV signature profiles but the library does not edit or sign PDFs.',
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
      conform: 'Embedded in eikogram-ps as Eikogram::Ps::Conform; the claricle Ruby CLI runs it for EPS and PS since 0.3.9; the Rust hub conform does not compose the PostScript lens.',
      convert: 'The claricle 0.3.11 handler converts ps and eps to svg, emf and the other PostScript spelling; the native hub adds the remaining targets.',
    },
    profileSection: 'conformance_postscript',
    profileSummary:
      'Three profiles, one per target language level: postscript-level-1, postscript-level-2 and postscript-level-3.',
    withoutNativeHub: ['svg', 'emf'],
    withoutNativeNote: 'EPS and PS share one lane in the hub.',
    packages: ['eikogram-ps-gem', 'eikogram-ps-py', 'claricle-gem', 'claricle-crate'],
    statusNote:
      'eikogram-ps 0.2.9 carries the PostScript/EPS model and the level 1–3 lens; the Python binding eikogram-ps-py 0.1.2 is published; conversions run without Ghostscript.',
    boundaries: [
      'The Rust hub conform composes the PDF and CGM lenses only; the PostScript lens is available in eikogram-ps and through the claricle Ruby CLI.',
      'PostScript content the drawing model does not carry — CMYK colour, fill rule, multiple pages and unsupported operators — is recorded in the LossReport.',
      'The Rust core postscript-rs gates on token-stream parity with the Ruby lexer.',
    ],
  },
  png: {
    slug: 'png',
    name: 'PNG',
    longName: 'Portable Network Graphics (PNG, APNG, MNG, JNG)',
    family: 'Raster',
    model: 'surface',
    summary:
      'PNG is the raster projection of every vector format and the raster peer of the hub: PNG, APNG, MNG and JNG are checked down to the chunk by eikopixel-png under six profiles.',
    capabilities: { detect: true, inspect: true, conform: true, convert: true },
    capabilityNotes: {
      conform: 'eikopixel-png carries 47 chunk validators and checks CRCs and ordering across PNG, APNG, MNG and JNG with pngcheck-compatible output.',
      convert: 'Requires the native hub library; png ↔ dib composes through the Eikopixel Surface.',
    },
    profileSection: 'conformance_png',
    profileSummary:
      'Six profiles: archive, default, minimal, print, strict and web, with 47 chunk validators across the PNG, APNG, MNG and JNG subformats.',
    withoutNativeHub: [],
    packages: ['claricle-gem', 'claricle-crate', 'eikopixel-png'],
    statusNote:
      'eikopixel-png 0.2.2 carries the PNG/APNG/MNG/JNG lens and its Rust chunk core is published on crates.io; PNG conversion runs through claricle 0.4.4 (claricle-ffi), and PNG traces to the five vector formats through the eikogram 0.1.4 tracing feature.',
    boundaries: [
      'PNG conversion requires the native hub library.',
      'Raster → vector tracing is polygonal and lossy: partial-alpha pixels, colour bands, dropped small regions, exhausted contour or vertex budgets and non-sRGB colour spaces are recorded in the LossReport.',
      'Rasterization renders clip-from-path, pattern and hatch fills and embedded PNG/JPEG images through eikogram 0.1.5; text runs and gradient fills remain lossy and are recorded in the LossReport.',
    ],
  },
  dib: {
    slug: 'dib',
    name: 'DIB',
    longName: 'Device-Independent Bitmap (BMP/DIB)',
    family: 'Raster',
    model: 'surface',
    summary:
      'The Device-Independent Bitmap (DIB) is the Windows bitmap format of the raster lane: detected from its header, converted to and from PNG, and projected through the Eikopixel Surface by the Rust hub.',
    capabilities: { detect: true, inspect: false, conform: false, convert: true },
    capabilityNotes: {
      detect: 'Recognised from the leading BITMAPCOREHEADER or BITMAPINFOHEADER after the built-in probes decline.',
      inspect: 'No inspect implementation.',
      conform: 'No conformance lens; conform answers unsupported rather than a fake pass.',
      convert: 'Requires the native hub library.',
    },
    profileSummary: 'No conformance lens: conform answers unsupported rather than a fake pass.',
    withoutNativeHub: [],
    packages: ['claricle-gem', 'claricle-crate'],
    statusNote:
      'DIB is a hub format of the Rust hub claricle 0.4.4: it converts to and from PNG and to and from QR, every vector format rasterises to it, and DIB traces to the five vector formats through the eikogram 0.1.4 tracing feature.',
    boundaries: [
      'No inspect or conformance lens.',
      'Conversions require the native hub library.',
      'Raster → vector tracing is polygonal and lossy, with the tracer loss codes recorded in the LossReport.',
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
      inspect: 'No inspect implementation.',
      conform: 'No conformance lens; conform answers unsupported rather than a fake pass.',
      convert: 'Requires the native hub library; the QR lane projects through the Eikomatrix Matrix model.',
    },
    profileSummary: 'No conformance lens: conform answers unsupported rather than a fake pass.',
    withoutNativeHub: [],
    packages: ['claricle-gem', 'claricle-crate'],
    statusNote:
      'The eikomatrix-qr crate carries the encoder, decoder and QrMatrix model, with Ruby bindings in the eikomatrix-qr gem; the hub (claricle 0.4.4) converts QR to and from all seven other hub formats.',
    boundaries: [
      'No inspect or conformance lens.',
      'QR requires the native hub library and is selected explicitly; on disk its canonical form detects as PNG.',
      'Direct qr → ps lowers rectangle shapes as paths and reports shape-approximated; qr → svg → ps keeps them.',
    ],
  },
  wmf: {
    slug: 'wmf',
    name: 'WMF',
    longName: 'Windows Metafile',
    family: 'Metafile',
    model: null,
    summary:
      'Windows Metafile (WMF) is detected from its record header. The hub treats WMF as detect-only: no conversion source or target is wired, and the eikogram-emf model covers WMF records alongside EMF and EMF+.',
    capabilities: { detect: true, inspect: false, conform: false, convert: false },
    capabilityNotes: {
      detect: 'Detected from the WMF record header.',
      inspect: 'The claricle hub does not register a WMF handler.',
      conform: 'The claricle hub does not register a WMF handler; the eikogram-emf lens covers WMF rules.',
      convert: 'Detect-only: no hub conversion.',
    },
    profileSummary:
      'No hub conformance profile; the eikogram-emf lens covers WMF rules under the strict and tolerant profiles alongside EMF and EMF+.',
    withoutNativeHub: [],
    packages: ['eikogram-emf-gem', 'claricle-gem'],
    statusNote:
      'WMF is detect-only in the claricle hub. The eikogram-emf 0.2.7 model parses WMF, EMF and EMF+ records and its lens covers the WMF, EMF and EMF+ rules.',
    boundaries: [
      'Detect-only in the hub: no WMF conversion source or target.',
      'The eikogram-emf model parses WMF records; the hub does not expose inspect or conform for WMF.',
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
