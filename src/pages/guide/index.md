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
| Super-model | Format-free projection models | eikogram, eikopixel |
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
