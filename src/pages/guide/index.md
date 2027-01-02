---
layout: ../../components/GuideLayout.astro
title: "The eikogram guide"
description: "The guide explains the program role by role: how drawings become models, how models convert between formats, how conformance is checked, how pixels are produced, and where the native engines fit."
---

The guide documents the eikogram program role by role. Each page covers one role from the project register, states what the role provides, names the projects that provide it, and points at their repositories for interface documentation.

## The roles

The program assigns every project exactly one role. The super-models hold the format-free vocabulary; the model libraries parse formats into typed objects and embed their conformance lenses; the bindings deliver an engine to other runtimes; the hub carries the transformer layer that converts between those models; the lens packages check documents against the syntax they claim; the rasterization library projects vector drawings onto the pixel surface; the engines carry the performance-critical paths as native code; and the test suites gate every implementation against one shared corpus.

| Role | Provides | Projects |
|------|----------|----------|
| Super-model | Format-free projection models | eikogram, eikopixel, eikomatrix, eikobar |
| Hub | One API and CLI over the package map | claricle (including the transformers `Claricle::Emfsvg` and `Claricle::Postsvg`) |
| Format model | Typed, walkable, serializable representations of formats | eikogram-emf, eikogram-ps, eikogram-cgm, eikogram-pdf, eikogram-svg, qr-rs |
| Binding | Native-extension bindings over an engine | eikomatrix-qr, qr-python, qr-ts |
| Lens | Conformance views and diagnostics | eikopixel-png, lens_core; the SVG, PDF, CGM, EMF and PostScript lenses are embedded in their format-model gems |
| Rasterization | Deterministic projection onto pixels | svgpng |
| Engine | Rust native cores beneath the format models | emf-rs, pdf-rs, cgm-rs, postscript-rs, png-rs |
| Test suite | Shared corpus and oracle manifest per format family | eikogram-pdf-testsuite, eikogram-emf-testsuite, eikogram-cgm-testsuite, eikogram-svg-testsuite |

The [transformers page](/guide/transformers/) describes the two transformers carried by `claricle`.

## Where to start

The getting-started page covers installation and the first conversion. Readers who want the conversion model itself begin with the models page; readers who validate documents begin with the lenses page. The complete register, with status and links for every project, is on the [projects page](/projects/).

The [conversion receipts page](/guide/conversion-receipts/) explains the deterministic `claricle.receipt` v1 record: writing it on convert, verifying it offline, signing it with Ed25519 and the boundary between a receipt and a conformance verdict. The [document pipeline](/guide/document-pipeline/) follows one EMF figure from an Asciidoctor or Metanorma source document through claricle to SVG, EPS and PNG, with the emitted files and their conformance receipts together.

## Migration guides

The migration guides move existing conversion and validation jobs to claricle while stating the boundaries:

- [Migrating from Ghostscript to claricle](/guide/migrating-from-ghostscript/): EPS, PostScript and PDF conversions to SVG and raster formats, conformance lenses, LossReports and receipts, and where Ghostscript remains the right tool.
- [Migrating from ImageMagick to claricle](/guide/migrating-from-imagemagick/): the 22-format, 484-pair model-native matrix, deterministic LossReports, conformance checks and receipts, while ImageMagick keeps pixel editing.
- [Migrating from vectory to claricle](/guide/migrating-from-vectory/): the retired `vectory` gem mapped class by class to `eikogram-svg` 0.14.12 and the claricle gem 0.3.15 / crate 0.4.17, with the Publish, Asciidoctor, PNG option and CLI tables.

## Whitepapers

- [S1000D / ATA WebCGM ↔ SVG with claricle](/guide/webcgm-s1000d-ata/): the WebCGM 2.1 lens, clear-text CGM, and CGM ↔ SVG/PDF conversions for technical publications, with the S1000D/ATA profile refresh stated as roadmap.
- [PDF/A-4, PDF/UA-2 and WTPDF with eikogram-pdf 0.8.19](/guide/pdf-a4-ua2-wtpdf/): 11 PDF/A flavours, PDF/UA-1 and UA-2, WTPDF wt1a/wt1r, and the 180/180 veraPDF 1.30.2 parity harness.
- [2027 AI-agent graphics pipelines: MCP, conversion, repair and receipts](/guide/ai-agent-graphics-pipelines/): claricle-mcp with five tools including `claricle_repair`, the claricle WASM hub npm package (renamed from claricle-wasm), deterministic SVG repair, Ed25519-signable receipts and the validate → repair → convert → receipt workflow.
- [Clean-room, no-GPL conversion](/guide/clean-room-no-gpl/): the permissive stack, the raster codec crate dependencies and licences, the jixel-over-jxl-encoder choice, and the precise boundary on the no-C-toolchain claim.

## Integration guides

- [Metanorma and Asciidoctor figure pipeline integration](/guide/metanorma-figure-pipeline/): converting, validating and receipting figure formats in an Asciidoctor or Metanorma build with the claricle CLI and the eikogram-svg Asciidoctor extension.
- [Quickstarts and MCP clients](/developers/quickstarts/): registry quickstarts for RubyGems, crates.io, PyPI and the npm bindings (built and packed, publication pending), Python and TypeScript snippets, the validation CLIs, and MCP client configuration for Claude Code, Claude Desktop, Cursor and Codex.
