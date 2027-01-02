/**
 * The eikogram project register.
 *
 * The namespace is the final package map: the format families live in their
 * own organizations — eikogram (vector drawings, the Eikogram Drawing Model
 * and its format models), eikopixel (the raster super-model, the Eikogram
 * Pixel Model, and its format models), eikomatrix (two-dimensional matrix
 * symbols) and eikobar (linear bar codes) — and claricle is the suite and hub.
 *
 * Every entry here describes a real repository in the eikogram, eikomatrix,
 * eikopixel, or claricle organization. Registry links are only present for
 * packages that are actually published.
 */

export type Role =
  | 'super-model'
  | 'hub'
  | 'format-model'
  | 'binding'
  | 'transformer'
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
  | 'QR';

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
  'transformer',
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
      'Format-free projection models — eikogram, the Eikogram Drawing Model (EKM), for vector drawings, and eikopixel, the Eikogram Pixel Model, for pixel surfaces. Every conversion composes through them.',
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
  transformer: {
    label: 'Transformers',
    token: 'violet',
    description:
      'Convert between format models — strictly model to model, never bytes to bytes.',
  },
  lens: {
    label: 'Lenses',
    token: 'amber',
    description:
      'Conformance views over a format — validate files against the standard they claim, not the decoder’s tolerance.',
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
    id: 'eikogram-emf',
    name: 'eikogram-emf',
    title: 'eikogram-emf',
    tagline: 'Typed model for WMF, EMF, and EMF+ metafiles.',
    description:
      'Clean-room Ruby parser that reads Microsoft metafile records into an OOP domain model and serializes back to binary — with an optional Rust native backend.',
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
    id: 'eikogram-postscript',
    name: 'eikogram-postscript',
    title: 'eikogram-postscript',
    tagline: 'Typed model for PostScript and EPS source.',
    description:
      'Pure-Ruby PS/EPS parser with a typed domain model and serializer. The program model beneath the claricle PostScript transformer — independently reusable for any tool that reads, writes, or transforms PostScript.',
    role: 'format-model',
    syntaxes: ['PostScript', 'EPS'],
    packaging: 'pure',
    github: 'https://github.com/eikogram/eikogram-postscript-ruby',
    rubygems: 'https://rubygems.org/gems/eikogram-postscript',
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
      'Pure-Ruby reader for the binary encoding of CGM (ISO/IEC 8632-3), the metafile standard underlying the WebCGM profile used for S1000D illustrations. The 116-element catalogue decodes parameters by their 25 kinds and serializes back byte-identically.',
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
    tagline: 'A Ruby model for reading and writing Portable Document Format (PDF) files.',
    description:
      'To inspect a drawing without rendering it, eikogram-pdf (formerly pdfrb) reads the file into a typed model based on the Arlington PDF Model tables for ISO 32000-2. The pure Ruby library also serializes the model back to PDF. It serves as the reference for pdf-rs and supplies the expected results for eikogram-pdf-testsuite.',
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
      'Typed model of Scalable Vector Graphics with an owned serializer, implementing the eikogram ToDrawing and FromDrawing projections. Published on crates.io at 0.2.0 as the first format model of the package map. The Ruby gem of the same name (eikogram-svg 0.14.0) is the SVG model and manipulation library; cross-format conversion lives in the claricle gem.',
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
    id: 'eikogram-svg-ruby',
    name: 'eikogram-svg-ruby',
    title: 'eikogram-svg (Ruby)',
    tagline: 'Read, edit and write SVG documents in Ruby.',
    description:
      'The eikogram-svg gem parses Scalable Vector Graphics into a Ruby model that applications can inspect, modify and serialize.',
    role: 'format-model',
    syntaxes: ['SVG'],
    packaging: 'pure',
    github: 'https://github.com/eikogram/eikogram-svg-ruby',
    rubygems: 'https://rubygems.org/gems/eikogram-svg',
    status: 'released',
    language: 'ruby',
    featured: false,
    order: 28,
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
    id: 'eikogram-emfsvg',
    name: 'eikogram-emfsvg',
    title: 'eikogram-emfsvg',
    tagline: 'EMF ↔ SVG, both directions, clean-room Ruby.',
    description:
      'Converts between Enhanced Metafile and SVG in both directions. Compatibility is enforced by strict byte comparisons against a pinned corpus — no GPL obligation. Absorbed into the claricle gem in 0.3.0 as Claricle::Emfsvg; the standalone eikogram-emfsvg gem is code-frozen.',
    role: 'transformer',
    syntaxes: ['EMF', 'SVG'],
    packaging: 'pure',
    github: 'https://github.com/eikogram/eikogram-emfsvg',
    rubygems: 'https://rubygems.org/gems/eikogram-emfsvg',
    status: 'released',
    language: 'ruby',
    featured: true,
    order: 13,
  },
  {
    id: 'eikogram-postsvg',
    name: 'eikogram-postsvg',
    title: 'eikogram-postsvg',
    tagline: 'PS/EPS ↔ SVG in pure Ruby — no Ghostscript.',
    description:
      'A PostScript and EPS transformer supporting both directions. The same typed Program model is produced whether the source was parsed from PS or built from SVG, so round-trips are trivial. Absorbed into the claricle gem in 0.3.0 as Claricle::Postsvg; the standalone eikogram-postsvg gem is code-frozen.',
    role: 'transformer',
    syntaxes: ['PostScript', 'EPS', 'SVG'],
    packaging: 'pure',
    github: 'https://github.com/eikogram/eikogram-postsvg',
    rubygems: 'https://rubygems.org/gems/eikogram-postsvg',
    status: 'released',
    language: 'ruby',
    featured: true,
    order: 14,
  },
  {
    id: 'eikogram-svg-conform',
    name: 'eikogram-svg-conform',
    title: 'eikogram-svg-conform',
    tagline: 'SVG conformance: validate, then remediate.',
    description:
      'Profile-based SVG validation with automatic remediation of requirement violations. SVGCheck-compatible diagnostics; the operative profile lives with the consumer.',
    role: 'lens',
    syntaxes: ['SVG'],
    packaging: 'pure',
    github: 'https://github.com/eikogram/eikogram-svg-conform',
    rubygems: 'https://rubygems.org/gems/eikogram-svg-conform',
    status: 'released',
    language: 'ruby',
    featured: true,
    order: 15,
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
    order: 16,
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
    order: 17,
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
    order: 18,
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
    order: 19,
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
    order: 20,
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
    order: 21,
  },
  {
    id: 'postscript-rs',
    name: 'postscript-rs',
    title: 'postscript-rs',
    tagline: 'Rust native core for the eikogram-postscript model.',
    description:
      'Rust tokenizer, DSC header parser and operator vocabulary for PostScript source — the native core behind the eikogram-postscript gem, gated on byte-for-byte token-stream parity with the Ruby lexer. Published on crates.io as eikogram-postscript.',
    role: 'engine',
    syntaxes: ['PostScript', 'EPS'],
    packaging: 'native',
    github: 'https://github.com/eikogram/eikogram-postscript',
    crate: 'eikogram-postscript',
    status: 'released',
    language: 'rust',
    featured: false,
    order: 22,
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
    order: 23,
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
    order: 24,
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
    order: 25,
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
    order: 26,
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
    order: 27,
  },
];

export const byRole = (role: Role): Project[] =>
  PROJECTS.filter((p) => p.role === role).sort((a, b) => a.order - b.order);

export const presentRoles = (): { role: Role; meta: RoleMeta }[] =>
  ROLE_ORDER.filter((role) => PROJECTS.some((p) => p.role === role)).map(
    (role) => ({ role, meta: ROLE_META[role] })
  );
