/**
 * The developer quickstarts, the language bindings and the LossReport
 * vocabulary.
 *
 * Every snippet here is taken from a published package's own documentation:
 * the Rust hub crate claricle 0.4.13 (main after that release wires 22
 * formats), the claricle 0.3.15 Ruby gem and its CLI, eikogram-svg 0.14.12,
 * the Python bindings (claricle 0.1.0 and eikomatrix 0.1.0 on PyPI; eikogram
 * and eikopixel 0.1.0 with wheels built) and the TypeScript bindings (the
 * claricle 0.1.0 npm package, renamed from claricle-wasm, plus eikogram,
 * eikopixel and eikomatrix 0.1.0). Published
 * packages carry their install snippet; packages that are not on a registry
 * yet say so in their own entry and their status note.
 */

/** The developers-section sub-navigation shared by every developer page. */
export const DEVELOPER_SUBNAV: { href: string; label: string }[] = [
  { href: '/developers/', label: 'Overview' },
  { href: '/developers/rust/', label: 'Rust' },
  { href: '/developers/ruby/', label: 'Ruby' },
  { href: '/developers/cli/', label: 'CLI' },
  { href: '/developers/mcp/', label: 'MCP' },
  { href: '/developers/quickstarts/', label: 'Quickstarts' },
  { href: '/developers/loss-report/', label: 'LossReport' },
];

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
    version: '0.4.13',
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

// Raster → vector tracing is wired for every raster format through eikogram's tracing lane.
let png = std::fs::read("drawing.png")?;
let (traced, report) = claricle::convert(&png, Format::Png, Format::Svg)?;

let pdf = std::fs::read("archival.pdf")?;
let report = claricle::conform(&pdf, Format::Pdf, Some("pdfa4"))?;
println!("{} valid: {}", report.profile.id, report.is_valid());`,
    note: 'claricle 0.4.13 is the published Rust hub crate (17 formats, 289 ordered pairs, 256 wired, plus multi-page PDF page selection); claricle-rs main after 0.4.13 carries the 22-format, 484-pair matrix (462 wired: 299 faithful, 136 lossy, 27 refused; only the 22 same-format pairs unsupported), the WMF writer (eikogram-emf 0.1.2), additive ConvertOptions (resize, colour management through eikopixel-cms, tracing presets, raster background) and the C2PA-compatible manifest lane (embed_c2pa/validate_c2pa for PNG, JPEG and PDF). eikogram 0.1.8 is the drawing super-model: the 0.1.4 tracing lane, 0.1.5 raster fills and image compositing, 0.1.6 gradients, 0.1.7 text runs with supplied fonts, and 0.1.8 enhanced tracing, text layout and pathops features. eikogram-svg 0.2.4, eikogram-emf 0.1.2, eikogram-cgm 0.1.2, eikogram-pdf 0.1.5 and eikogram-ps 0.1.7 are the format models it composes; the eikopixel 0.2.1 Surface lane carries PNG, DIB and the twelve published raster codec crates, with blend modes, resampling and ICC colour management through eikopixel-cms.',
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
    version: '0.3.15',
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
report.valid # => :yes, :no or :suspicious

# 0.13.7 parity: publish figures, PNG render options, image resize.
receipt = Claricle::Publish.call("diagram.emf", out_dir: "build/print", targets: [:print])
Claricle.convert("diagram.svg", to: :png, output: "diagram.png",
                 png_options: { width: 1200, background: "#ffffff" })
Claricle.image_resize(svg_node, "logo.png", max_height, max_width)`,
    note: 'The claricle 0.3.15 gem carries the format handlers, the embedded-lens adapters and the native hub lane; verifiable conversion receipts and verify-receipt arrived in 0.3.10, deterministic SVG repair with remediation hints in 0.3.11, the WMF handler in 0.3.12, repair receipts in 0.3.13, the legacy 0.13.7 parity surface — Claricle::Publish, claricle publish, PNG render options on convert, Claricle.image_resize / Claricle::ImageResize and claricle/asciidoctor — in 0.3.14, and the eight raster codec hub formats (JPEG, WebP, TIFF, GIF, BMP, AVIF, JPEG XL and HEIC) as hub-only handlers with pure-Ruby magic detection and the 17-format wire table in 0.3.15. The 22-format matrix (PSD, PNM, TGA, QOI and DDS, the WMF writer and ConvertOptions) is on claricle-rs main after 0.4.13 and not yet in the published gem or claricle-ffi. The format models are separate gems: eikogram-svg 0.14.12 (native hub rebuilt from claricle 0.4.12 through claricle-ffi 0.1.1 with the 17-format wire table), eikogram-emf 0.2.7, eikogram-cgm 0.1.4, eikogram-pdf 0.8.19 and eikogram-ps 0.2.9.',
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
    version: '0.3.15',
    install: 'gem install claricle',
    language: 'sh',
    code: `$ claricle formats
$ claricle inspect diagram.emf
$ claricle conform drawing.svg --profile base --json
$ claricle repair draft.svg --output draft.fixed.svg --json
$ claricle conform archival.pdf --profile pdf_a --level a4
$ claricle convert diagram.emf --to svg --output diagram.svg --receipt diagram.receipt.json
$ claricle convert diagram.svg --to png --output diagram.png --width 1200 --background '#ffffff'
$ claricle publish diagram.emf --targets html,print --out build/diagram
$ claricle verify-receipt diagram.receipt.json --output diagram.svg`,
    note: 'Every command accepts --json for a machine-readable result, and the exit codes distinguish a nonconformant file (1), a bad invocation (2), an unsupported operation (3) and an operation failure (4). Repair is deterministic and SVG-only (non-SVG exits 3); verify-receipt checks the receipt schema, SHA-256 and byte size offline, with exit 1 on any mismatch and 2 for a bad invocation. Since 0.3.14, convert takes the legacy PNG render options (--width/--height/--scale/--background/--font/--fallback-font/--font-manifest) and -f/-o aliases, and publish writes html (SVG) and print (EPS, PNG) targets plus receipt.json, exiting 4 when any output fails conformance. Since 0.3.15, the Ruby detector recognises the eight raster codec formats (JPEG, WebP, TIFF, GIF, BMP, AVIF, JPEG XL and HEIC) by their signatures and converts them through the native hub lane. The 22-format ledger, the WMF writer and ConvertOptions are on claricle-rs main after 0.4.13; the published 0.3.15 gem carries the 17-format wire table.',
    links: [
      { label: 'CLI quickstart', href: '/developers/cli/' },
      { label: 'RubyGems', href: 'https://rubygems.org/gems/claricle', external: true },
    ],
  },
];

