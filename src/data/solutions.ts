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

export interface SolutionIntegration {
  title: string;
  intro: string;
  steps: { title: string; body: string }[];
  boundary: string;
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
  integration?: SolutionIntegration;
  links: SolutionLink[];
}

export const SOLUTIONS: Solution[] = [
  {
    slug: 'technical-documentation',
    name: 'Technical documentation and S1000D/ATA',
    cardTitle: 'Technical documentation',
    cardBlurb:
      'WebCGM 2.1 ↔ SVG, EMF and EPS legacy pipelines, Asciidoctor/Metanorma figures, and receipts that travel with each output.',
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
        body: 'The hub converts CGM to twenty-one targets — every other hub format, WMF included — and cgm → pdf runs in pure Ruby while the remaining targets run through the claricle-rs main hub after 0.4.13 (the published claricle 0.4.13 crate carries the 17-format ledger). CGM inspect and conform are registered in the claricle 0.3.15 Ruby CLI.',
      },
      {
        title: 'EMF, SVG, PostScript and PDF conversions',
        body: 'claricle 0.3.15 carries the svg ↔ emf and svg ↔ ps/eps transformers, the WMF handler, the eight raster codec hub-only handlers with Ruby magic detection, and the legacy 0.13.7 parity surface (Claricle::Publish, PNG render options, Claricle.image_resize and the Asciidoctor extension). The Rust hub on claricle-rs main after 0.4.13 wires 462 directed pairs among the twenty-two hub formats (484 ordered pairs, only the 22 same-format pairs unsupported) — including raster-to-vector tracing of the fifteen raster formats, the twelve raster codec crates, the WMF writer, additive ConvertOptions (resize, colour management, tracing presets, background) and the C2PA manifest lane — each with a LossReport.',
      },
      {
        title: 'Verifiable conversion receipts',
        body: 'claricle 0.3.10+ writes a deterministic claricle.receipt v1 JSON on convert — source and target SHA-256 and byte size, lossiness and loss entries, optional issued_at, optional Ed25519 signature — and claricle verify-receipt checks it offline. Receipts are written only after the conversion succeeds and the source file is never modified.',
      },
      {
        title: 'Document pipeline example',
        body: 'The guide follows one EMF figure from an AsciiDoc source into SVG, EPS and PNG, with the published output bytes and the conformance receipts beside them.',
      },
    ],
    formats: ['cgm', 'svg', 'emf', 'ps', 'pdf', 'png', 'wmf', 'jpeg'],
    guarantees: [
      'WebCGM 2.1 profile with typed diagnostics.',
      'Metanorma SVG profile and SVG 1.2 RFC profile in the SVG lens.',
      'No Ghostscript or ImageMagick dependency.',
      'Every conversion returns a LossReport.',
      'Verifiable conversion receipts with optional Ed25519 signatures, verified offline.',
    ],
    example: {
      title: 'Validate a WebCGM illustration, then project it to SVG with a receipt',
      language: 'ruby',
      code: `require "eikogram/cgm"

lens = Eikogram::Cgm.validate_file("drawing.cgm")
lens.valid # => true or false

# Then convert through the hub, with the native hub library loaded:
#   claricle convert drawing.cgm --to svg --output drawing.svg --receipt drawing.receipt.json
#   claricle verify-receipt drawing.receipt.json --output drawing.svg`,
      note: 'The CGM lens checks the WebCGM 2.1 profile; the SVG output can then be checked against the metanorma-sample or svg_1_2_rfc profile, and its conversion receipt verified offline.',
    },
    integration: {
      title: 'Integration: a receipt-backed figure pipeline',
      intro:
        'A publication pipeline that accepts legacy EMF and CGM artwork can carry evidence with every emitted figure: the conversion receipt proves which bytes went in and out, and the conformance lens records the profile verdict.',
      steps: [
        {
          title: 'Convert with a receipt',
          body: 'Run claricle convert figure.emf --to svg --output figure.svg --receipt figure.receipt.json (and repeat for EPS, PDF or PNG). The receipt records the source and target format, SHA-256 digest and byte size, lossiness verdict and loss entries. Pass --issued-at with an ISO 8601 offset timestamp when the publication record needs a time; nothing else reads the clock.',
        },
        {
          title: 'Check conformance separately',
          body: 'Run claricle conform figure.svg --profile base --json. Conformance issues carry an optional remediation hint when a safe deterministic fix exists; the verdict is independent of the conversion receipt, which records lossiness rather than conformance.',
        },
        {
          title: 'Repair only what is safe',
          body: 'When a generated SVG fails structural checks, claricle repair figure.svg --output figure.fixed.svg --json applies only the XML well-formedness pre-pass and allowlisted eikogram-svg remediations, re-validates, and writes output only when no errors remain. Non-SVG formats answer unsupported (exit 3).',
        },
        {
          title: 'Verify offline and sign',
          body: 'claricle verify-receipt figure.receipt.json --output figure.svg recomputes the digest and byte size and checks the target format. For an auditable release, sign the receipt with --sign-key FILE (Ed25519 via OpenSSL) and verify with --verify-key FILE; exit 0 means valid, 1 mismatch and 2 bad invocation.',
        },
      ],
      boundary:
        'A receipt is not a conformance certificate and does not validate the surrounding document. Keep the lens report and the receipt side by side: the receipt identifies bytes and records losses, while the lens states the profile verdict.',
    },
    links: [
      { label: 'The document pipeline guide', href: '/guide/document-pipeline/' },
      { label: 'Verifiable conversion receipts guide', href: '/guide/conversion-receipts/' },
      { label: 'WebCGM for S1000D/ATA guide', href: '/guide/webcgm-s1000d-ata/' },
      { label: 'Metanorma and Asciidoctor figure pipeline', href: '/guide/metanorma-figure-pipeline/' },
      { label: 'Migrating from Ghostscript', href: '/guide/migrating-from-ghostscript/' },
      { label: 'CGM format', href: '/formats/cgm/' },
      { label: 'SVG format', href: '/formats/svg/' },
      { label: 'Trust and conformance evidence', href: '/trust/#verifiable-receipts' },
    ],
  },
  {
    slug: 'digital-preservation',
    name: 'Digital preservation and archives',
    cardTitle: 'Digital preservation',
    cardBlurb:
      'PDF/A all 11 flavours, PDF/UA-2, WTPDF, PDF/X, SVG and PNG checks that travel with the bytes.',
    audience: 'Archives, libraries and repositories that ingest and audit PDF, SVG and PNG files.',
    problem: [
      'An archive ingests PDF/A, PDF/UA-2, PDF/X, SVG and PNG files and has to establish that each file conforms to the profile it claims, on the day it arrives and again when the archive is audited. A viewer that opens a file proves only that the viewer is tolerant; it says nothing about conformance.',
      'Preservation systems also run offline and for decades. A conversion or validation tool that calls a network service, depends on a copyleft interpreter or changes its output between runs cannot be part of that pipeline.',
    ],
    provides: [
      {
        title: 'PDF lens with 32 measured profile entries',
        body: 'eikogram-pdf 0.8.19 checks PDF/A in all 11 flavours (a1a, a1b, a2a, a2b, a2u, a3a, a3b, a3u, a4, a4e, a4f), PDF/UA-1 and PDF/UA-2, WTPDF 1.0 (wt1a Accessibility, wt1r Reuse), PDF/X-1a, X-3, X-4 and X-6, PDF/VT-1 and VT-2, PAdES B-B, B-T, B-LT and B-LTA, LTV, PDF 2.0 AF, tagged PDF and structure elements, plus the deep checks. It returns diagnostics-v1 reports with requirement identifiers; its veraPDF 1.30.2 parity harness records 180/180 agreeing verdicts across 12 flavours.',
      },
      {
        title: 'SVG and PNG lenses',
        body: 'The SVG lens runs eight profiles, including SVG 1.1 Full static, SVG 1.2 RFC and the opt-in SVG 2 secure-static profile; eikopixel-png 0.2.3 checks 47 chunk validators across PNG, APNG, MNG and JNG under six profiles including archive.',
      },
      {
        title: 'Published evidence',
        body: 'The measurements page publishes 52 per-profile conformance rows generated by the lens scripts for SVG, PDF, CGM, EMF, PostScript and PNG, plus the conversion matrix coverage ledger (22 formats, 484 ordered pairs, 462 wired: 299 faithful, 136 lossy and 27 refused on the canonical fixtures); the receipts page publishes corpus figures and fuzz targets with a provenance sentence beside each figure; the benchmarks page publishes dated comparative measurements.',
      },
      {
        title: 'Deterministic, offline and verifiable',
        body: 'Every conversion and lens runs locally from permissive-licence packages, with no network call and no external interpreter. Conversion receipts are deterministic claricle.receipt v1 JSON, checked offline by claricle verify-receipt and optionally Ed25519-signed.',
      },
    ],
    formats: ['pdf', 'svg', 'png', 'dib', 'cgm', 'emf', 'ps', 'jpeg', 'tiff', 'webp'],
    guarantees: [
      '32 PDF profile entries, 8 SVG profiles and 6 PNG profiles — 52 measured conformance rows.',
      'veraPDF 1.30.2 parity: 180/180 verdicts agree across 12 flavours.',
      'Diagnostics-v1 reports with stable requirement identifiers.',
      'Offline operation from permissive-licence packages.',
      'Published measurements, receipts and benchmarks beside the claims.',
    ],
    example: {
      title: 'Check an archival PDF and a PNG against their profiles',
      language: 'sh',
      code: `claricle conform archival.pdf --profile pdf_a --level a4
claricle conform archival.pdf --profile pdf_ua --json
eikopixel validate figure.png --profile archive --json`,
      note: 'The measurements page shows the per-profile conformance coverage these lenses declare; the receipts page shows the corpus runs. The eikogram-pdf 0.8.19 lens adds the a2u, a3u, a4e and a4f PDF/A levels and the PDF/UA-2 and WTPDF profiles through Eikogram::Pdf.validate.',
    },
    links: [
      { label: 'Measurements', href: '/measurements/' },
      { label: 'Receipts', href: '/receipts/' },
      { label: 'Benchmarks', href: '/benchmarks/' },
      { label: 'PDF/A-4, PDF/UA-2 and WTPDF guide', href: '/guide/pdf-a4-ua2-wtpdf/' },
      { label: 'Clean-room, no-GPL conversion', href: '/guide/clean-room-no-gpl/' },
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
      'PDF/UA-1, PDF/UA-2, WTPDF 1.0 and tagged PDF checks in the same library that converts, with veraPDF parity evidence.',
    audience: 'Teams publishing accessible PDF under PDF/UA and Well-Tagged PDF requirements.',
    problem: [
      'Accessibility mandates require a PDF to carry a correct structure tree, marked content and tagging metadata. A file that renders correctly can still fail PDF/UA-2 or Well-Tagged PDF (WTPDF) because its tags, structure elements or language metadata are wrong.',
      'Teams usually discover this after publication, when a separate validator rejects the file. Checking the profile in the same pipeline that produced the document catches the failure at the boundary where it can be fixed.',
    ],
    provides: [
      {
        title: 'PDF accessibility profiles',
        body: 'The eikogram-pdf 0.8.19 lens includes PDF/UA-1 (profile :pdf_ua, default level :ua1), PDF/UA-2 (:pdf_ua, level :ua2), WTPDF 1.0 Accessibility (:wtpdf, level :wt1a) and WTPDF 1.0 Reuse (:wtpdf, level :wt1r), alongside PDF/UA-2-deep, PDF/UA-tagging-deep, tagged PDF (tagged_pdf) and structure elements. Reports are diagnostics-v1 with requirement identifiers and object paths.',
      },
      {
        title: 'WTPDF and PDF/UA-2 in the Rust hub',
        body: 'The Rust hub crate claricle (main after 0.4.13; Cargo.toml 0.4.13) composes the folded PDF lens under the pdfua2 and wtpdf profiles, with structural as the default, returning the diagnostics-v1 report model shared with the Ruby gems.',
      },
      {
        title: 'veraPDF parity evidence',
        body: 'The eikogram-pdf 0.8.19 veraPDF 1.30.2 parity harness records 180/180 agreeing pass/fail verdicts across 12 flavours: 1b, 2b, 2u, 3b, 3u, 4, 4e, 4f, ua1, ua2, wt1a and wt1r. The harness compares verdicts over pinned corpus fixtures and generated documents; it does not claim the lens replaces every check a dedicated validator makes.',
      },
      {
        title: 'No fake pass',
        body: 'A format without a conformance lens answers unsupported; the hub never returns a passing verdict for a check it did not run.',
      },
      {
        title: 'One interface for archival and accessibility',
        body: 'The same lens covers PDF/A and PDF/X, so an archival and an accessibility review of one document run through one interface. Conversion receipts can travel with the emitted bytes and are verified offline.',
      },
    ],
    formats: ['pdf', 'svg'],
    guarantees: [
      'PDF/UA-1, PDF/UA-2, WTPDF 1.0 wt1a/wt1r, PDF/UA-2-deep, PDF/UA-tagging-deep, tagged PDF and structure elements.',
      'WTPDF and PDF/UA-2 profiles in the Rust hub (claricle-rs main after 0.4.13).',
      'veraPDF 1.30.2 parity: 180/180 verdicts agree across 12 flavours.',
      'Diagnostics-v1 with requirement identifiers and object paths.',
      'No fake pass for formats without a lens.',
    ],
    example: {
      title: 'Check a PDF against PDF/UA-2 and WTPDF 1.0 with the eikogram-pdf lens',
      language: 'ruby',
      code: `require "eikogram/pdf"

ua2 = Eikogram::Pdf.validate_file("report.pdf", profile: :pdf_ua, level: :ua2)
ua2.valid # => true or false
ua2.profile.id # => "pdf-ua-2"

wt1a = Eikogram::Pdf.validate_file("report.pdf", profile: :wtpdf, level: :wt1a)
wt1a.valid # => true or false
wt1a.profile.id # => "wtpdf-1-0-accessibility"

wt1r = Eikogram::Pdf.validate_file("report.pdf", profile: :wtpdf, level: :wt1r)
wt1r.valid # => true or false`,
      note: 'PDF/UA-1 is the default :pdf_ua level (:ua1) and WTPDF 1.0 Accessibility the default :wtpdf level (:wt1a). In Rust, claricle::conform(&bytes, Format::Pdf, Some("pdfua2")) and Some("wtpdf") return the diagnostics-v1 report. The claricle 0.3.15 CLI’s :pdf_ua profile family does not yet expose levels or a :wtpdf family; use Eikogram::Pdf.validate_file for PDF/UA-2 and WTPDF.',
    },
    integration: {
      title: 'Integration: gating an accessible PDF release with PDF/UA-2 and WTPDF checks',
      intro:
        'An accessibility release has to answer two questions at the boundary where the PDF is produced: does the file conform, and is the bytes record reproducible? The eikogram-pdf 0.8.19 lens and claricle conversion receipts answer them in the same pipeline.',
      steps: [
        {
          title: 'Validate the accessibility profile',
          body: 'Run Eikogram::Pdf.validate_file("report.pdf", profile: :pdf_ua, level: :ua2). A failed verdict returns diagnostics-v1 entries with requirement identifiers and node paths that point at the structure tree, metadata or tagging rule that failed; PDF/UA-1 (:ua1) remains available as the default :pdf_ua level.',
        },
        {
          title: 'Validate the WTPDF release profile',
          body: 'Run Eikogram::Pdf.validate_file("report.pdf", profile: :wtpdf, level: :wt1a) for WTPDF 1.0 Accessibility or level: :wt1r for Reuse, which relaxes accessibility-only rules (DisplayDocTitle, figures, math under Formula) for documents reused outside an accessibility context.',
        },
        {
          title: 'Gate the pipeline on the verdict',
          body: 'Treat a false report.valid as a release blocker. The lens runs offline from the same library that models and converts PDF, so the check can sit in the build that generates the file rather than in a separate validator service; the Rust hub exposes the same checks under the pdfua2 and wtpdf profiles.',
        },
        {
          title: 'Compare with veraPDF when the scope needs it',
          body: 'The lens covers the structural requirements decidable over the typed Eikogram::Pdf model — a deliberate subset. The veraPDF 1.30.2 parity harness records 180/180 agreeing verdicts across 12 flavours, and for exhaustive standalone validation on a PDF/A or PDF/UA claim, keep veraPDF as the specialist reference.',
        },
      ],
      boundary:
        'Table-regularity geometry, glyph-level font checks, marked-content/StructParent mapping and PDF/UA-2 FENote/TOCI details remain outside the embedded lens. A passing lens report is evidence at the pipeline boundary, not a claim that every requirement of ISO 14289-2 is checked.',
    },
    links: [
      { label: 'PDF/A-4, PDF/UA-2 and WTPDF guide', href: '/guide/pdf-a4-ua2-wtpdf/' },
      { label: 'PDF format', href: '/formats/pdf/' },
      { label: 'Ruby quickstart', href: '/developers/ruby/' },
      { label: 'Rust quickstart', href: '/developers/rust/' },
      { label: 'Trust', href: '/trust/' },
      { label: 'Measurements', href: '/measurements/' },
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
        title: 'Six writable vector formats in every direction',
        body: 'SVG, EMF, CGM, PDF, PS (PostScript and EPS) and WMF convert in every direction through the Eikogram Drawing Model, and each rasterises to all fifteen raster formats. eikogram-emf 0.1.2 plays WMF into the Drawing Model and writes placeable WMF from a drawing, so WMF is both a source and a target. Every raster format — PNG, DIB and the twelve raster codecs — traces back to the six vector targets through the eikogram tracing lane (polygonal, lossy with loud codes).',
      },
      {
        title: 'Raster codecs',
        body: 'Eight pure-Rust codec crates 0.1.0 (eikopixel-jpeg, -webp, -tiff, -gif, -bmp, -avif, -jxl, -heic) decode and encode over the eikopixel 0.2 Surface; the hub converts JPEG, WebP, TIFF, GIF, BMP, AVIF, JPEG XL and HEIC to and from each other, PNG and DIB, the vector formats and QR, composing their decode and encode losses into the LossReport.',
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
    formats: ['emf', 'ps', 'pdf', 'cgm', 'svg', 'png', 'wmf', 'jpeg'],
    guarantees: [
      'Faithful-or-loud LossReport on every conversion.',
      'EMF strict/tolerant and PostScript level 1–3 lenses.',
      'No Ghostscript, no external interpreter.',
      'Deterministic output from pinned encoders, with verifiable conversion receipts.',
    ],
    example: {
      title: 'Inspect and convert an EMF drawing, then verify its receipt',
      language: 'sh',
      code: `claricle inspect drawing.emf
claricle convert drawing.emf --to pdf --output drawing.pdf --json --receipt drawing.receipt.json
claricle verify-receipt drawing.receipt.json --output drawing.pdf`,
      note: 'The JSON result carries the hub LossReport: an empty list means faithful, and each entry carries a code and a detail. The receipt records the source and target SHA-256 and byte size, lossiness and loss entries.',
    },
    links: [
      { label: 'EMF format', href: '/formats/emf/' },
      { label: 'PS format', href: '/formats/ps/' },
      { label: 'PDF format', href: '/formats/pdf/' },
      { label: 'How the LossReport works', href: '/developers/loss-report/' },
      { label: 'Migrating from Ghostscript', href: '/guide/migrating-from-ghostscript/' },
      { label: 'Migrating from ImageMagick', href: '/guide/migrating-from-imagemagick/' },
    ],
  },
  {
    slug: 'ai-agents',
    name: 'AI and agent pipelines',
    cardTitle: 'AI and agent pipelines',
    cardBlurb:
      'MCP server, deterministic SVG repair with remediation hints, verifiable receipts and JSON diagnostics for generated drawings and PDFs.',
    audience: 'Agent builders and AI pipeline authors who generate or validate drawings and documents.',
    problem: [
      'Agents generate SVG and PDF files, call converters and need to check what they produced before trusting it. A generator that renders a preview has not shown that the SVG is well formed or conforms to a profile, and an agent needs a machine-readable verdict and safe deterministic remediation rather than an image it cannot inspect.',
      'Agent tools also need deterministic behaviour, bounded parsers for hostile or malformed input and no dependency on GPL interpreters. Even when a conversion is correct, a downstream reviewer needs to verify what went in, what came out and what was lost; an offline conversion receipt makes that check deterministic and repeatable.',
    ],
    provides: [
      {
        title: 'MCP server over stdio',
        body: 'The claricle-mcp crate in claricle/claricle-rs is a Model Context Protocol server speaking newline-delimited JSON-RPC 2.0 over stdio. It exposes five tools: claricle_formats, claricle_supports, claricle_convert (base64 bytes with a faithful-or-loud LossReport), claricle_conform (diagnostics-v1 report) and claricle_repair (deterministic SVG repair). Client configurations for Claude Code, Claude Desktop, Cursor and Codex are documented in claricle-mcp/README.md. It is a local binary built from the workspace, has no crates.io release and makes no network calls.',
      },
      {
        title: 'Deterministic SVG repair',
        body: 'claricle repair INPUT --output FILE [--profile NAME] [--json] [--force], and Claricle.repair in Ruby, validate agent-generated SVG, apply only safe deterministic remediations — the XML well-formedness pre-pass (illegal XML characters removed, XML declaration moved to the start, missing root namespace added) and allowlisted eikogram-svg profile remediations such as viewBox generation — re-validate, and write output only when no errors remain. Non-SVG formats raise Claricle::UnsupportedFormat (CLI exit 3). Colours, fonts, embedded resources, invalid ID references and foreign-namespace elements are never changed.',
      },
      {
        title: 'Remediation hints and JSON diagnostics',
        body: 'Conformance issues carry Models::Issue#remediation naming the safe remediation that can fix them (for example viewbox_required under base names viewbox_generation), so an agent can discover the repair path from claricle conform --json. The repair JSON result reports fixes, remaining issues, validity, changed, output_sha256 and output_bytes; exit codes distinguish success (0), remaining errors (1), bad invocation (2), no deterministic repair (3) and operation failure (4).',
      },
      {
        title: 'Verifiable conversion receipts',
        body: 'claricle convert ... --receipt FILE writes a deterministic claricle.receipt v1 JSON recording source and target format, SHA-256, byte size, lossiness and loss entries, with optional --issued-at and optional Ed25519 signature via OpenSSL (--sign-key). claricle verify-receipt RECEIPT --output FILE checks the schema, digest and byte size offline (exit 0 valid / 1 mismatch / 2 bad invocation), with --verify-key for signed receipts; Claricle.convert(..., receipt:) and Claricle::Receipt.verify expose the same API in Ruby.',
      },
      {
        title: 'A memory-safe deterministic core',
        body: 'The parsers are Rust and clean-room, covered by fuzz targets with a contract of no panics, typed errors only and bounded memory; conversions never call an external interpreter. Raster → vector tracing is wired for all fifteen raster formats through the eikogram tracing lane and is polygonal and lossy, recording its loss codes loudly; the twelve raster codec crates compose their decode and encode losses into the same report.',
      },
    ],
    formats: ['svg', 'pdf', 'png', 'cgm', 'emf', 'ps', 'qr', 'dib', 'jpeg', 'webp'],
    guarantees: [
      'MCP server with five deterministic tools over stdio and no network access.',
      'Safe deterministic SVG repair, re-validated, with remediation hints on conformance issues.',
      'JSON diagnostics and typed exit codes (0/1/2/3/4).',
      'Deterministic conversion receipts with optional Ed25519 signatures, verified offline.',
      'Fuzzed, bounded parsers; no external interpreter.',
      'Honest boundaries: repair is SVG-only, the MCP server is a local workspace binary, the Python bindings are partly published on PyPI (claricle and eikomatrix 0.1.0; eikogram and eikopixel wheels pending a rate-limited upload), and the TypeScript/WASM npm packages (the hub claricle 0.1.0, renamed from claricle-wasm, plus eikogram, eikopixel and eikomatrix) are built and packed with publication pending the owner’s 2FA.',
    ],
    example: {
      title: 'Validate, repair, convert with a receipt and verify it',
      language: 'sh',
      code: `claricle conform draft.svg --profile base --json
claricle repair draft.svg --output draft.fixed.svg --json
claricle convert draft.fixed.svg --to pdf --output draft.pdf --receipt draft.receipt.json
claricle verify-receipt draft.receipt.json --output draft.pdf`,
      note: 'The MCP server exposes claricle_formats, claricle_supports, claricle_convert, claricle_conform and claricle_repair over stdio; receipt writing and verify-receipt run through the claricle 0.3.15 CLI and Ruby API. A receipt records bytes and lossiness, not a conformance verdict.',
    },
    links: [
      { label: '2027 AI-agent graphics pipelines', href: '/guide/ai-agent-graphics-pipelines/' },
      { label: 'MCP server quickstart', href: '/developers/mcp/' },
      { label: 'Quickstarts and MCP clients', href: '/developers/quickstarts/' },
      { label: 'CLI quickstart', href: '/developers/cli/' },
      { label: 'Ruby quickstart', href: '/developers/ruby/' },
      { label: 'Verifiable conversion receipts guide', href: '/guide/conversion-receipts/' },
      { label: 'SVG format', href: '/formats/svg/' },
      { label: 'PDF format', href: '/formats/pdf/' },
      { label: 'Trust: verifiable receipts', href: '/trust/#verifiable-receipts' },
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
        body: 'Every library, the CLI and the lenses run from local files; the svgpng renderer accepts no filesystem, network or loader input and pins its fonts and PNG encoder. The MCP server speaks stdio only and makes no network calls; conversion receipts verify offline.',
      },
      {
        title: 'Verifiable conversion receipts',
        body: 'claricle 0.3.10+ writes a deterministic claricle.receipt v1 JSON (source and target SHA-256 and byte size, lossiness, loss entries, optional issued_at) without reading the clock. An optional Ed25519 signature is produced with the OpenSSL that ships with Ruby — no extra gem dependency — and unsigned receipts never load it; claricle verify-receipt checks schema, digest, byte size and signature offline.',
      },
      {
        title: 'Signed release provenance',
        body: 'Releases of eikogram and eikogram-svg attach a SHA256SUMS manifest and a Sigstore provenance bundle with SLSA build provenance; an unattested build does not reach RubyGems, and script/verify_release_provenance verifies the manifest, the exact asset set and the attestation signer. claricle-ffi 0.1.1 is published on crates.io.',
      },
    ],
    formats: ['svg', 'pdf', 'emf', 'cgm', 'ps', 'png', 'dib', 'qr', 'jpeg', 'jxl'],
    guarantees: [
      'No GPL, no Ghostscript, no external interpreter.',
      'No panics, typed errors only, bounded memory under fuzzing.',
      'Offline operation from local packages, with offline-verifiable conversion receipts.',
      'SHA256SUMS and Sigstore SLSA provenance on releases.',
    ],
    example: {
      title: 'Check an SVG against the security-focused profile',
      language: 'sh',
      code: `claricle conform drawing.svg --profile no_external_css --json`,
      note: 'The no_external_css profile disallows external CSS references; the trust page records the fuzzing, licence and provenance evidence.',
    },
    links: [
      { label: 'Clean-room, no-GPL conversion', href: '/guide/clean-room-no-gpl/' },
      { label: 'Trust', href: '/trust/' },
      { label: 'Verifiable conversion receipts guide', href: '/guide/conversion-receipts/' },
      { label: 'Migrating from ImageMagick', href: '/guide/migrating-from-imagemagick/' },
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
  cardBlurb: 'Rust, Ruby, Python, TypeScript, CLI and MCP quickstarts, receipts and repair, the LossReport and the bindings status.',
  href: '/developers/',
};
