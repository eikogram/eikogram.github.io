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
      '46 directed conversions are wired in the Rust hub crate claricle 0.4.3 via claricle-ffi, shipped in the eikogram-svg platform gems.',
    ],
    next: [
      'Raster → vector tracing remains unprovided; same-format pairs stay unsupported.',
    ],
  },
  {
    id: 'raster-codec-parity',
    title: 'Raster codec parity',
    status: 'in-progress',
    summary:
      'The raster lane carries PNG and DIB through the Eikopixel Surface, with the PNG/APNG/MNG/JNG lens checking the chunk stream.',
    now: [
      'png ↔ dib and vector → png/dib are wired in the hub.',
      'eikopixel-png carries 47 chunk validators across PNG, APNG, MNG and JNG under six profiles, and its Rust chunk core is published on crates.io as eikopixel-png.',
    ],
    next: [
      'APNG, MNG and JNG model and conversion parity.',
      'More raster codecs and raster → vector tracing.',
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
      'svgpng renders SVG → PNG with explicit font selection and a pinned PNG encoder, and accepts no filesystem, network or loader input.',
      'Text runs, embedded images, pattern and hatch fills and clip-from-path are recorded in the LossReport rather than dropped silently.',
    ],
    next: [
      'Close the recorded rendering gaps: text runs, embedded images, pattern and hatch fills and clipping.',
    ],
  },
  {
    id: 'pdf-engine-sota',
    title: 'PDF engine SOTA',
    status: 'in-progress',
    summary:
      'The PDF lane pairs the Arlington-model-driven Ruby library with a Rust port and a conformance lens that spans archival, print, accessibility and signature profiles.',
    now: [
      'eikogram-pdf 0.8.18 carries the typed model and 25 profile entries, including PDF/A-4, PDF/UA-2 and WTPDF.',
      'The Rust hub composes the folded PDF lens under the pdfa4, pdfua2 and wtpdf profiles, returning diagnostics-v1 reports.',
      'The Rust port is published on crates.io as eikogram-pdf and conforms to the shared eikogram-pdf-testsuite oracle.',
    ],
    next: [
      'PDF engine parity and profile depth continue; PDF inspection is bounded in time but not yet in memory.',
    ],
  },
  {
    id: 'mcp-server',
    title: 'MCP server',
    status: 'planned',
    summary:
      'An MCP server exposes deterministic conversion, inspection and conformance tools to AI agents, with stable JSON schemas and no ambient network access.',
    now: [
      'Not shipped yet. The CLI already returns --json results with typed exit codes, and the libraries are deterministic and offline.',
    ],
    next: [
      'Design the MCP tool surface and versioned JSON schemas.',
      'Add end-to-end tests against a real MCP client and publish usage recipes.',
    ],
  },
  {
    id: 'verifiable-receipts',
    title: 'Verifiable receipts',
    status: 'planned',
    summary:
      'Receipts today are published measurement artifacts with provenance sentences. The roadmap makes a conversion or conformance receipt a signed, offline-verifiable record of the binary, inputs, profile and outputs.',
    now: [
      'Correctness receipts and measurements are published from committed data with a provenance sentence beside each figure.',
      'Release provenance already ships: eikogram and eikogram-svg releases attach SHA256SUMS and a Sigstore provenance bundle with SLSA build provenance.',
    ],
    next: [
      'Sign conversion and conformance receipts and verify them offline.',
      'Extend release provenance to every gem and to crate releases.',
    ],
  },
  {
    id: 'benchmarks',
    title: 'Benchmarks',
    status: 'in-progress',
    summary:
      'Performance is defended with reproducible measurements and pinned budgets, published rather than claimed.',
    now: [
      'The SVG parse/serialize benchmark is published with input digests, environment, per-case medians, allocations, peak RSS and ratio-to-budget figures.',
      'Per-profile conformance percentages are published from the lens scripts for SVG, PDF, CGM, EMF, PostScript and PNG.',
      'The comparative benchmark suite publishes dated, reproducible measurements against installed incumbent tools with medians, output digests and determinism.',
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
      'Ruby gems (claricle 0.3.8 and the eikogram format-model gems) and Rust crates (claricle 0.4.3, eikogram 0.1.4) are published.',
      'eikogram-ps-py 0.1.2 is published for the PostScript model, and the QR engine has Ruby bindings.',
    ],
    next: [
      'Python and TypeScript hub bindings.',
      'claricle-ffi crate publication and the claricle-wasm npm package (not yet published).',
    ],
  },
];

export const getRoadmapItem = (id: string): RoadmapItem => {
  const found = ROADMAP.find((item) => item.id === id);
  if (!found) throw new Error(`Unknown roadmap workstream ${id}`);
  return found;
};