export interface BindingPackage {
  name: string;
  version: string;
  registry: 'PyPI' | 'npm';
  status: 'published' | 'pending';
  /** The registry page for a published package, or the repository for a pending one. */
  url: string;
  repo: string;
  statusNote: string;
  note: string;
}

export interface BindingRuntime {
  id: 'python' | 'typescript';
  name: string;
  runtime: string;
  status: 'in-progress' | 'planned';
  /** One-line publication status shown as the card badge. */
  statusLabel: string;
  summary: string;
  install: string;
  language: 'python' | 'ts';
  code: string;
  note: string;
  packages: BindingPackage[];
  links: QuickstartLink[];
  /** Anchor on the quickstarts page for this binding's snippets. */
  href: string;
}

/**
 * The Python and TypeScript bindings for the hub and the three super-models.
 * The workstream is still in progress: some Python packages are published on
 * PyPI and the rest, and every npm package, awaits its registry upload. Each
 * entry states its own status plainly.
 */
export const BINDING_RUNTIMES: BindingRuntime[] = [
  {
    id: 'python',
    name: 'Python',
    runtime: 'PyO3 + maturin bindings',
    status: 'in-progress',
    statusLabel: 'Partially published',
    summary:
      'Python bindings are implemented for the hub and the three super-models with PyO3 abi3-py310 and maturin, PEP 561 stubs, mypy strict checks and CI, wheels and release workflows. claricle 0.1.0 and eikomatrix 0.1.0 are published on PyPI; eikogram 0.1.0 and eikopixel 0.1.0 have wheels built and their PyPI upload is pending a PyPI rate limit (HTTP 429).',
    install: `pip install claricle        # 0.1.0 — hub (published on PyPI)
pip install eikomatrix      # 0.1.0 — Matrix and LossReport (published on PyPI)
# Pending on PyPI — wheels built; upload deferred by a PyPI 429 rate limit:
pip install eikogram        # 0.1.0 — full Drawing Model including gradients
pip install eikopixel       # 0.1.0 — Surface, palette, ICC and animation`,
    language: 'python',
    code: `import claricle

claricle.formats()
# ['svg', 'emf', 'cgm', 'pdf', 'ps', 'wmf', 'png', 'dib', 'jpeg', 'webp', 'tiff',
#  'gif', 'bmp', 'avif', 'jxl', 'heic', 'qr']
claricle.supports("svg", "png")   # True
claricle.supports("svg", "wmf")   # False (wmf is source-only)
claricle.matrix()["svg"]          # every supported target, in canonical order

svg = (b'<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10">'
       b'<rect x="1" y="1" width="4" height="4" fill="#ff0000"/></svg>')
result = claricle.convert(svg, "svg", "emf")
result.bytes     # the converted EMF
result.faithful  # True
result.loss      # []

second = claricle.convert_page(pdf_bytes, "pdf", "svg", page=1)
report = claricle.conform(svg, "svg")
report["valid"]  # True
repaired = claricle.repair(svg, "svg")
repaired.changed # True when a deterministic fix applied`,
    note:
      'The hub binding claricle 0.1.0 covers formats, supports and the 17-format matrix of its build, convert and convert_page for multi-page PDF selection, conform over the Rust lenses, deterministic SVG repair, loss reports and the ClaricleError exception hierarchy (152 tests). eikogram 0.1.0 wraps the full Drawing Model including gradients (104 tests), eikopixel 0.1.0 the Surface, palette, ICC profile and animation (104 tests), and eikomatrix 0.1.0 the Matrix and LossReport (23 tests). All four ship PEP 561 type information (py.typed and __init__.pyi) checked with mypy --strict, and each repository carries CI, wheels and release workflows.',
    packages: [
      {
        name: 'claricle',
        version: '0.1.0',
        registry: 'PyPI',
        status: 'published',
        url: 'https://pypi.org/project/claricle/',
        repo: 'https://github.com/claricle/claricle-py',
        statusNote: 'Published on PyPI',
        note: 'Hub binding: formats, supports, the 17-format matrix of its build, convert, convert_page, conform, repair, loss reports and exceptions; 152 tests',
      },
      {
        name: 'eikomatrix',
        version: '0.1.0',
        registry: 'PyPI',
        status: 'published',
        url: 'https://pypi.org/project/eikomatrix/',
        repo: 'https://github.com/eikomatrix/eikomatrix-py',
        statusNote: 'Published on PyPI',
        note: 'Matrix and LossReport; 23 tests',
      },
      {
        name: 'eikogram',
        version: '0.1.0',
        registry: 'PyPI',
        status: 'pending',
        url: 'https://github.com/eikogram/eikogram-py',
        repo: 'https://github.com/eikogram/eikogram-py',
        statusNote: 'Wheel built; PyPI upload pending a rate limit (HTTP 429)',
        note: 'Full Drawing Model including gradients; 104 tests',
      },
      {
        name: 'eikopixel',
        version: '0.1.0',
        registry: 'PyPI',
        status: 'pending',
        url: 'https://github.com/eikopixel/eikopixel-py',
        repo: 'https://github.com/eikopixel/eikopixel-py',
        statusNote: 'Wheel built; PyPI upload pending a rate limit (HTTP 429)',
        note: 'Surface, palette, ICC and animation; 104 tests',
      },
    ],
    links: [
      { label: 'PyPI: claricle', href: 'https://pypi.org/project/claricle/', external: true },
      { label: 'PyPI: eikomatrix', href: 'https://pypi.org/project/eikomatrix/', external: true },
      { label: 'claricle-py on GitHub', href: 'https://github.com/claricle/claricle-py', external: true },
    ],
    href: '/developers/quickstarts/#python',
  },
  {
    id: 'typescript',
    name: 'TypeScript and WASM',
    runtime: 'wasm-bindgen bindings',
    status: 'in-progress',
    statusLabel: 'Built, not yet published',
    summary:
      'TypeScript bindings are implemented for the hub and the three super-models with wasm-bindgen over vendored wasm builds: the hub npm package claricle 0.1.0 (renamed from claricle-wasm) and eikogram, eikopixel and eikomatrix 0.1.0. All four packages are built and packed, but not published on npm yet: publication is pending the owner’s 2FA / manual publish, and the npm registry does not list them.',
    install: `# Built and packed; none of the four 0.1.0 packages is published on npm yet.
# Publication is pending the owner’s 2FA / manual publish.
npm install claricle      # hub WASM binding, renamed from claricle-wasm
npm install eikogram
npm install eikopixel
npm install eikomatrix`,
    language: 'ts',
    code: `import { convert, convertPage, conform, formats, repair, supports } from "claricle";

formats();              // the 17 hub format names
supports("svg", "png"); // true

const { bytes, loss } = convert(inputBytes, "svg", "png");
// bytes: Uint8Array; loss: { faithful, entries: [{ code, detail }] }

const second = convertPage(pdfBytes, "pdf", "svg", 1);
const report = conform(pdfBytes, "pdf", "pdfa4"); // diagnostics-v1 report
const fixed = repair(svgBytes, "svg");            // { bytes, fixes, changed }`,
    note:
      'The npm package claricle 0.1.0 (renamed from claricle-wasm) is the wasm-bindgen hub binding built from the claricle-rs workspace: the 17-format matrix of its build, convert, convertPage, supports, formats, conform and repair; its Node smoke test passes 335 checks and the built npm pack tarball is about 4.5 MiB. The claricle-rs main workspace after 0.4.13 adds convertWithOptions/convertPageWithOptions (resize, colour, tracing presets and background) over the 22-format matrix. eikogram 0.1.0 wraps the full Drawing Model (41 model classes plus the EikogramError and LossError hierarchy; 77 tests), eikopixel 0.1.0 the Surface, palette, ICC and animation (103 tests), and eikomatrix 0.1.0 the Matrix and LossReport (35 tests); each vendors its wasm build and compiles from TypeScript under strict settings.',
    packages: [
      {
        name: 'claricle',
        version: '0.1.0',
        registry: 'npm',
        status: 'pending',
        url: 'https://github.com/claricle/claricle-rs/tree/main/claricle-wasm',
        repo: 'https://github.com/claricle/claricle-rs',
        statusNote: 'Built and packed; npm publication pending the owner’s 2FA',
        note: 'Hub WASM binding (renamed from claricle-wasm): the 17-format matrix of its build, convert, convertPage, supports, formats, conform and repair; smoke 335 passed; built tarball about 4.5 MiB',
      },
      {
        name: 'eikogram',
        version: '0.1.0',
        registry: 'npm',
        status: 'pending',
        url: 'https://github.com/eikogram/eikogram-ts',
        repo: 'https://github.com/eikogram/eikogram-ts',
        statusNote: 'Built and packed; npm publication pending the owner’s 2FA',
        note: 'Full Drawing Model: 41 model classes plus the error hierarchy; 77 tests',
      },
      {
        name: 'eikopixel',
        version: '0.1.0',
        registry: 'npm',
        status: 'pending',
        url: 'https://github.com/eikopixel/eikopixel-ts',
        repo: 'https://github.com/eikopixel/eikopixel-ts',
        statusNote: 'Built and packed; npm publication pending the owner’s 2FA',
        note: 'Surface, palette, ICC and animation; 103 tests',
      },
      {
        name: 'eikomatrix',
        version: '0.1.0',
        registry: 'npm',
        status: 'pending',
        url: 'https://github.com/eikomatrix/eikomatrix-ts',
        repo: 'https://github.com/eikomatrix/eikomatrix-ts',
        statusNote: 'Built and packed; npm publication pending the owner’s 2FA',
        note: 'Matrix, LossReport and LossEntry; 35 tests',
      },
    ],
    links: [
      { label: 'claricle-rs on GitHub', href: 'https://github.com/claricle/claricle-rs', external: true },
      { label: 'eikogram-ts on GitHub', href: 'https://github.com/eikogram/eikogram-ts', external: true },
      { label: 'eikomatrix-ts on GitHub', href: 'https://github.com/eikomatrix/eikomatrix-ts', external: true },
    ],
    href: '/developers/quickstarts/#typescript',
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
    when: 'Vector → raster has no fonts for the text runs; eikogram 0.1.7 rasterizes text runs when fonts are supplied, and the text loss remains when none are.',
  },
  {
    code: 'font_substitution',
    when: 'A PNG render substitutes a font; claricle convert records the requested and selected family, style, weight, stretch and scalars in the conversion loss list and classifies the conversion lossy.',
  },
  {
    code: 'gradient-fill',
    when: 'Vector → raster cannot paint a gradient fill; gradient fills render through the eikogram 0.1.6 raster feature (current eikogram 0.1.7), and the loss fires only for invalid or unsupported gradients.',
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
    code: 'quiet-zone',
    when: 'SVG → QR finds a drawing the matrix projection does not recover as module shapes on a uniform quiet zone.',
  },
  {
    code: 'module-size',
    when: 'A raster → QR conversion samples a module grid the symbol cannot recover (the canonical non-symbol fixtures refuse with module-size).',
  },
  {
    code: 'lossy_compression',
    when: 'A lossy codec encode or decode records compression loss: every JPEG, AVIF and lossy HEIC pair, and a JPEG XL decode of a VarDCT/XYB frame. JPEG XL’s default distance-0 encode is lossless.',
  },
  {
    code: 'alpha_dropped',
    when: 'A target drops the alpha channel: every JPEG target and a 24-bit BMP target.',
  },
  {
    code: 'chroma_subsampling',
    when: 'A codec subsamples chroma: JPEG (4:2:0) and HEIC (4:2:0/4:2:2), at encode and composed from decode losses.',
  },
  {
    code: 'alpha_binarized',
    when: 'A GIF target reduces alpha to one-bit transparency (for example EMF → GIF and AVIF/HEIC → GIF).',
  },
  {
    code: 'palette_quantisation',
    when: 'A GIF or BMP encoder quantises colours to its palette.',
  },
  {
    code: 'animation_first_frame_only',
    when: 'An animated GIF source decodes its first frame only.',
  },
  {
    code: 'multi_page_first_page_only',
    when: 'A multi-page TIFF source decodes its first page only.',
  },
  {
    code: 'bit_depth_reduced',
    when: 'A 16-bit channel crosses from the eikopixel 0.2 Surface to the 0.1-line projections and is reduced to its 8-bit high byte.',
  },
  {
    code: 'colorspace_converted',
    when: 'A CMYK surface crosses from the eikopixel 0.2 Surface to the 0.1-line projections and is converted to RGB.',
  },
  {
    code: 'metadata_dropped',
    when: 'A codec drops metadata the target cannot carry.',
  },
  {
    code: 'wmf-record-unsupported',
    when: 'WMF playback meets a record the Eikogram Drawing Model cannot express; the stable wmf-* loss codes record unsupported records, escapes, versions, mapping modes, text options and pen styles.',
  },
  {
    code: 'wmf-playback',
    when: 'A whole WMF playback projection fails (a degenerate placeable box or a standard WMF with nothing drawn) and the hub answers Error::Projection.',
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
  {
    code: 'layers_flattened',
    when: 'PSD/PSB input projects its stored merged composite rather than a composited layer stack; every PSD source pair records it.',
  },
  {
    code: 'no_real_merged_data',
    when: 'A PSD/PSB document carries a placeholder merged composite; layer effects dropped on projection record layer_effects_dropped.',
  },
  {
    code: 'wmf-lower-canvas',
    when: 'The WMF writer records what WMF cannot express under the stable wmf-lower-* codes (canvas, coordinate, transform, clip, state, paint, fill, pattern, opacity, stroke, dash, text, image, path, objects).',
  },
  {
    code: 'wmf-write-bounds',
    when: 'A WMF target drawing has a non-finite or non-positive canvas and the writer refuses with Error::Projection.',
  },
  {
    code: 'precision_reduced',
    when: 'A resampled or composited surface is rounded to its output integer levels; layout_converted and range_clamped record an indexed-surface expansion and clamped overshoot.',
  },
  {
    code: 'profile_missing',
    when: 'Colour management through ConvertOptions::color records a missing, invalid or unsupported ICC profile (profile_missing, profile_invalid, profile_unsupported) or palette_expanded.',
  },
  {
    code: 'mip_levels_dropped',
    when: 'A DDS source carries mip levels the surface projection does not carry.',
  },
  {
    code: 'unsupported_colorspace',
    when: 'A PSD colour mode has no surface representation, or eikopixel-psd cannot encode the surface.',
  },
  {
    code: 'interp-warning',
    when: 'The eikogram-ps EPS interpreter skips an operator or feature; each skipped item is reported in Converted::warnings and as an interp-warning loss entry.',
  },
];
