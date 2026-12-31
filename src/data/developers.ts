/**
 * The developer quickstarts, the in-progress runtimes and the LossReport
 * vocabulary.
 *
 * Every snippet here is taken from a published package's own documentation:
 * the Rust hub crate claricle 0.4.4, the claricle 0.3.11 Ruby gem and its
 * CLI. In-progress runtimes are named as in progress and carry no install
 * snippet, because they are not published yet.
 */

export interface QuickstartLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface Quickstart {
  id: 'rust' | 'ruby' | 'cli';
  name: string;
  runtime: string;
  status: 'published';
  packageName: string;
  version: string;
  install: string;
  language: 'rust' | 'ruby' | 'sh';
  code: string;
  note: string;
  links: QuickstartLink[];
}

export const QUICKSTARTS: Quickstart[] = [
  {
    id: 'rust',
    name: 'Rust',
    runtime: 'Rust crate',
    status: 'published',
    packageName: 'claricle',
    version: '0.4.4',
    install: 'cargo add claricle',
    language: 'rust',
    code: `use claricle::Format;

let input = std::fs::read("diagram.emf")?;
let (svg, report) = claricle::convert(&input, Format::Emf, Format::Svg)?;
if !report.is_faithful() {
    for entry in report.entries() {
        eprintln!("{}: {}", entry.code, entry.detail);
    }
}
std::fs::write("diagram.svg", svg)?;

// Raster → vector tracing is wired for PNG and DIB through eikogram's tracing feature.
let png = std::fs::read("drawing.png")?;
let (traced, report) = claricle::convert(&png, Format::Png, Format::Svg)?;

let pdf = std::fs::read("archival.pdf")?;
let report = claricle::conform(&pdf, Format::Pdf, Some("pdfa4"))?;
println!("{} valid: {}", report.profile.id, report.is_valid());`,
    note: 'claricle 0.4.4 is the Rust hub crate. eikogram 0.1.5 is the underlying drawing super-model: the tracing feature added in eikogram 0.1.4 wires PNG/DIB → SVG/EMF/CGM/PDF/PS through the hub, and the 0.1.5 raster feature adds clip-from-path, pattern and hatch fills and embedded PNG/JPEG image compositing. eikogram-svg, eikogram-emf, eikogram-cgm, eikogram-pdf and eikogram-ps are the format models it composes.',
    links: [
      { label: 'Rust quickstart', href: '/developers/rust/' },
      { label: 'crates.io', href: 'https://crates.io/crates/claricle', external: true },
      { label: 'claricle-rs on GitHub', href: 'https://github.com/claricle/claricle-rs', external: true },
    ],
  },
  {
    id: 'ruby',
    name: 'Ruby',
    runtime: 'Ruby gem',
    status: 'published',
    packageName: 'claricle',
    version: '0.3.11',
    install: 'gem install claricle',
    language: 'ruby',
    code: `require "claricle"

conversion = Claricle.convert("diagram.emf", to: :svg, receipt: "diagram.receipt.json")
conversion.output_path  # => "diagram.svg"
conversion.lossiness    # => "lossless", "lossy" or "unknown"
conversion.loss        # => nil for a Ruby handler, or the hub's entries

verified = Claricle::Receipt.verify(
  File.read("diagram.receipt.json"), File.binread("diagram.svg")
)
verified.valid?  # => true

repaired = Claricle.repair("draft.svg", output: "draft.fixed.svg")
repaired.valid   # => "yes", "suspicious" or "no"
repaired.fixes   # => the deterministic fixes applied

report = Claricle.conformance_report("diagram.svg", profile: :base)
report.valid # => :yes, :no or :suspicious`,
    note: 'The claricle 0.3.11 gem carries the format handlers, the embedded-lens adapters and the native hub lane; verifiable conversion receipts and verify-receipt arrived in 0.3.10, and deterministic SVG repair with remediation hints in 0.3.11. The format models are separate gems: eikogram-svg 0.14.9, eikogram-emf 0.2.7, eikogram-cgm 0.1.4, eikogram-pdf 0.8.19 and eikogram-ps 0.2.9.',
    links: [
      { label: 'Ruby quickstart', href: '/developers/ruby/' },
      { label: 'RubyGems', href: 'https://rubygems.org/gems/claricle', external: true },
      { label: 'claricle on GitHub', href: 'https://github.com/claricle/claricle', external: true },
    ],
  },
  {
    id: 'cli',
    name: 'CLI',
    runtime: 'Command line',
    status: 'published',
    packageName: 'claricle',
    version: '0.3.11',
    install: 'gem install claricle',
    language: 'sh',
    code: `$ claricle formats
$ claricle inspect diagram.emf
$ claricle conform drawing.svg --profile base --json
$ claricle repair draft.svg --output draft.fixed.svg --json
$ claricle conform archival.pdf --profile pdf_a --level a4
$ claricle convert diagram.emf --to svg --output diagram.svg --receipt diagram.receipt.json
$ claricle verify-receipt diagram.receipt.json --output diagram.svg`,
    note: 'Every command accepts --json for a machine-readable result, and the exit codes distinguish a nonconformant file (1), a bad invocation (2), an unsupported operation (3) and an operation failure (4). Repair is deterministic and SVG-only (non-SVG exits 3); verify-receipt checks the receipt schema, SHA-256 and byte size offline, with exit 1 on any mismatch and 2 for a bad invocation.',
    links: [
      { label: 'CLI quickstart', href: '/developers/cli/' },
      { label: 'RubyGems', href: 'https://rubygems.org/gems/claricle', external: true },
    ],
  },
];

