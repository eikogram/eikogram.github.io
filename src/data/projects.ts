/**
 * The eikogram project register.
 *
 * The namespace is the final package map: the format families live in their
 * own organizations — eikogram (vector drawings, the Eikogram Drawing Model
 * and its format models), eikopixel (the raster super-model, the Eikogram
 * Pixel Model, and its format models), eikomatrix (two-dimensional matrix
 * symbols) and eikobar (linear bar codes: the Eikobar Bar Symbol Model,
 * eikobar.org and the org profile) — and claricle is the suite and hub.
 *
 * Every entry here describes a real repository in the eikogram, eikomatrix,
 * eikopixel, eikobar or claricle organization. Registry links are only present
 * for packages that are actually published.
 */

export type Role =
  | 'super-model'
  | 'hub'
  | 'format-model'
  | 'binding'
  | 'lens'
  | 'rasterization'
  | 'engine'
  | 'suite';

/** The syntaxes the program works with, plus the QR Code symbology. VIM is the eikogram vector image model itself. */
export type Format =
  | 'WMF'
  | 'EMF'
  | 'EMF+'
  | 'PostScript'
  | 'EPS'
  | 'SVG'
  | 'PNG'
  | 'APNG'
  | 'MNG'
  | 'JNG'
  | 'VIM'
  | 'PDF'
  | 'CGM'
  | 'QR'
  | 'Code 128'
  | 'EAN-13'
  | 'UPC-A'
  | 'Code 39'
  | 'PDF417';

/**
 * How the project ships its executable code: `pure` runs anywhere its language
 * runtime runs, `hybrid` has an optional compiled backend, `native` ships a
 * compiled component as per-platform packages.
 */
export type Packaging = 'pure' | 'hybrid' | 'native';

export interface RoleMeta {
  label: string;
  token: 'ink' | 'blue' | 'violet' | 'amber' | 'green';
  description: string;
}

export const ROLE_ORDER: Role[] = [
  'super-model',
  'hub',
  'format-model',
  'binding',
  'lens',
  'rasterization',
  'engine',
  'suite',
];

export const ROLE_META: Record<Role, RoleMeta> = {
  'super-model': {
    label: 'Super-models',
    token: 'violet',
    description:
      'Format-free projection models — eikogram, the Eikogram Drawing Model (EKM), for vector drawings; eikopixel, the Eikogram Pixel Model (EPM), for pixel surfaces; eikomatrix, the Eikomatrix Matrix Symbol Model, for two-dimensional matrix symbols; and eikobar, the Eikobar Bar Symbol Model, for linear (1-D) bar codes. Every conversion composes through them.',
  },
  hub: {
    label: 'Hub',
    token: 'ink',
    description:
      'The single entry point over the package map: the claricle façade and CLI, composing the format models through the super-models.',
  },
  'format-model': {
    label: 'Format models',
    token: 'blue',
    description:
      'Typed domain models that make a format programmable — parse the bytes, walk the records, serialize back.',
  },
  binding: {
    label: 'Bindings',
    token: 'blue',
    description:
      'Language bindings that deliver a format engine to another runtime through a native extension — the same Rust core wrapped for Ruby, Python and TypeScript.',
  },
  lens: {
    label: 'Lenses',
    token: 'amber',
    description:
      'Conformance views over a format — validate files against the standard they claim, not the decoder’s tolerance. The SVG, PDF, CGM, EMF and PostScript lenses are embedded in their format-model gems; eikopixel-png carries the PNG lens.',
  },
  rasterization: {
    label: 'Rasterization',
    token: 'green',
    description:
      'Project vector drawings onto the pixel surface — explicit fonts, pinned encoders, packaged natives.',
  },
  engine: {
    label: 'Engines',
    token: 'ink',
    description:
      'Rust native cores carrying the byte-faithful parsers and serializers beneath the format models.',
  },
  suite: {
    label: 'Test suites',
    token: 'blue',
    description:
      'One cross-platform, cross-language corpus per format family, with the oracle manifest every implementation must match.',
  },
};

