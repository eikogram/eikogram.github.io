---
layout: ../../components/GuideLayout.astro
title: "The eikogram guide"
description: "The guide explains the program role by role: how drawings become models, how models convert between formats, how conformance is checked, how pixels are produced, and where the native engines fit."
---

The guide documents the eikogram program role by role. Each page covers one role from the project register, states what the role provides, names the projects that provide it, and points at their repositories for interface documentation.

## The roles

The program assigns every project exactly one role. The model libraries parse formats into typed objects; the transformer libraries convert between those models; the lens libraries check documents against the syntax they claim; the rasterization library projects vector drawings onto the pixel surface; and the engines carry the performance-critical paths as native code.

| Role | Provides | Projects |
|------|----------|----------|
| Model | Typed, walkable, serializable representations of formats | emf, postscript |
| Transformer | Conversion from one model to another | emfsvg, postsvg, vectory |
| Lens | Conformance views and diagnostics | svg_conform, png_conform, lens_core |
| Rasterization | Deterministic projection onto pixels | svgpng |
| Engine | Native cores under build-out | emf-rs, vectory-rs |

## Where to start

The getting-started page covers installation and the first conversion. Readers who want the conversion model itself begin with the models page; readers who validate documents begin with the lenses page. The complete register, with status and links for every project, is on the [projects page](/projects/).

The [document pipeline](/guide/document-pipeline/) follows one EMF figure from an Asciidoctor or Metanorma source document through Vectory to SVG, EPS and PNG, with the emitted files and their conformance receipts together.
