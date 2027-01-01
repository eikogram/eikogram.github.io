/**
 * The 2027 roadmap workstreams (from claricle/claricle#202).
 *
 * Every item carries one of three status labels; the vocabulary is closed so
 * the page and the tests agree on what a label means. Shipped items state
 * what exists today, in-progress items state what is being worked on, and
 * planned items state what is not shipped yet.
 */

export type RoadmapStatus = 'shipped' | 'in-progress' | 'planned';

export const ROADMAP_STATUS_ORDER: RoadmapStatus[] = ['shipped', 'in-progress', 'planned'];

export const ROADMAP_STATUS_META: Record<RoadmapStatus, { label: string; description: string }> = {
  shipped: {
    label: 'Shipped',
    description: 'Available in published packages today.',
  },
  'in-progress': {
    label: 'In progress',
    description: 'Work has started; parts may not be published yet.',
  },
  planned: {
    label: 'Planned',
    description: 'Not shipped yet.',
  },
};

export interface RoadmapItem {
  id: string;
  title: string;
  status: RoadmapStatus;
  summary: string;
  now: string[];
  next: string[];
}

export const ROADMAP: RoadmapItem[] = [
  {
    id: 'bidirectional-conversions',
    title: 'Existing bidirectional conversions first',
    status: 'shipped',
    summary:
      'The hub completes the conversion matrix over the formats it models before adding new ones. Every conversion composes through a super-model and returns a LossReport.',
    now: [
      'SVG, EMF, CGM, PDF, PostScript/EPS and WMF convert in every direction through the Eikogram Drawing Model; WMF plays into the model and the eikogram-emf 0.1.2 WMF writer lowers placeable WMF from a drawing.',
      'All fifteen raster formats — PNG, DIB, JPEG, WebP, TIFF, GIF, BMP, AVIF, JPEG XL, HEIC, PSD, PNM, TGA, QOI and DDS — compose through the Eikopixel Surface: every raster format converts to every other and to the vector and QR formats, every vector source rasterises to all fifteen, and every raster format traces to the six vector targets through the eikogram tracing lane.',
      'QR converts to twenty-one targets and accepts twenty-one sources through the Eikomatrix Matrix.',
      '22 formats, 484 ordered pairs: 462 wired conversions and 22 unsupported (the same-format pairs only). On the canonical fixtures 299 wired pairs are faithful, 136 lossy and 27 refused; the ledger is claricle-rs tests/fixtures/conversion-matrix.tsv on main after the 0.4.13 release (crate version 0.4.13; the published claricle 0.4.13 crate carries the earlier 17-format, 289-pair ledger). The published claricle-ffi 0.1.1 (eikogram-svg 0.14.12) wire table carries the 17 formats of claricle 0.4.12.',
    ],
    next: [
      'Same-format pairs stay unsupported; every other pair of the 22 formats is wired, WMF in both directions.',
      'Profile depth remains: extending SVG 2 and WebCGM 2.1 profile coverage, and Visio (VSD/VSDX) as a future vector format.',
      'The eikobar Bar Symbol Model (linear bar codes: Code 128, EAN-13, UPC-A, Code 39 and PDF417) is its own super-model family with eikobar.org and an organization profile; wiring bar codes into the claricle hub matrix is future work.',
    ],
  },
  {
    id: 'raster-codec-parity',
    title: 'Raster codec parity',
    status: 'shipped',
    summary:
      'The raster lane carries fifteen formats through the Eikopixel Surface: PNG, DIB and the twelve published raster codec crates share one codec contract over eikopixel 0.2 with deterministic LossReport codes.',
    now: [
      'eikopixel-png 0.2.2 carries 47 chunk validators across PNG, APNG, MNG and JNG under six profiles, and the eikopixel 0.2.1 super-model defines the Surface and codec contract, straight-alpha blend modes and source-over compositing (ISO 32000-2 / W3C Compositing Level 1), separable resampling with the Photoshop-fitted methods, format capability metadata and eikopixel-cms ICC v2/v4 colour management.',
      'Twelve pure-Rust codec crates 0.1.0 are published on crates.io: eikopixel-jpeg, eikopixel-webp, eikopixel-tiff, eikopixel-gif, eikopixel-bmp, eikopixel-avif (heifer decode, ravif/rav1e encode, lossy), eikopixel-jxl (jxl-oxide decode, jixel encode, lossless distance 0 default), eikopixel-heic (heifer decode and encode, lossy default), eikopixel-pnm (binary P5/P6/PAM), eikopixel-tga (run-length encoded), eikopixel-qoi (lossless) and eikopixel-dds (uncompressed textures), all permissively licensed; eikopixel-psd 0.1.0 adds the Photoshop PSD/PSB model and eikopixel-dib 0.1.1 the DIB model.',
      'The hub matrix on claricle-rs main after 0.4.13 wires all fifteen raster formats (PSD, PNM, TGA, QOI and DDS joined as the 18th–22nd hub formats): vector → raster, raster → vector tracing, raster ↔ raster and QR ↔ raster compose their decode and encode loss reports; the 22-format ledger records 299 faithful, 136 lossy and 27 refused pairs.',
      'WMF is bidirectional: eikogram-emf 0.1.2 plays standard and placeable WMF into the Drawing Model and adds the WMF writer (placeable WMF output with wmf-lower-* loss accounting); the claricle 0.3.12 Ruby WMF handler inspects it, and the published claricle 0.3.15 gem and eikogram-svg 0.14.12 carry the 17-format wire table through claricle-ffi 0.1.1.',
      'The Rust hub conform composes the folded SVG, PDF, CGM and PostScript lenses of eikogram-svg 0.2.4, eikogram-pdf 0.1.5, eikogram-cgm 0.1.2 and eikogram-ps 0.1.7 plus the hub’s PNG and EMF lenses.',
    ],
    next: [
      'APNG, MNG and JNG model and conversion parity beyond the eikopixel-png lens remain future work.',
    ],
  },
  {
    id: 'rendering-fidelity',
    title: 'Rendering fidelity',
    status: 'in-progress',
    summary:
      'Rasterisation is held to the same determinism contract as conversion: pinned fonts and encoders, and a LossReport for every feature the raster does not model.',
    now: [
      'The eikogram rasterisation lane renders vector drawings to PNG and DIB at scale 1.0 with a transparent background (or the ConvertOptions background colour).',
      'eikogram 0.1.5 adds raster fidelity: ClipFromPath clipping via tiny-skia masks, raster pattern fills, hatch fills, and embedded PNG/JPEG image compositing; the corresponding loss entries fire only for unsupported or failed cases.',
      'eikogram 0.1.6 adds linear and radial gradient fills through tiny-skia shaders with ObjectBoundingBox and UserSpaceOnUse units, gradient transforms, spread modes, stop opacity and groups.',
      'eikogram 0.1.7 rasterizes text runs with supplied fonts (rustybuzz shaping and skrifa outlines), with loud loss codes for font substitution, missing glyphs, invalid fonts, unsupported layouts and unavailable outlines.',
      'eikogram 0.1.8 adds the enhanced tracing pipeline (quantisation modes, smoothing, noise removal, sub-pixel edges, curve and shape fitting, centre-line strokes), text layout (UAX #14 + kinsoku breaks, UAX #9 bidi, smart quotes, multi-run paragraphs) and pathops (curve-preserving booleans, offset/outline stroke, simplify, cubic fitting, shape recognition) as opt-in features.',
      'eikopixel 0.2.1 adds the sixteen ISO 32000-2 / W3C straight-alpha blend modes with source-over compositing, Photoshop-fitted separable resampling methods, and eikopixel-cms 0.1.0 adds pure-Rust ICC v2/v4 colour management (built-in profiles, rendering intents, black point compensation, soft proofing) over the Surface.',
      'svgpng renders SVG → PNG with explicit font selection and a pinned PNG encoder, and accepts no filesystem, network or loader input.',
      'Text runs are recorded in the LossReport when no fonts are supplied; with fonts supplied eikogram 0.1.7 rasterizes them and records the remaining text losses loudly.',
    ],
    next: [
      'Text-run rendering remains lossy without supplied fonts; font substitution, missing glyphs and unsupported layouts stay recorded in the LossReport.',
      'Vector drawings do not yet carry a blend-mode paint vocabulary; SVG blend modes and blend modes in the eikogram rasteriser remain future work.',
    ],
  },
  {
    id: 'pdf-engine-gaps',
    title: 'PDF engine gaps',
    status: 'in-progress',
    summary:
      'The PDF lane pairs the Arlington-model-driven Ruby library with a Rust port and a conformance lens that spans archival, print, accessibility and signature profiles.',
    now: [
      'eikogram-pdf 0.8.19 carries the typed model and the in-repo conformance lens with 32 measured profile entries, covering PDF/A in all 11 flavours (a1a, a1b, a2a, a2b, a2u, a3a, a3b, a3u, a4, a4e, a4f), PDF/UA-1 and PDF/UA-2, WTPDF 1.0 (wt1a Accessibility, wt1r Reuse), PDF/X, PDF/VT, PAdES, LTV, PDF 2.0 AF, tagged PDF and structure elements.',
      'The veraPDF 1.30.2 parity harness records 180/180 agreeing verdicts across 12 flavours (1b, 2b, 2u, 3b, 3u, 4, 4e, 4f, ua1, ua2, wt1a, wt1r).',
      'The Rust hub composes the folded PDF lens under the pdfa4, pdfua2 and wtpdf profiles, returning diagnostics-v1 reports.',
      'eikogram-pdf 0.1.5 is published on crates.io and conforms to the shared eikogram-pdf-testsuite oracle; 0.1.4 adds the prepress module (page boxes, trim/bleed marks, registration targets and colour bars, Separation/DeviceN ink colour spaces, overprint and blend-mode ExtGStates, optional-content groups, and the PDF/X-4, PDF/X-1a:2003 and PDF/A-2b writers), and 0.1.5 adds the embedded-file attachments API (add_attachments, EmbeddedFileDescriptor, AfRelationship; real PDF/A-4f attachments).',
    ],
    next: [
      'PDF inspection is bounded in time but not yet in memory; the embedded lens covers a structural subset, so table geometry, glyph-level font checks, marked-content/StructParent mapping and PDF/UA-2 FENote/TOCI details remain outside it.',
      'PDF editing and signing through the conversion pipeline remain roadmap: the lens checks PAdES and LTV signature profiles and the tagged-PDF and PDF/UA-2 requirements without creating or editing PDFs, and the hub conversion output carries no structure tree or archival metadata. The prepress writers cover PDF/X-4, PDF/X-1a:2003 and PDF/A-2b output plus attachments.',
    ],
  },
  {
    id: 'mcp-server',
    title: 'MCP server',
    status: 'shipped',
    summary:
      'A local Model Context Protocol server exposes deterministic conversion and conformance tools to AI agents over stdio, with stable JSON schemas and no ambient network access.',
    now: [
      'The claricle-mcp crate in claricle/claricle-rs is a stdio JSON-RPC 2.0 MCP server with five tools: claricle_formats (the 22-format catalog and the 484-pair supports matrix), claricle_supports, claricle_convert (base64 bytes with a faithful-or-loud LossReport, optional zero-based page selection and optional ConvertOptions JSON: resize, color, tracing, background), claricle_conform (diagnostics-v1 report for the SVG, PDF, CGM, PostScript, PNG and EMF lenses) and claricle_repair (deterministic SVG repair with the safe remediation allowlist).',
      'Client configurations for Claude Code, Claude Desktop, Cursor and Codex are documented in claricle-mcp/README.md and on the quickstarts and MCP clients page; tool errors map to stable kind/class bodies (including invalid_option for ConvertOptions and the C2PA error kinds) and the server loop never stops on bad input.',
      'The server is a local binary built from the claricle-rs workspace (publish = false; no crates.io release) and makes no network calls.',
    ],
    next: [
      'Expose conversion receipts and verify-receipt in the MCP and wasm surfaces, publish packaging recipes for the server binary, and expose the C2PA embed/validate API in the MCP and wasm bindings (it is a Rust library API today).',
    ],
  },
  {
    id: 'verifiable-receipts',
    title: 'Verifiable receipts',
    status: 'shipped',
    summary:
      'A conversion can leave a deterministic, offline-verifiable receipt; release provenance and content credentials continue beyond it.',
    now: [
      'claricle 0.3.10+ writes a deterministic claricle.receipt v1 JSON on convert (and 0.3.13 on repair): source and target format, SHA-256, byte size, lossiness and loss entries, optional caller-supplied issued_at, and an optional Ed25519 signature via OpenSSL.',
      'claricle verify-receipt checks the schema, digest and byte size offline (exit 0 valid / 1 mismatch / 2 bad invocation); Claricle.convert(..., receipt:), Claricle::Receipt.verify and Claricle::Receipt.build expose the same receipt in Ruby.',
      'Correctness receipts, measurements and the reproducible benchmarks page are published from committed data with a provenance sentence beside every figure.',
      'Release provenance ships SHA256SUMS and a Sigstore SLSA provenance bundle for eikogram and eikogram-svg RubyGems releases.',
      'The C2PA lane on claricle-rs main implements embed_c2pa and validate_c2pa: a deterministic, unsigned JUMBF manifest store (c2pa.actions.v2, c2pa.hash.data and claricle.receipt assertions) for PNG (caBX hard binding), JPEG (APP11 JPEG XT hard binding) and PDF (soft-binding comment before startxref), binding an optional conversion receipt by SHA-256 and reporting tampering as Error::C2paHashMismatch; the API is library-only and the MCP and wasm surfaces carry the C2PA error mappings.',
    ],
    next: [
      'SLSA build provenance for crate releases and SBOM publication remain to be added; the C2PA lane carries an unsigned claim signature (no COSE certificate chain) and is not yet exposed through MCP or wasm.',
      'Extend release provenance to every gem and crate release.',
    ],
  },
  {
    id: 'benchmarks',
    title: 'Benchmarks',
    status: 'shipped',
    summary:
      'Performance is defended with reproducible measurements and pinned budgets, published rather than claimed.',
    now: [
      'The SVG parse and serialize benchmark is published with input digests, environment, per-case medians, allocations, peak RSS and ratio-to-budget figures.',
      'Per-profile conformance percentages are published from the lens scripts for SVG, PDF, CGM, EMF, PostScript and PNG.',
      'The comparative benchmark suite publishes dated, reproducible measurements against installed incumbent tools with medians, output digests and determinism on the benchmarks page.',
    ],
    next: [
      'Expand the comparative cases across engines, codecs and runtimes as more bindings ship, with the methodology kept published.',
    ],
  },

  {
    id: 'vectory-retirement',
    title: 'Vectory parity and retirement',
    status: 'shipped',
    summary:
      'Vectory 0.13.7 parity ships in claricle 0.3.14 and eikogram-svg 0.14.11, the migration guide is published, and the legacy repositories are archived after migrating their issues to claricle/claricle.',
    now: [
      'claricle 0.3.14 adds Vectory 0.13.7 parity: Claricle::Publish (EMF/PS/EPS/SVG inputs; html → SVG, print → EPS and PNG; the Vectory receipt schema with conformance verdicts), the claricle publish CLI, PNG render options on convert (--width/--height/--scale/--background/--font/--fallback-font/--font-manifest, with -f/-o aliases), Claricle.image_resize / Claricle::ImageResize and the claricle/asciidoctor extension with the legacy vectory-conformance attribute and vectory-receipt block attribute.',
      'eikogram-svg 0.14.11 ships the renamed Vectory SVG model as the ruby gem plus ten platform gems, including x86_64-linux-musl, aarch64-linux-musl and arm-linux-musl, with the native hub library rebuilt from claricle 0.4.12.',
      'The migration guide (/guide/migrating-from-vectory/, mirroring claricle docs/migration-from-vectory.adoc) maps every Vectory class, error, conversion call, Publish constant, Asciidoctor attribute, CLI option and exit code to its new home.',
      'The parity patch releases claricle 0.3.14 and eikogram-svg 0.14.11 are published; claricle 0.3.14 depends on eikogram-svg ~> 0.14 and installs cleanly on glibc and musl Linux hosts.',
      'The legacy repositories eikogram/vectory-rs-legacy, eikogram/eikogram-emfsvg and eikogram/eikogram-postsvg are archived, and their open issues are migrated to claricle/claricle and closed at the source with evidence (#228–#233).',
    ],
    next: [
      'The vectory gem name stays frozen and its GitHub slug redirects to the active eikogram/eikogram-svg-ruby repository (the renamed eikogram-svg gem); there is no separate repository left to maintain.',
    ],
  },
  {
    id: 'bindings-wasm',
    title: 'Bindings and WASM',
    status: 'in-progress',
    summary:
      'The Rust core reaches other runtimes through thin bindings: Ruby gems and Rust crates today, Python and TypeScript bindings for the hub and the super-models in their own repositories, and the WebAssembly hub as the claricle npm package.',
    now: [
      'Ruby gems (claricle 0.3.15 and the eikogram format-model gems, including eikogram-svg 0.14.12) and Rust crates (claricle 0.4.13, eikogram 0.1.8, eikogram-svg 0.2.4, eikogram-emf 0.1.2, eikogram-pdf 0.1.5, eikogram-ps 0.1.7, claricle-ffi 0.1.1, eikopixel 0.2.1, eikopixel-png 0.2.2, eikopixel-cms 0.1.0, eikopixel-psd 0.1.0 and the twelve eikopixel codec crates 0.1.0) are published.',
      'The published Rust hub 0.4.13 carries the 17-format ledger; claricle-rs main after 0.4.13 carries the 22-format, 484-pair matrix (PSD, PNM, TGA, QOI, DDS, the WMF writer, ConvertOptions and the C2PA lane). The Ruby gem 0.3.15 and claricle-ffi 0.1.1 wire the 17 formats of claricle 0.4.12.',
      'Python bindings are implemented in four repositories with PyO3 abi3-py310 and maturin, PEP 561 stubs checked with mypy --strict and CI, wheels and release workflows: claricle/claricle-py 0.1.0 (hub: formats, supports, the 17-format matrix of its build, convert, convert_page, conform, repair, loss reports and exceptions; 152 tests) and eikomatrix/eikomatrix-py 0.1.0 (Matrix and LossReport; 23 tests) are published on PyPI; eikogram/eikogram-py 0.1.0 (full Drawing Model including gradients; 104 tests) and eikopixel/eikopixel-py 0.1.0 (Surface, palette, ICC and animation; 104 tests) have wheels built and their PyPI upload is pending a PyPI rate limit (HTTP 429).',
      'TypeScript bindings are implemented with wasm-bindgen over vendored wasm builds: the hub is the claricle 0.1.0 npm package (renamed from claricle-wasm; the 17-format matrix of its build, convert, convertPage, supports, formats, conform and repair; smoke 335 passed; built tarball about 4.5 MiB), with eikogram/eikogram-ts 0.1.0 (41 model classes plus the error hierarchy; 77 tests), eikopixel/eikopixel-ts 0.1.0 (103 tests) and eikomatrix/eikomatrix-ts 0.1.0 (35 tests); the claricle-rs main workspace adds convertWithOptions/convertPageWithOptions over the 22-format matrix. All four packages are built and packed; npm publication is pending the owner’s 2FA / manual publish.',
      'The eikobar Bar Symbol Model (linear bar codes: Code 128, EAN-13, UPC-A, Code 39, PDF417) is published as an eikobar organization with the eikobar crate repository, eikobar.org and an organization profile; its bindings are not yet started.',
    ],
    next: [
      'Publish the claricle, eikogram, eikopixel and eikomatrix 0.1.0 npm packages once the owner completes the 2FA / manual publish step, and point references at the renamed claricle package.',
      'Complete the PyPI uploads of eikogram 0.1.0 and eikopixel 0.1.0 once the rate limit clears.',
      'Cut a claricle release carrying the 22-format ledger, ConvertOptions and C2PA lane, and rebuild claricle-ffi and eikogram-svg on it.',
      'Further runtime projections beyond the Python and TypeScript bindings.',
      'eikobar (linear bar codes) bindings and hub integration.',
    ],
  },
  {
    id: 'trust-community-adoption',
    title: 'Trust, community and adoption',
    status: 'in-progress',
    summary:
      'The evidence a security, licence or procurement reviewer asks for, the process a contributor follows, and a dated adoption snapshot are published; the remaining promotion steps are owner-gated.',
    now: [
      'A security and licence FAQ is published at /trust/security/: the offline, in-process security model and its boundaries, the published parser and decompression bounds (including the Ruby hub deadlines and the eikogram-pdf delegate defaults), the SVG DOCTYPE and deterministic repair policy, verifiable Ed25519 receipts, the clean-room no-GPL licence table and the Ribose vulnerability disclosure channel.',
      'A community page is published at /community/: where issues and pull requests go in each organization — claricle, eikogram, eikopixel, eikomatrix and eikobar — the architecture rulings (claricle/claricle#125 and #202), the Ribose CLA and contributor expectations, the maintainer-dispatched release train and the roadmap update process.',
      'A dated adoption snapshot is published in src/data/adoption.json, rendered at /community/#adoption and served at /adoption.json: RubyGems downloads and versions for eight gems, crates.io downloads and versions for seventeen crates, PyPI versions for seven projects, GitHub stars for the four organizations captured at the time and the pending claricle-wasm npm publication, captured from public APIs on 2027-01-01. The npm package has since been renamed claricle (0.1.0, built and packed), and claricle 0.1.0 and eikomatrix 0.1.0 were published on PyPI after the capture; the eikobar organization (Eikobar Bar Symbol Model crate, eikobar.org and the org profile) was stood up after the snapshot and is not included in its counts.',
    ],
    next: [
      'Publish the retirement announcement (claricle/claricle#184), which awaits owner review of the draft text.',
      'Publish the claricle 0.1.0 npm package (renamed from claricle-wasm) and the eikogram, eikopixel and eikomatrix bindings once the owner completes the 2FA / manual publish step.',
      'Refresh the dated adoption snapshot to include the eikobar organization and the releases since 2027-01-01.',
      'Submit the claricle-mcp listing to the MCP registry (owner action).',
      'Publish external case studies (owner action).',
    ],
  },
];

export const getRoadmapItem = (id: string): RoadmapItem => {
  const found = ROADMAP.find((item) => item.id === id);
  if (!found) throw new Error(`Unknown roadmap workstream ${id}`);
  return found;
};