export interface Project {
  id: string;
  name: string;
  title: string;
  tagline: string;
  description: string;
  role: Role;
  syntaxes: Format[];
  packaging: Packaging;
  github: string;
  /** The sibling site of the project, where one exists (e.g. eikopixel.org). */
  site?: string;
  rubygems?: string;
  /** The crates.io crate name, where the project is a Rust package. */
  crate?: string;
  /** The retired name this project carried before the claricle package map. */
  previousName?: string;
  status: 'released' | 'in-build';
  language: 'ruby' | 'rust' | 'python' | 'typescript';
  featured: boolean;
  order: number;
}

export const PROJECTS: Project[] = [
  {
    id: 'eikogram',
    name: 'eikogram',
    title: 'eikogram',
    tagline: 'The vector super-model: the Eikogram Drawing Model.',
    description:
      'The format-free vector super-model — the Eikogram Drawing Model (EKM): canvas, shapes, paths, paint, text, and clip, with the ToDrawing and FromDrawing projection traits and the shared LossReport. Every vector conversion composes through it; it imports nothing format-specific. Published on crates.io as eikogram.',
    role: 'super-model',
    syntaxes: ['WMF', 'EMF', 'EMF+', 'PostScript', 'EPS', 'SVG', 'PDF', 'CGM', 'VIM'],
    packaging: 'native',
    github: 'https://github.com/eikogram/eikogram-svg',
    crate: 'eikogram',
    previousName: 'vectory-vim',
    status: 'released',
    language: 'rust',
    featured: true,
    order: 1,
  },
  {
    id: 'eikopixel',
    name: 'eikopixel',
    title: 'eikopixel',
    tagline: 'The raster super-model: the Eikogram Pixel Model.',
    description:
      'The format-free raster super-model — the Eikogram Pixel Model: pixel surfaces, palettes, colour spaces, and alpha, with the ToSurface and FromSurface projection traits. The raster peer of eikogram; it imports nothing format-specific. Published on crates.io as eikopixel.',
    role: 'super-model',
    syntaxes: ['PNG', 'APNG', 'MNG', 'JNG'],
    packaging: 'native',
    github: 'https://github.com/eikopixel',
    site: 'https://www.eikopixel.org/',
    crate: 'eikopixel',
    previousName: 'pixel-surface',
    status: 'released',
    language: 'rust',
    featured: true,
    order: 2,
  },
  {
    id: 'claricle',
    name: 'claricle',
    title: 'claricle',
    tagline: 'The hub: one API and one CLI over the package map.',
    description:
      'The façade and single entry point over the package map: the claricle gem and its command-line tool give one API for detection, inspection, conformance, and conversion — since 0.3.0 the gem carries the EMF ↔ SVG and PostScript/EPS ↔ SVG transformers as Claricle::Emfsvg and Claricle::Postsvg — and the claricle hub crate composes the format models through the super-models.',
    role: 'hub',
    syntaxes: ['WMF', 'EMF', 'EMF+', 'PostScript', 'EPS', 'SVG', 'PDF', 'CGM', 'PNG', 'APNG', 'MNG', 'JNG'],
    packaging: 'pure',
    github: 'https://github.com/claricle/claricle',
    rubygems: 'https://rubygems.org/gems/claricle',
    previousName: 'vectory',
    status: 'released',
    language: 'ruby',
    featured: true,
    order: 3,
  },
  {
    id: 'eikobar',
    name: 'eikobar',
    title: 'eikobar',
    tagline: 'The linear bar-code super-model: the Eikobar Bar Symbol Model.',
    description:
      'The format-free linear (1-D) bar-code super-model — the Eikobar Bar Symbol Model: one Bars symbol (symbology, data, module and element structure, quiet zones, checksum) with the ToBars and FromBars projection traits and the shared LossReport, plus the Code 128, EAN-13, UPC-A, Code 39 and PDF417 (ISO/IEC 15438) encoders and decoders and an SVG projection. The optional eikogram feature projects Bars into an eikogram::Drawing. The crate eikobar 0.1.0 lives in eikobar/eikobar; the public site is www.eikobar.org and the organization profile is eikobar/.github.',
    role: 'super-model',
    syntaxes: ['Code 128', 'EAN-13', 'UPC-A', 'Code 39', 'PDF417'],
    packaging: 'pure',
    github: 'https://github.com/eikobar/eikobar',
    site: 'https://www.eikobar.org/',
    crate: 'eikobar',
    status: 'in-build',
    language: 'rust',
    featured: false,
    order: 25,
  },
  {
    id: 'eikogram-emf',
    name: 'eikogram-emf',
    title: 'eikogram-emf',
    tagline: 'Typed model for WMF, EMF, and EMF+ metafiles.',
    description:
      'Clean-room Ruby parser that reads Microsoft metafile records into an OOP domain model and serializes back to binary — with an optional Rust native backend. The conformance lens is embedded in the gem as Eikogram::Emf::Conform (Eikogram::Emf.validate).',
    role: 'format-model',
    syntaxes: ['WMF', 'EMF', 'EMF+'],
    packaging: 'hybrid',
    github: 'https://github.com/eikogram/eikogram-emf-ruby',
    rubygems: 'https://rubygems.org/gems/eikogram-emf',
    status: 'released',
    language: 'ruby',
    featured: true,
    order: 4,
  },
  {
    id: 'eikogram-ps',
    name: 'eikogram-ps',
    title: 'eikogram-ps',
    tagline: 'Typed model for PostScript and EPS source.',
    description:
      'Pure-Ruby PS/EPS parser with a typed domain model and serializer. The program model beneath the claricle PostScript transformer — independently reusable for any tool that reads, writes, or transforms PostScript. The conformance lens is embedded in the gem as Eikogram::Ps::Conform (Eikogram::Ps.validate).',
    role: 'format-model',
    syntaxes: ['PostScript', 'EPS'],
    packaging: 'pure',
    github: 'https://github.com/eikogram/eikogram-ps-ruby',
    rubygems: 'https://rubygems.org/gems/eikogram-ps',
    status: 'released',
    language: 'ruby',
    featured: false,
    order: 5,
  },
  {
    id: 'eikogram-cgm',
    name: 'eikogram-cgm',
    title: 'eikogram-cgm',
    tagline: 'Typed model for CGM, the ISO/IEC 8632 metafile.',
    description:
      'Pure-Ruby reader for the binary encoding of CGM (ISO/IEC 8632-3), the metafile standard underlying the WebCGM profile used for S1000D illustrations. The 116-element catalogue decodes parameters by their 25 kinds and serializes back byte-identically. The WebCGM 2.1 conformance lens is embedded in the gem as Eikogram::Cgm::Conform (Eikogram::Cgm.validate).',
    role: 'format-model',
    syntaxes: ['CGM'],
    packaging: 'pure',
    github: 'https://github.com/eikogram/eikogram-cgm-ruby',
    rubygems: 'https://rubygems.org/gems/eikogram-cgm',
    status: 'released',
    language: 'ruby',
    featured: false,
    order: 6,
  },
  {
    id: 'eikogram-pdf',
    name: 'eikogram-pdf',
    title: 'eikogram-pdf',
    tagline: 'The Arlington-model-driven PDF library, and the eikogram-pdf-testsuite oracle.',
    description:
      'Pure-Ruby PDF library: a byte-level reader, a typed domain model sourced from the Arlington PDF Model tables of ISO 32000-2, and a serializer. It is the reference implementation that pdf-rs ports and the oracle that gates the eikogram-pdf-testsuite manifest. The conformance lens is embedded in the gem as Eikogram::Pdf::Conform (Eikogram::Pdf.validate).',
    role: 'format-model',
    syntaxes: ['PDF'],
    packaging: 'pure',
    github: 'https://github.com/eikogram/eikogram-pdf-ruby',
    rubygems: 'https://rubygems.org/gems/eikogram-pdf',
    status: 'released',
    language: 'ruby',
    featured: false,
    order: 7,
  },
  {
    id: 'eikogram-svg',
    name: 'eikogram-svg',
    title: 'eikogram-svg',
    tagline: 'The SVG format model: parse, walk, serialize, project.',
    description:
      'Typed model of Scalable Vector Graphics with an owned serializer, implementing the eikogram ToDrawing and FromDrawing projections. Published on crates.io at 0.2.0 as the first format model of the package map. The Ruby gem of the same name (eikogram-svg 0.14.0) is the SVG model and manipulation library; the SVG conformance lens is embedded in the gem as Eikogram::Svg::Conform (Eikogram::Svg.validate), and cross-format conversion lives in the claricle gem.',
    role: 'format-model',
    syntaxes: ['SVG'],
    packaging: 'native',
    github: 'https://github.com/eikogram/eikogram-svg',
    crate: 'eikogram-svg',
    previousName: 'vectory-rs',
    status: 'released',
    language: 'rust',
    featured: true,
    order: 8,
  },
  {
    id: 'qr-rs',
    name: 'qr-rs',
    title: 'qr-rs',
    tagline: 'The QR Code model, encoder and decoder.',
    description:
      'Clean-room ISO/IEC 18004 QR Code and Micro QR, and ISO/IEC 23941 rMQR, model, encoder and decoder: mode and segment encoding, ECI, FNC1, Structured Append, error correction, mask selection, an explicit QrMatrix model, a model-level decoder, and projections to SVG and PNG. Published on crates.io as eikomatrix-qr.',
    role: 'format-model',
    syntaxes: ['QR'],
    packaging: 'native',
    github: 'https://github.com/eikomatrix/eikomatrix-qr',
    crate: 'eikomatrix-qr',
    status: 'released',
    language: 'rust',
    featured: false,
    order: 9,
  },
  {
    id: 'qr-ruby',
    name: 'eikomatrix-qr',
    title: 'eikomatrix-qr',
    tagline: 'Ruby bindings for the QR Code engine.',
    description:
      'Ruby bindings for the eikomatrix-qr encoder and decoder via Magnus: the ISO/IEC 18004 QR Code and Micro QR, and ISO/IEC 23941 rMQR, engine published on crates.io, loaded with require "eikomatrix/qr".',
    role: 'binding',
    syntaxes: ['QR'],
    packaging: 'native',
    github: 'https://github.com/eikomatrix/eikomatrix-qr-ruby',
    rubygems: 'https://rubygems.org/gems/eikomatrix-qr',
    status: 'released',
    language: 'ruby',
    featured: false,
    order: 10,
  },
  {
    id: 'qr-python',
    name: 'qr-python',
    title: 'qr-python',
    tagline: 'Python bindings for the QR Code engine.',
    description:
      'Python bindings for the eikomatrix-qr QR Code, Micro QR and rMQR encoder and decoder, built with PyO3 and maturin over the published Rust engine.',
    role: 'binding',
    syntaxes: ['QR'],
    packaging: 'native',
    github: 'https://github.com/eikomatrix/eikomatrix-qr-python',
    status: 'in-build',
    language: 'python',
    featured: false,
    order: 11,
  },
  {
    id: 'qr-ts',
    name: 'qr-ts',
    title: 'qr-ts',
    tagline: 'TypeScript bindings for the QR Code engine.',
    description:
      'TypeScript bindings for the eikomatrix-qr engine via wasm-bindgen, packaged as @eikomatrix/qr over a vendored WebAssembly build of the Rust core.',
    role: 'binding',
    syntaxes: ['QR'],
    packaging: 'native',
    github: 'https://github.com/eikomatrix/eikomatrix-qr-ts',
    status: 'in-build',
    language: 'typescript',
    featured: false,
    order: 12,
  },
  {
    id: 'eikopixel-png',
    name: 'eikopixel-png',
    title: 'eikopixel-png',
    tagline: 'PNG validation down to the chunk.',
    description:
      'Pure-Ruby PNG validator: 47 chunk validators across PNG/APNG/MNG/JNG, CRC checks, ordering rules, six profiles, and pngcheck-compatible output.',
    role: 'lens',
    syntaxes: ['PNG', 'APNG', 'MNG', 'JNG'],
    packaging: 'pure',
    github: 'https://github.com/eikopixel/eikopixel-png-ruby',
    rubygems: 'https://rubygems.org/gems/eikopixel-png',
    status: 'released',
    language: 'ruby',
    featured: false,
    order: 13,
  },
  {
    id: 'lens_core',
    name: 'lens_core',
    title: 'lens_core',
    tagline: 'Shared diagnostics core for the lens gems.',
    description:
      'Canonical conformance-issue rendering and profiling machinery, declared as a runtime dependency by the lenses.',
    role: 'lens',
    syntaxes: [],
    packaging: 'pure',
    github: 'https://github.com/claricle/lens_core',
    rubygems: 'https://rubygems.org/gems/lens_core',
    status: 'released',
    language: 'ruby',
    featured: false,
    order: 14,
  },
  {
    id: 'svgpng',
    name: 'svgpng',
    title: 'svgpng',
    tagline: 'SVG onto the pixel surface, deterministically.',
    description:
      'Byte-oriented SVG → PNG rendering with explicit font selection and a pinned PNG encoder. No filesystem, network, or loader input — packaged native, per platform.',
    role: 'rasterization',
    syntaxes: ['SVG', 'PNG'],
    packaging: 'native',
    github: 'https://github.com/claricle/svgpng',
    rubygems: 'https://rubygems.org/gems/svgpng',
    status: 'released',
    language: 'ruby',
    featured: true,
    order: 15,
  },
  {
    id: 'emf-rs',
    name: 'emf-rs',
    title: 'emf-rs',
    tagline: 'Rust native core for the eikogram-emf model.',
    description:
      'Rust workspace parsing EMF, EMF+, and WMF — the native core behind the eikogram-emf gem, matching the Ruby backend on the valid and corrupt fixture corpora.',
    role: 'engine',
    syntaxes: ['WMF', 'EMF', 'EMF+'],
    packaging: 'native',
    github: 'https://github.com/eikogram/eikogram-emf',
    status: 'in-build',
    language: 'rust',
    featured: false,
    order: 16,
  },
  {
    id: 'pdf-rs',
    name: 'pdf-rs',
    title: 'pdf-rs',
    tagline: 'The Rust port of eikogram-pdf, the Arlington-driven PDF library.',
    description:
      'Rust workspace mirroring the eikogram-pdf layers — Source, Model, Serializer — grammar-faithful to the Ruby reference, conforming to the eikogram-pdf-testsuite oracle manifest. Published on crates.io as eikogram-pdf.',
    role: 'engine',
    syntaxes: ['PDF'],
    packaging: 'native',
    github: 'https://github.com/eikogram/eikogram-pdf',
    crate: 'eikogram-pdf',
    status: 'released',
    language: 'rust',
    featured: false,
    order: 17,
  },
  {
    id: 'cgm-rs',
    name: 'cgm-rs',
    title: 'cgm-rs',
    tagline: 'Rust native core for CGM binary framing and precision.',
    description:
      'Rust engine carrying the ISO/IEC 8632 binary element framing, the 116-element catalogue and the precision machinery — the native core behind the eikogram-cgm gem, conforming to the eikogram-cgm-testsuite manifest. Published on crates.io as eikogram-cgm.',
    role: 'engine',
    syntaxes: ['CGM'],
    packaging: 'native',
    github: 'https://github.com/eikogram/eikogram-cgm',
    crate: 'eikogram-cgm',
    status: 'released',
    language: 'rust',
    featured: false,
    order: 18,
  },
  {
    id: 'postscript-rs',
    name: 'postscript-rs',
    title: 'postscript-rs',
    tagline: 'Rust native core for the eikogram-ps model.',
    description:
      'Rust tokenizer, DSC header parser and operator vocabulary for PostScript source — the native core behind the eikogram-ps gem, gated on byte-for-byte token-stream parity with the Ruby lexer. Published on crates.io as eikogram-ps.',
    role: 'engine',
    syntaxes: ['PostScript', 'EPS'],
    packaging: 'native',
    github: 'https://github.com/eikogram/eikogram-ps-rs',
    crate: 'eikogram-ps',
    status: 'released',
    language: 'rust',
    featured: false,
    order: 19,
  },
  {
    id: 'png-rs',
    name: 'png-rs',
    title: 'png-rs',
    tagline: 'Rust native core for the PNG chunk model.',
    description:
      'Rust core behind the eikopixel-png gem: a PNG signature and chunk walk with CRC-32 verification, typed IHDR, IDAT and PLTE views, and a byte-identical round trip. Published on crates.io as eikopixel-png.',
    role: 'engine',
    syntaxes: ['PNG'],
    packaging: 'native',
    github: 'https://github.com/eikopixel/eikopixel-png',
    crate: 'eikopixel-png',
    status: 'released',
    language: 'rust',
    featured: false,
    order: 20,
  },
  {
    id: 'eikogram-pdf-testsuite',
    name: 'eikogram-pdf-testsuite',
    title: 'eikogram-pdf-testsuite',
    tagline: 'The shared PDF corpus, gated by the eikogram-pdf oracle.',
    description:
      'Cross-platform, cross-language PDF suite: the ISO 32000-2 Annex H exemplars plus deterministic grammar fixtures, with the eikogram-pdf oracle manifest every implementation must match.',
    role: 'suite',
    syntaxes: ['PDF'],
    packaging: 'pure',
    github: 'https://github.com/eikogram/eikogram-pdf-testsuite',
    status: 'released',
    language: 'ruby',
    featured: false,
    order: 21,
  },
  {
    id: 'eikogram-emf-testsuite',
    name: 'eikogram-emf-testsuite',
    title: 'eikogram-emf-testsuite',
    tagline: 'The shared EMF, WMF, and EMF+ corpus, gated by the emf-rs oracle.',
    description:
      'Cross-platform, cross-language metafile suite: real-world and synthetic fixtures with the emf-rs measured-receipts manifest every implementation must match.',
    role: 'suite',
    syntaxes: ['WMF', 'EMF', 'EMF+'],
    packaging: 'pure',
    github: 'https://github.com/eikogram/eikogram-emf-testsuite',
    status: 'released',
    language: 'ruby',
    featured: false,
    order: 22,
  },
  {
    id: 'eikogram-cgm-testsuite',
    name: 'eikogram-cgm-testsuite',
    title: 'eikogram-cgm-testsuite',
    tagline: 'The shared CGM binary-framing corpus.',
    description:
      'Cross-platform, cross-language CGM suite: byte-exact framing fixtures with element-count expectations every implementation must match.',
    role: 'suite',
    syntaxes: ['CGM'],
    packaging: 'pure',
    github: 'https://github.com/eikogram/eikogram-cgm-testsuite',
    status: 'released',
    language: 'ruby',
    featured: false,
    order: 23,
  },
  {
    id: 'eikogram-svg-testsuite',
    name: 'eikogram-svg-testsuite',
    title: 'eikogram-svg-testsuite',
    tagline: 'The shared SVG corpus, gated by the eikogram-svg oracle.',
    description:
      'Cross-platform, cross-language SVG suite: grammar, transform, and structure fixtures with the eikogram-svg measured-receipts manifest.',
    role: 'suite',
    syntaxes: ['SVG'],
    packaging: 'pure',
    github: 'https://github.com/eikogram/eikogram-svg-testsuite',
    previousName: 'vectory-testsuite',
    status: 'released',
    language: 'ruby',
    featured: false,
    order: 24,
  },
];

export const byRole = (role: Role): Project[] =>
  PROJECTS.filter((p) => p.role === role).sort((a, b) => a.order - b.order);

export const presentRoles = (): { role: Role; meta: RoleMeta }[] =>
  ROLE_ORDER.filter((role) => PROJECTS.some((p) => p.role === role)).map(
    (role) => ({ role, meta: ROLE_META[role] })
  );