export interface InProgressRuntime {
  id: string;
  name: string;
  status: 'in-progress' | 'planned';
  summary: string;
  href: string;
}

/**
 * Runtimes and interfaces that are not published yet. They are listed so a
 * reader knows what is coming, and every entry states its status plainly.
 */
export const IN_PROGRESS_RUNTIMES: InProgressRuntime[] = [
  {
    id: 'python',
    name: 'Python',
    status: 'in-progress',
    summary:
      'Python hub bindings are in progress and are not published yet. The PostScript binding eikogram-ps-py 0.1.2 is published.',
    href: '/roadmap/#bindings-wasm',
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    status: 'in-progress',
    summary:
      'TypeScript hub bindings are in progress and are not published yet; the QR TypeScript binding is in build.',
    href: '/roadmap/#bindings-wasm',
  },
  {
    id: 'wasm',
    name: 'WASM',
    status: 'in-progress',
    summary:
      'claricle-wasm is a wasm-bindgen binding crate in the claricle-rs workspace (convert, supports, formats and conform), with PNG/DIB wasm zlib support fixed by eikopixel-png 0.2.2; its npm package is not yet published.',
    href: '/roadmap/#bindings-wasm',
  },
];

export interface LossExample {
  code: string;
  when: string;
}

/** Loss codes the hub records, from the claricle-rs README. */
export const LOSS_EXAMPLES: LossExample[] = [
  {
    code: 'run-device-paint',
    when: 'PDF output omits device paint, or SVG input carries device-space paint into PostScript.',
  },
  {
    code: 'cgm-lower-draw-field',
    when: 'CGM refuses device-space fields projected from an SVG drawing.',
  },
  {
    code: 'cgm-lower-line-style',
    when: 'An EMF stroke line style lowers into CGM.',
  },
  {
    code: 'shape-approximated',
    when: 'CGM → PDF lowers circles and ellipses to cubic Béziers; QR → PostScript lowers rectangles as paths.',
  },
  {
    code: 'paint-split',
    when: 'EMF → PostScript splits a combined fill/stroke run.',
  },
  {
    code: 'operator-unsupported',
    when: 'PostScript input uses an operator the drawing model does not carry.',
  },
  {
    code: 'color-space-cmyk',
    when: 'PostScript input uses a CMYK colour space.',
  },
  {
    code: 'fill-rule',
    when: 'PostScript input uses a fill rule the drawing model does not carry.',
  },
  {
    code: 'page-multiple',
    when: 'PostScript input defines more than one page.',
  },
  {
    code: 'empty-paint',
    when: 'SVG → PostScript finds paint the PostScript lowering cannot express.',
  },
  {
    code: 'empty-matrix',
    when: 'An EMF drawing does not recover as module shapes for the QR lane.',
  },
  {
    code: 'text',
    when: 'Vector → raster drops text runs; glyph rendering is not modelled.',
  },
  {
    code: 'gradient-fill',
    when: 'Vector → raster drops gradient fills.',
  },
  {
    code: 'image',
    when: 'Vector → raster cannot composite an embedded image (for example a non-finite placement); PNG and JPEG images composite through the eikogram 0.1.5 raster feature.',
  },
  {
    code: 'pattern-fill',
    when: 'Vector → raster cannot render a pattern fill; supported pattern fills render through the eikogram 0.1.5 raster feature.',
  },
  {
    code: 'hatch-fill',
    when: 'Vector → raster cannot render a hatch fill; supported hatch fills render through the eikogram 0.1.5 raster feature.',
  },
  {
    code: 'clip-from-path',
    when: 'Vector → raster cannot apply clip-from-path state; supported clips apply as masks through the eikogram 0.1.5 raster feature.',
  },
  {
    code: 'partial-alpha',
    when: 'Raster → vector tracing records partial-alpha pixels the polygonal trace cannot represent.',
  },
  {
    code: 'color-bands',
    when: 'Raster → vector tracing records more distinct colours than the colour-band threshold.',
  },
  {
    code: 'small-region',
    when: 'Raster → vector tracing records dropped small regions.',
  },
  {
    code: 'polygon-limit',
    when: 'Raster → vector tracing exhausts its contour or polygon budget.',
  },
  {
    code: 'vertex-limit',
    when: 'Raster → vector tracing exhausts its vertex budget.',
  },
  {
    code: 'color-space',
    when: 'Raster → vector tracing records a non-sRGB colour space.',
  },
];
