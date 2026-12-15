/**
 * The eikogram project register.
 *
 * The namespace is the final package map: claricle (the hub) · claricle-<format>
 * (the format models) · eikogram (the vector super-model, the Eikogram Drawing
 * Model) · eikopixel (the raster super-model, the Eikogram Pixel Model).
 *
 * Every entry here describes a real repository in the claricle, eikogram, or
 * eikopixel organization. Registry links are only present for packages that
 * are actually published; the Rust crates are GitHub-only while they are in
 * build-out.
 */

export type Role =
  | 'super-model'
  | 'hub'
  | 'format-model'
  | 'transformer'
  | 'lens'
  | 'rasterization'
  | 'engine'
  | 'suite';

/** The drawing syntaxes the program works with. VIM is the eikogram vector image model itself. */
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
  | 'CGM';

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
    label: 'Engines · in build-out',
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
  language: 'ruby' | 'rust';
  featured: boolean;
  order: number;
}

export const PROJECTS: Project[] = [
  {
    id: 'emf',
    name: 'emf',
    title: 'emf',
    tagline: 'Typed model for WMF, EMF, and EMF+ metafiles.',
    description:
      'Clean-room Ruby parser that reads Microsoft metafile records into an OOP domain model and serializes back to binary — with an optional Rust native backend.',
    role: 'format-model',
    syntaxes: ['WMF', 'EMF', 'EMF+'],
    packaging: 'hybrid',
    github: 'https://github.com/claricle/emf',
    rubygems: 'https://rubygems.org/gems/emf',
    status: 'released',
    language: 'ruby',
    featured: true,
    order: 1,
  },
  {
    id: 'postscript',
    name: 'postscript',
    title: 'postscript',
    tagline: 'Typed model for PostScript and EPS source.',
    description:
      'Pure-Ruby PS/EPS parser with a typed domain model and serializer. The lower layer of postsvg — independently reusable for any tool that reads, writes, or transforms PostScript.',
    role: 'format-model',
    syntaxes: ['PostScript', 'EPS'],
    packaging: 'pure',
    github: 'https://github.com/claricle/postscript',
    rubygems: 'https://rubygems.org/gems/postscript',
    status: 'released',
    language: 'ruby',
    featured: false,
    order: 2,
  },
  {
    id: 'emfsvg',
    name: 'emfsvg',
    title: 'emfsvg',
    tagline: 'EMF ↔ SVG, both directions, clean-room Ruby.',
    description:
      'Converts between Enhanced Metafile and SVG in both directions. Compatibility is enforced by strict byte comparisons against a pinned corpus — no GPL obligation.',
    role: 'transformer',
    syntaxes: ['EMF', 'SVG'],
    packaging: 'pure',
    github: 'https://github.com/claricle/emfsvg',
    rubygems: 'https://rubygems.org/gems/emfsvg',
    status: 'released',
    language: 'ruby',
    featured: true,
    order: 3,
  },
  {
    id: 'postsvg',
    name: 'postsvg',
    title: 'postsvg',
    tagline: 'PS/EPS ↔ SVG in pure Ruby — no Ghostscript.',
    description:
      'A PostScript and EPS transformer supporting both directions. The same typed Program model is produced whether the source was parsed from PS or built from SVG, so round-trips are trivial.',
    role: 'transformer',
    syntaxes: ['PostScript', 'EPS', 'SVG'],
    packaging: 'pure',
    github: 'https://github.com/claricle/postsvg',
    rubygems: 'https://rubygems.org/gems/postsvg',
    status: 'released',
    language: 'ruby',
    featured: true,
    order: 4,
  },
  {
    id: 'claricle',
    name: 'claricle',
    title: 'claricle',
    tagline: 'The hub: one API and one CLI over the package map.',
    description:
      'The façade and single entry point over the package map: the claricle gem and its command-line tool give one API for detection, inspection, conformance, and conversion, and the claricle hub crate composes the format models through the super-models.',
    role: 'hub',
    syntaxes: ['WMF', 'EMF', 'EMF+', 'PostScript', 'EPS', 'SVG', 'PDF', 'CGM', 'PNG', 'APNG', 'MNG', 'JNG'],
    packaging: 'pure',
    github: 'https://github.com/claricle/claricle',
    rubygems: 'https://rubygems.org/gems/claricle',
    previousName: 'vectory',
    status: 'released',
    language: 'ruby',
    featured: true,
    order: 5,
  },
  {
    id: 'svg_conform',
    name: 'svg_conform',
    title: 'svg_conform',
    tagline: 'SVG conformance: validate, then remediate.',
    description:
      'Profile-based SVG validation with automatic remediation of requirement violations. SVGCheck-compatible diagnostics; the operative profile lives with the consumer.',
    role: 'lens',
    syntaxes: ['SVG'],
    packaging: 'pure',
    github: 'https://github.com/claricle/svg_conform',
    rubygems: 'https://rubygems.org/gems/svg_conform',
    status: 'released',
    language: 'ruby',
    featured: true,
    order: 6,
  },
  {
    id: 'png_conform',
    name: 'png_conform',
    title: 'png_conform',
    tagline: 'PNG validation down to the chunk.',
    description:
      'Pure-Ruby PNG validator: 47 chunk validators across PNG/APNG/MNG/JNG, CRC checks, ordering rules, six profiles, and pngcheck-compatible output.',
    role: 'lens',
    syntaxes: ['PNG', 'APNG', 'MNG', 'JNG'],
    packaging: 'pure',
    github: 'https://github.com/claricle/png_conform',
    rubygems: 'https://rubygems.org/gems/png_conform',
    status: 'released',
    language: 'ruby',
    featured: false,
    order: 7,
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
    order: 8,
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
    order: 9,
  },
  {
    id: 'emf-rs',
    name: 'emf-rs',
    title: 'emf-rs',
    tagline: 'Rust native core for the emf model.',
    description:
      'Rust workspace parsing EMF, EMF+, and WMF — the native core behind the emf gem, matching the Ruby backend on the valid and corrupt fixture corpora.',
    role: 'engine',
    syntaxes: ['WMF', 'EMF', 'EMF+'],
    packaging: 'native',
    github: 'https://github.com/claricle/emf-rs',
    status: 'in-build',
    language: 'rust',
    featured: false,
    order: 10,
  },
  {
    id: 'claricle-svg',
    name: 'claricle-svg',
    title: 'claricle-svg',
    tagline: 'The SVG format model: parse, walk, serialize, project.',
    description:
      'Typed model of Scalable Vector Graphics with an owned serializer, implementing the eikogram ToDrawing and FromDrawing projections. Published on crates.io at 0.1.0 as the first format model of the package map.',
    role: 'format-model',
    syntaxes: ['SVG'],
    packaging: 'native',
    github: 'https://github.com/claricle/vectory-rs',
    crate: 'claricle-svg',
    previousName: 'vectory-rs',
    status: 'released',
    language: 'rust',
    featured: true,
    order: 11,
  },
  {
    id: 'eikogram',
    name: 'eikogram',
    title: 'eikogram',
    tagline: 'The vector super-model: the Eikogram Drawing Model.',
    description:
      'The format-free vector super-model — the Eikogram Drawing Model (EKM): canvas, shapes, paths, paint, text, and clip, with the ToDrawing and FromDrawing projection traits and the shared LossReport. Every vector conversion composes through it; it imports nothing format-specific.',
    role: 'super-model',
    syntaxes: ['WMF', 'EMF', 'EMF+', 'PostScript', 'EPS', 'SVG', 'PDF', 'CGM', 'VIM'],
    packaging: 'native',
    github: 'https://github.com/claricle/vectory-rs',
    crate: 'eikogram',
    previousName: 'vectory-vim',
    status: 'in-build',
    language: 'rust',
    featured: true,
    order: 19,
  },
  {
    id: 'eikopixel',
    name: 'eikopixel',
    title: 'eikopixel',
    tagline: 'The raster super-model: the Eikogram Pixel Model.',
    description:
      'The format-free raster super-model — the Eikogram Pixel Model: pixel surfaces, palettes, colour spaces, and alpha, with the ToSurface and FromSurface projection traits. The raster peer of eikogram; it imports nothing format-specific.',
    role: 'super-model',
    syntaxes: ['PNG', 'APNG', 'MNG', 'JNG'],
    packaging: 'native',
    github: 'https://github.com/eikopixel',
    site: 'https://www.eikopixel.org/',
    crate: 'eikopixel',
    previousName: 'pixel-surface',
    status: 'in-build',
    language: 'rust',
    featured: true,
    order: 20,
  },
  {
    id: 'pdf-rs',
    name: 'pdf-rs',
    title: 'pdf-rs',
    tagline: 'The Rust port of pdfrb, the Arlington-driven PDF library.',
    description:
      'Rust workspace mirroring the pdfrb layers — Source, Model, Serializer — grammar-faithful to the Ruby reference, conforming to the pdf-testsuite oracle manifest.',
    role: 'engine',
    syntaxes: ['PDF'],
    packaging: 'native',
    github: 'https://github.com/claricle/pdf-rs',
    status: 'in-build',
    language: 'rust',
    featured: false,
    order: 12,
  },
  {
    id: 'cgm',
    name: 'cgm',
    title: 'cgm',
    tagline: 'Typed model for CGM, the ISO/IEC 8632 metafile.',
    description:
      'Pure-Ruby reader for the binary encoding of CGM (ISO/IEC 8632-3), the metafile standard underlying the WebCGM profile used for S1000D illustrations. Parses the elements into a typed model and serializes back byte-identically.',
    role: 'format-model',
    syntaxes: ['CGM'],
    packaging: 'pure',
    github: 'https://github.com/claricle/cgm',
    status: 'in-build',
    language: 'ruby',
    featured: false,
    order: 18,
  },
  {
    id: 'cgm-rs',
    name: 'cgm-rs',
    title: 'cgm-rs',
    tagline: 'Rust native core for CGM binary framing and precision.',
    description:
      'Rust engine carrying the ISO/IEC 8632 binary element framing and the precision machinery — the native core behind the cgm gem, conforming to the cgm-testsuite manifest.',
    role: 'engine',
    syntaxes: ['CGM'],
    packaging: 'native',
    github: 'https://github.com/claricle/cgm-rs',
    status: 'in-build',
    language: 'rust',
    featured: false,
    order: 13,
  },
  {
    id: 'pdf-testsuite',
    name: 'pdf-testsuite',
    title: 'pdf-testsuite',
    tagline: 'The shared PDF corpus, gated by the pdfrb oracle.',
    description:
      'Cross-platform, cross-language PDF suite: the ISO 32000-2 Annex H exemplars plus deterministic grammar fixtures, with the pdfrb oracle manifest every implementation must match.',
    role: 'suite',
    syntaxes: ['PDF'],
    packaging: 'pure',
    github: 'https://github.com/claricle/pdf-testsuite',
    status: 'released',
    language: 'ruby',
    featured: false,
    order: 14,
  },
  {
    id: 'emf-testsuite',
    name: 'emf-testsuite',
    title: 'emf-testsuite',
    tagline: 'The shared EMF, WMF, and EMF+ corpus, gated by the emf-rs oracle.',
    description:
      'Cross-platform, cross-language metafile suite: real-world and synthetic fixtures with the emf-rs measured-receipts manifest every implementation must match.',
    role: 'suite',
    syntaxes: ['WMF', 'EMF', 'EMF+'],
    packaging: 'pure',
    github: 'https://github.com/claricle/emf-testsuite',
    status: 'released',
    language: 'ruby',
    featured: false,
    order: 15,
  },
  {
    id: 'cgm-testsuite',
    name: 'cgm-testsuite',
    title: 'cgm-testsuite',
    tagline: 'The shared CGM binary-framing corpus.',
    description:
      'Cross-platform, cross-language CGM suite: byte-exact framing fixtures with element-count expectations every implementation must match.',
    role: 'suite',
    syntaxes: ['CGM'],
    packaging: 'pure',
    github: 'https://github.com/claricle/cgm-testsuite',
    status: 'released',
    language: 'ruby',
    featured: false,
    order: 16,
  },
  {
    id: 'claricle-svg-testsuite',
    name: 'claricle-svg-testsuite',
    title: 'claricle-svg-testsuite',
    tagline: 'The shared SVG corpus, gated by the claricle-svg oracle.',
    description:
      'Cross-platform, cross-language SVG suite: grammar, transform, and structure fixtures with the claricle-svg measured-receipts manifest.',
    role: 'suite',
    syntaxes: ['SVG'],
    packaging: 'pure',
    github: 'https://github.com/claricle/vectory-testsuite',
    previousName: 'vectory-testsuite',
    status: 'released',
    language: 'ruby',
    featured: false,
    order: 17,
  },
];

export const byRole = (role: Role): Project[] =>
  PROJECTS.filter((p) => p.role === role).sort((a, b) => a.order - b.order);

export const presentRoles = (): { role: Role; meta: RoleMeta }[] =>
  ROLE_ORDER.filter((role) => PROJECTS.some((p) => p.role === role)).map(
    (role) => ({ role, meta: ROLE_META[role] })
  );
