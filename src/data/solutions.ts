/**
 * The audience and use-case register of `/solutions/`.
 *
 * Each entry is one audience the hub serves: the problem it faces, what
 * eikogram and claricle provide for it, the formats and guarantees that
 * matter, and a short example the reader can run. The developer audience is
 * served by the dedicated `/developers/` hub and is listed separately as
 * `DEVELOPER_PATH`.
 */

import type { FormatSlug } from './formats';

export interface SolutionProvider {
  title: string;
  body: string;
}

export interface SolutionExample {
  title: string;
  language: 'sh' | 'ruby';
  code: string;
  note: string;
}

export interface SolutionLink {
  label: string;
  href: string;
}

export interface Solution {
  slug: string;
  name: string;
  cardTitle: string;
  cardBlurb: string;
  audience: string;
  problem: string[];
  provides: SolutionProvider[];
  formats: FormatSlug[];
  guarantees: string[];
  example: SolutionExample;
  links: SolutionLink[];
}

export const SOLUTIONS: Solution[] = [
  {
    slug: 'technical-documentation',
    name: 'Technical documentation and S1000D/ATA',
    cardTitle: 'Technical documentation',
    cardBlurb:
      'WebCGM 2.1 ↔ SVG, EMF and EPS legacy pipelines, and Asciidoctor/Metanorma figures.',
    audience:
      'S1000D and ATA publishers, standards bodies, and documentation teams using Metanorma or Asciidoctor.',
    problem: [
      'S1000D and ATA technical publications carry illustrations as WebCGM — the profiled form of ISO/IEC 8632 CGM — while authoring in Metanorma or Asciidoctor produces HTML that needs SVG and print targets that need EPS or PDF. A conversion pipeline therefore has to move the same drawing between WebCGM, SVG, EMF, EPS, PDF and PNG without changing its geometry.',
      'Most pipelines reach for Ghostscript or ImageMagick to do the work. Those tools are copyleft, depend on external interpreters, and give no structured account of what a conversion dropped. A publication pipeline that has to prove a WebCGM 2.1 claim needs the check and the evidence next to the conversion.',
    ],
    provides: [
      {
        title: 'WebCGM 2.1 conformance lens',
        body: 'eikogram-cgm 0.1.4 decodes binary CGM through its 116-element catalogue and checks the WebCGM 2.1 profile (Eikogram::Cgm::Conform) with diagnostics-v1 output.',
      },
      {
        title: 'CGM to SVG and PDF',
        body: 'The hub converts CGM to SVG, EMF, PDF, PS, PNG, DIB and QR; cgm → pdf runs in pure Ruby and the remaining targets run through the Rust hub claricle 0.4.3.',
      },
      {
        title: 'EMF, SVG, PostScript and PDF conversions',
        body: 'claricle 0.3.8 carries the svg ↔ emf and svg ↔ ps/eps transformers, and the Rust hub wires all 46 directed pairs among the eight hub formats, each with a LossReport.',
      },
      {
        title: 'Document pipeline example',
        body: 'The guide follows one EMF figure from an AsciiDoc source into SVG, EPS and PNG, with the published output bytes and the conformance receipts beside them.',
      },
    ],
    formats: ['cgm', 'svg', 'emf', 'ps', 'pdf', 'png'],
    guarantees: [
      'WebCGM 2.1 profile with typed diagnostics.',
      'Metanorma SVG profile and SVG 1.2 RFC profile in the SVG lens.',
      'No Ghostscript or ImageMagick dependency.',
      'Every conversion returns a LossReport.',
    ],
    example: {
      title: 'Validate a WebCGM illustration, then project it to SVG',
      language: 'ruby',
      code: `require "eikogram/cgm"

lens = Eikogram::Cgm.validate_file("drawing.cgm")
lens.valid # => true or false

# Then convert through the hub, with the native hub library loaded:
#   claricle convert drawing.cgm --to svg`,
      note: 'The CGM lens checks the WebCGM 2.1 profile; the SVG output can then be checked against the metanorma-sample or svg_1_2_rfc profile.',
    },
    links: [
      { label: 'The document pipeline guide', href: '/guide/document-pipeline/' },
      { label: 'CGM format', href: '/formats/cgm/' },
      { label: 'SVG format', href: '/formats/svg/' },
      { label: 'Trust and conformance evidence', href: '/trust/' },
    ],
  },
  {
    slug: 'digital-preservation',
    name: 'Digital preservation and archives',
    cardTitle: 'Digital preservation',
    cardBlurb:
      'PDF/A-4, PDF/UA-2, PDF/X, SVG and PNG checks that travel with the bytes.',
    audience: 'Archives, libraries and repositories that ingest and audit PDF, SVG and PNG files.',
    problem: [
      'An archive ingests PDF/A, PDF/UA-2, PDF/X, SVG and PNG files and has to establish that each file conforms to the profile it claims, on the day it arrives and again when the archive is audited. A viewer that opens a file proves only that the viewer is tolerant; it says nothing about conformance.',
      'Preservation systems also run offline and for decades. A conversion or validation tool that calls a network service, depends on a copyleft interpreter or changes its output between runs cannot be part of that pipeline.',
    ],
    provides: [
      {
        title: 'PDF lens with 25 profile entries',
        body: 'eikogram-pdf 0.8.18 checks PDF/A-1 through PDF/A-4 (with the deep check), PDF/UA-1, PDF/UA-2-deep, PDF/UA-tagging-deep, PDF/X, PDF/VT, PAdES, LTV, PDF 2.0 AF, tagged PDF and structure elements, returning a diagnostics-v1 report with requirement identifiers.',
      },
      {
        title: 'SVG and PNG lenses',
        body: 'The SVG lens runs eight profiles, including SVG 1.1 Full static, SVG 1.2 RFC and the opt-in SVG 2 secure-static profile; eikopixel-png checks 47 chunk validators across PNG, APNG, MNG and JNG under six profiles including archive.',
      },
      {
        title: 'Published evidence',
        body: 'The measurements page publishes per-profile conformance percentages generated by the lens scripts, and the receipts page publishes corpus figures and fuzz targets with a provenance sentence beside each figure.',
      },
      {
        title: 'Deterministic and offline',
        body: 'Every conversion and lens runs locally from permissive-licence packages, with no network call and no external interpreter.',
      },
    ],
    formats: ['pdf', 'svg', 'png', 'dib', 'cgm', 'emf', 'ps'],
    guarantees: [
      '25 PDF profile entries, 8 SVG profiles and 6 PNG profiles.',
      'Diagnostics-v1 reports with stable requirement identifiers.',
      'Offline operation from permissive-licence packages.',
      'Published measurements and receipts beside the claims.',
    ],
    example: {
      title: 'Check an archival PDF and a PNG against their profiles',
      language: 'sh',
      code: `claricle conform archival.pdf --profile pdf_a --level a4
claricle conform archival.pdf --profile pdf_ua --json
eikopixel-png check figure.png`,
      note: 'The measurements page shows the per-profile conformance coverage these lenses declare; the receipts page shows the corpus runs.',
    },
    links: [
      { label: 'Measurements', href: '/measurements/' },
      { label: 'Receipts', href: '/receipts/' },
      { label: 'PDF format', href: '/formats/pdf/' },
      { label: 'PNG format', href: '/formats/png/' },
      { label: 'Trust', href: '/trust/' },
    ],
  },
  {
    slug: 'accessibility',
    name: 'Accessibility and compliance',
    cardTitle: 'Accessibility and compliance',
    cardBlurb:
      'PDF/UA-1, PDF/UA-2, tagged PDF and WTPDF checks in the same library that converts.',
    audience: 'Teams publishing accessible PDF under PDF/UA and Well-Tagged PDF requirements.',
    problem: [
      'Accessibility mandates require a PDF to carry a correct structure tree, marked content and tagging metadata. A file that renders correctly can still fail PDF/UA-2 or Well-Tagged PDF (WTPDF) because its tags, structure elements or language metadata are wrong.',
      'Teams usually discover this after publication, when a separate validator rejects the file. Checking the profile in the same pipeline that produced the document catches the failure at the boundary where it can be fixed.',
    ],
    provides: [
      {
        title: 'PDF accessibility profiles',
        body: 'The eikogram-pdf lens includes PDF/UA-1 (pdf_ua), PDF/UA-2-deep, PDF/UA-tagging-deep, tagged PDF (tagged_pdf) and structure elements, alongside the structural checks they depend on.',
      },
      {
        title: 'WTPDF and PDF/UA-2 in the Rust hub',
        body: 'The Rust hub crate claricle 0.4.3 composes the folded PDF lens under the pdfua2 and wtpdf profiles, with structural as the default, returning the diagnostics-v1 report model shared with the Ruby gems.',
      },
      {
        title: 'No fake pass',
        body: 'A format without a conformance lens answers unsupported; the hub never returns a passing verdict for a check it did not run.',
      },
      {
        title: 'One interface for archival and accessibility',
        body: 'The same lens covers PDF/A and PDF/X, so an archival and an accessibility review of one document run through one interface.',
      },
    ],
    formats: ['pdf', 'svg'],
    guarantees: [
      'PDF/UA-1, PDF/UA-2-deep, PDF/UA-tagging-deep, tagged PDF and structure elements.',
      'WTPDF and PDF/UA-2 profiles in the Rust hub.',
      'Diagnostics-v1 with requirement identifiers and object paths.',
      'No fake pass for formats without a lens.',
    ],
    example: {
      title: 'Run the PDF/UA profile from the CLI',
      language: 'sh',
      code: `claricle conform report.pdf --profile pdf_ua
claricle conform report.pdf --profile pdf_ua --json`,
      note: 'In Rust, claricle::conform(&bytes, Format::Pdf, Some("pdfua2")) returns the diagnostics-v1 report.',
    },
    links: [
      { label: 'PDF format', href: '/formats/pdf/' },
      { label: 'Rust quickstart', href: '/developers/rust/' },
      { label: 'Trust', href: '/trust/' },
    ],
  },
  {
    slug: 'print-engineering',
    name: 'Print and engineering pipelines',
    cardTitle: 'Print and engineering',
    cardBlurb:
      'EMF, PostScript, EPS and PDF conversions with a loss report on every call.',
    audience: 'Engineering teams converting metafiles and PostScript for print and publication.',
    problem: [
      'Engineering drawings arrive as EMF, WMF, PostScript or EPS, and print workflows need PDF or EPS. The conversion is rarely lossless: fonts, stroke styles, colour spaces and page structure do not all survive the trip, and a converter that drops them silently produces a file that looks plausible and is wrong.',
      'Legacy pipelines depend on Ghostscript or platform-specific converters. Those tools are hard to pin, hard to run on every platform, and give no machine-readable account of what the conversion changed.',
    ],
    provides: [
      {
        title: 'Five vector formats in every direction',
        body: 'SVG, EMF, CGM, PDF and PS (PostScript and EPS) convert in every direction through the Eikogram Drawing Model, and each vector format rasterises to PNG and DIB.',
      },
      {
        title: 'Faithful-or-loud LossReport',
        body: 'Every hub conversion returns a LossReport: faithful when nothing was lost, otherwise a list of stable codes and details such as shape-approximated, cgm-lower-line-style, paint-split and operator-unsupported.',
      },
      {
        title: 'EMF and PostScript lenses',
        body: 'eikogram-emf checks the strict and tolerant metafile profiles; eikogram-ps checks PostScript language levels 1, 2 and 3. Both are embedded in their format-model gems.',
      },
      {
        title: 'No external interpreter',
        body: 'The PostScript transformer parses and writes PostScript from the specification; it does not execute PostScript or shell out to Ghostscript.',
      },
    ],
    formats: ['emf', 'ps', 'pdf', 'cgm', 'svg', 'png'],
    guarantees: [
      'Faithful-or-loud LossReport on every conversion.',
      'EMF strict/tolerant and PostScript level 1–3 lenses.',
      'No Ghostscript, no external interpreter.',
      'Deterministic output from pinned encoders.',
    ],
    example: {
      title: 'Inspect and convert an EMF drawing, reading the loss report',
      language: 'sh',
      code: `claricle inspect drawing.emf
claricle convert drawing.emf --to pdf --output drawing.pdf --json`,
      note: 'The JSON result carries the hub LossReport: an empty list means faithful, and each entry carries a code and a detail.',
    },
    links: [
      { label: 'EMF format', href: '/formats/emf/' },
      { label: 'PS format', href: '/formats/ps/' },
      { label: 'PDF format', href: '/formats/pdf/' },
      { label: 'How the LossReport works', href: '/developers/loss-report/' },
    ],
  },
  {
    slug: 'ai-agents',
    name: 'AI and agent pipelines',
    cardTitle: 'AI and agent pipelines',
    cardBlurb:
      'Deterministic convert and conform tools with JSON diagnostics for generated SVG and PDF.',
    audience: 'Agent builders and AI pipeline authors who generate or validate drawings and documents.',
    problem: [
      'Agents generate SVG and PDF files, call converters and need to check what they produced before trusting it. A generator that renders a preview has not shown that the SVG is well formed or conforms to a profile, and an agent needs a machine-readable verdict rather than an image it cannot inspect.',
      'Agent tools also need deterministic behaviour, bounded parsers for hostile or malformed input and no dependency on GPL interpreters. The MCP server that will expose eikogram tools to agents is on the roadmap; the CLI and libraries that do the work are published today.',
    ],
    provides: [
      {
        title: 'Deterministic CLI with JSON output',
        body: 'claricle convert and claricle conform return typed exit codes and --json output; conversion results carry the lossiness verdict and LossReport entries, and conformance reports carry diagnostics-v1 diagnostics.',
      },
      {
        title: 'Validation for generated files',
        body: 'Generated SVG can be checked against eight profiles including base and no_external_css; generated PDF against 25 entries including PDF/A, PDF/UA and WTPDF; generated PNG down to the chunk.',
      },
      {
        title: 'A memory-safe core',
        body: 'The parsers are Rust and clean-room, covered by fuzz targets with a contract of no panics, typed errors only and bounded memory; conversions never call an external interpreter.',
      },
      {
        title: 'Roadmap for agents',
        body: 'An MCP server over stdio and HTTP, and a claricle-wasm package for browser and edge runtimes, are workstreams in progress and are not yet published.',
      },
    ],
    formats: ['svg', 'pdf', 'png', 'cgm', 'emf', 'ps', 'qr', 'dib'],
    guarantees: [
      'JSON conversion and conformance results with typed exit codes.',
      'Deterministic conversion output.',
      'Fuzzed, bounded parsers.',
      'MCP server and WASM package clearly marked as roadmap work.',
    ],
    example: {
      title: 'Convert a generated SVG and check it against the base profile',
      language: 'sh',
      code: `claricle convert draft.svg --to png --output preview.png --json
claricle conform draft.svg --profile base --json`,
      note: 'The MCP server and claricle-wasm are not yet published; the roadmap tracks both workstreams.',
    },
    links: [
      { label: 'SVG format', href: '/formats/svg/' },
      { label: 'PDF format', href: '/formats/pdf/' },
      { label: 'CLI quickstart', href: '/developers/cli/' },
      { label: 'Roadmap: MCP server', href: '/roadmap/#mcp-server' },
      { label: 'Roadmap: bindings and WASM', href: '/roadmap/#bindings-wasm' },
    ],
  },
  {
    slug: 'security-offline',
    name: 'Security and offline/air-gapped deployments',
    cardTitle: 'Security and air-gapped',
    cardBlurb:
      'Permissive clean-room stack, no interpreters, fuzzed parsers and signed release provenance.',
    audience: 'Security reviewers, regulated networks and air-gapped build environments.',
    problem: [
      'Regulated networks and air-gapped repositories cannot fetch binaries at run time, run external interpreters or accept copyleft toolchains. A converter that invokes Ghostscript or ImageMagick fails procurement on the licence alone, before the security review begins.',
      'Hostile input is the other half of the problem: a parser fed a crafted CGM, EMF or PostScript file must fail with a typed error rather than panic, allocate without bound or execute embedded content.',
    ],
    provides: [
      {
        title: 'Permissive clean-room stack',
        body: 'The packages carry permissive licences (BSD-2-Clause, Apache-2.0 and MIT) and are implemented from the format specifications — no GPL or AGPL component, no Ghostscript, no ImageMagick and no external interpreter.',
      },
      {
        title: 'Fuzzed parsers',
        body: 'Fuzz targets cover emf-rs record parsing, the eikogram-ps parser, the claricle PostScript transformer, the eikogram-svg conformance lens and eikopixel-png chunk walking, under a contract of no panics, typed errors only and bounded memory.',
      },
      {
        title: 'Offline deterministic operation',
        body: 'Every library, the CLI and the lenses run from local files; the svgpng renderer accepts no filesystem, network or loader input and pins its fonts and PNG encoder.',
      },
      {
        title: 'Signed release provenance',
        body: 'Releases of eikogram and eikogram-svg attach a SHA256SUMS manifest and a Sigstore provenance bundle with SLSA build provenance; an unattested build does not reach RubyGems, and script/verify_release_provenance verifies the manifest, the exact asset set and the attestation signer.',
      },
    ],
    formats: ['svg', 'pdf', 'emf', 'cgm', 'ps', 'png', 'dib', 'qr'],
    guarantees: [
      'No GPL, no Ghostscript, no external interpreter.',
      'No panics, typed errors only, bounded memory under fuzzing.',
      'Offline operation from local packages.',
      'SHA256SUMS and Sigstore SLSA provenance on releases.',
    ],
    example: {
      title: 'Check an SVG against the security-focused profile',
      language: 'sh',
      code: `claricle conform drawing.svg --profile no_external_css --json`,
      note: 'The no_external_css profile disallows external CSS references; the trust page records the fuzzing, licence and provenance evidence.',
    },
    links: [
      { label: 'Trust', href: '/trust/' },
      { label: 'SVG format', href: '/formats/svg/' },
      { label: 'Compare', href: '/compare/' },
    ],
  },
];

export const solutionHref = (slug: string): string => `/solutions/${slug}/`;

export const getSolution = (slug: string): Solution => {
  const found = SOLUTIONS.find((solution) => solution.slug === slug);
  if (!found) throw new Error(`Unknown solution ${slug}`);
  return found;
};

export interface DeveloperPath {
  name: string;
  cardTitle: string;
  cardBlurb: string;
  href: string;
}

/** The seventh audience — Developers and SDKs — served by `/developers/`. */
export const DEVELOPER_PATH: DeveloperPath = {
  name: 'Developers and SDKs',
  cardTitle: 'Developers and SDKs',
  cardBlurb: 'Rust, Ruby and CLI quickstarts, the LossReport, and the WASM and Python roadmap.',
  href: '/developers/',
};
