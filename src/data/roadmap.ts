/**
 * The SOTA-2027 roadmap workstreams (from claricle/claricle#202).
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
      'The hub completes the conversion matrix over the formats it already models before adding new ones. Every conversion composes through a super-model and returns a LossReport.',
    now: [
      'SVG, EMF, CGM, PDF and PostScript/EPS convert in every direction through the Eikogram Drawing Model.',
      'Every vector format rasterises to PNG and DIB; PNG ↔ DIB converts through the Eikopixel Surface; QR converts to and from all seven other hub formats through the Eikomatrix Matrix.',
      'PNG and DIB trace to the five vector targets through the eikogram 0.1.4 tracing feature, wired in the Rust hub crate claricle 0.4.4 via claricle-ffi 0.1.0.',
      '56 directed conversions are wired across the eight hub formats, each with a LossReport.',
    ],
    next: [
      'Same-format pairs stay unsupported; WMF remains detect-only with no hub conversion.',
    ],
  },
  {
    id: 'raster-codec-parity',
    title: 'Raster codec parity',
    status: 'in-progress',
    summary:
      'The raster lane carries PNG and DIB through the Eikopixel Surface, with the PNG/APNG/MNG/JNG lens checking the chunk stream, and phase 1 codec crates widen the Surface codecs.',
    now: [
      'png ↔ dib and vector → png/dib are wired in the hub; PNG and DIB also trace back to the vector formats.',
      'eikopixel-png 0.2.2 carries 47 chunk validators across PNG, APNG, MNG and JNG under six profiles, and its zlib allocator fix enables the wasm lane.',
      'Raster codec phase 1: pure-Rust crates eikopixel-jpeg, eikopixel-webp, eikopixel-tiff, eikopixel-gif and eikopixel-bmp (0.1.0, in the eikopixel workspace) decode and encode eikopixel::Surface values with deterministic LossReport codes; hub wiring is pending.',
    ],
    next: [
      'Publish the phase 1 codec crates and wire them into the claricle hub matrix.',
      'APNG, MNG and JNG model and conversion parity; AVIF, JPEG XL (JXL) and HEIC remain future codecs.',
    ],
  },
  {
    id: 'rendering-fidelity',
    title: 'Rendering fidelity',
    status: 'in-progress',
    summary:
      'Rasterisation is held to the same determinism contract as conversion: pinned fonts and encoders, and a LossReport for every feature the raster does not model.',
    now: [
      'The eikogram rasterisation lane renders vector drawings to PNG and DIB at scale 1.0 with a transparent background.',
      'eikogram 0.1.5 adds raster fidelity: ClipFromPath clipping via tiny-skia masks, raster pattern fills, hatch fills, and embedded PNG/JPEG image compositing; the corresponding loss entries fire only for unsupported or failed cases.',
      'svgpng renders SVG → PNG with explicit font selection and a pinned PNG encoder, and accepts no filesystem, network or loader input.',
      'Text runs and gradient fills remain recorded in the LossReport rather than dropped silently.',
    ],
    next: [
      'Text-run rendering and gradient fills remain lossy in the raster lane.',
      'Extend raster fidelity to the remaining features the LossReport still records.',
    ],
  },
  {
    id: 'pdf-engine-sota',
    title: 'PDF engine SOTA',
    status: 'in-progress',
    summary:
      'The PDF lane pairs the Arlington-model-driven Ruby library with a Rust port and a conformance lens that spans archival, print, accessibility and signature profiles.',
    now: [
      'eikogram-pdf 0.8.19 carries the typed model and the in-repo conformance lens with 32 measured profile entries, covering PDF/A in all 11 flavours (a1a, a1b, a2a, a2b, a2u, a3a, a3b, a3u, a4, a4e, a4f), PDF/UA-1 and PDF/UA-2, WTPDF 1.0 (wt1a Accessibility, wt1r Reuse), PDF/X, PDF/VT, PAdES, LTV, PDF 2.0 AF, tagged PDF and structure elements.',
      'The veraPDF 1.30.2 parity harness records 180/180 agreeing verdicts across 12 flavours (1b, 2b, 2u, 3b, 3u, 4, 4e, 4f, ua1, ua2, wt1a, wt1r).',
      'The Rust hub composes the folded PDF lens under the pdfa4, pdfua2 and wtpdf profiles, returning diagnostics-v1 reports.',
      'The Rust port is published on crates.io as eikogram-pdf and conforms to the shared eikogram-pdf-testsuite oracle.',
    ],
    next: [
      'PDF inspection is bounded in time but not yet in memory; the embedded lens covers a structural subset, so table geometry, glyph-level font checks, marked-content/StructParent mapping and PDF/UA-2 FENote/TOCI details remain outside it.',
      'PDF editing and signing remain out of scope: the lens checks PAdES and LTV signatures but does not create them.',
    ],
  },
  {
    id: 'mcp-server',
    title: 'MCP server',
    status: 'shipped',
    summary:
      'A local Model Context Protocol server exposes deterministic conversion and conformance tools to AI agents over stdio, with stable JSON schemas and no ambient network access.',
    now: [
      'The claricle-mcp crate in claricle/claricle-rs is a stdio JSON-RPC 2.0 MCP server with four tools: claricle_formats, claricle_supports, claricle_convert (base64 bytes with a faithful-or-loud LossReport) and claricle_conform (diagnostics-v1 report).',
      'Client configurations for Claude Code, Claude Desktop, Cursor and Codex are documented in claricle-mcp/README.md; tool errors map to stable kind/class bodies and the server loop never stops on bad input.',
      'The server is a local binary built from the claricle-rs workspace (publish = false; no crates.io release) and makes no network calls.',
    ],
    next: [
      'Extend the MCP tool surface to the repair and receipt commands, and publish packaging recipes for the server binary.',
    ],
  },
  {
    id: 'verifiable-receipts',
    title: 'Verifiable receipts',
    status: 'shipped',
    summary:
      'A conversion can leave a deterministic, offline-verifiable receipt; release provenance and content credentials continue beyond it.',
    now: [
      'claricle 0.3.10+ writes a deterministic claricle.receipt v1 JSON on convert: source and target format, SHA-256, byte size, lossiness and loss entries, optional caller-supplied issued_at, and an optional Ed25519 signature via OpenSSL.',
      'claricle verify-receipt checks the schema, digest and byte size offline (exit 0 valid / 1 mismatch / 2 bad invocation); Claricle.convert(..., receipt:), Claricle::Receipt.verify and Claricle::Receipt.build expose the same receipt in Ruby.',
      'Correctness receipts, measurements and the reproducible benchmarks page are published from committed data with a provenance sentence beside every figure.',
      'Release provenance ships SHA256SUMS and a Sigstore SLSA provenance bundle for eikogram and eikogram-svg RubyGems releases.',
    ],
    next: [
      'C2PA content credentials, SLSA build provenance for crate releases and SBOM publication remain to be added.',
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
      'Expand the comparative cases across engines and runtimes as more bindings ship, with the methodology kept published.',
    ],
  },
  {
    id: 'bindings-wasm',
    title: 'Bindings and WASM',
    status: 'in-progress',
    summary:
      'The Rust core reaches other runtimes through thin bindings: Ruby gems today, Python and TypeScript bindings and a WebAssembly package next.',
    now: [
      'Ruby gems (claricle 0.3.11 and the eikogram format-model gems) and Rust crates (claricle 0.4.4, eikogram 0.1.5, claricle-ffi 0.1.0, eikopixel-png 0.2.2) are published.',
      'eikogram-ps-py 0.1.2 is published for the PostScript model, and the QR engine has Ruby bindings.',
      'claricle-wasm is a wasm-bindgen binding crate in the claricle-rs workspace (convert, supports, formats, conform), with its pure-Rust surface tested natively.',
    ],
    next: [
      'Python and TypeScript hub bindings.',
      'Publish claricle-wasm on npm; the crate exists but the npm package is not yet published.',
    ],
  },
];

export const getRoadmapItem = (id: string): RoadmapItem => {
  const found = ROADMAP.find((item) => item.id === id);
  if (!found) throw new Error(`Unknown roadmap workstream ${id}`);
  return found;
};
