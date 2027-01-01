---
layout: ../../components/GuideLayout.astro
title: "Transformers"
description: "The transformers convert from one model to another, and each carries its own compatibility discipline: byte comparisons against pinned corpora, shared program models, and a single pipeline surface."
---

The transformers convert a drawing from one format's model to another's. Because both endpoints of every conversion are models, the correspondence between them can be stated and tested, and each transformer in the program carries the discipline that tests it. The two transformers ship inside the `claricle` gem as `Claricle::Emfsvg` and `Claricle::Postsvg`.

## Claricle::Emfsvg: EMF and SVG

The EMF to SVG transformer, `Claricle::Emfsvg`, converts between Enhanced Metafile (EMF) and SVG in both directions. Its compatibility is enforced by strict byte comparisons of rendered output against a pinned corpus of files, so the corpus, and not the judgment of a reviewer, defines what the same drawing means for the transformer. The implementation is clean-room, written from the format documentation, and it carries no licensing obligation from any other implementation.

## Claricle::Postsvg: PostScript, EPS and SVG

The PostScript transformer, `Claricle::Postsvg`, converts between PostScript, EPS and SVG in both directions without Ghostscript or any other external interpreter. Its design rests on a single typed program model: whether the source was parsed from PostScript or constructed from SVG, the same model results, and a round trip returns the drawing to the state in which it started.

## claricle: the hub surface

The `claricle` library is the hub surface: it detects the format of a file from its bytes, inspects and checks it, carries the transformer layer (`Claricle::Emfsvg` and `Claricle::Postsvg`), and composes the Rust hub matrix of 462 directed conversions among twenty-two hub formats (484 ordered pairs, only the 22 same-format pairs unsupported) through the Eikogram Drawing Model, the Eikopixel Surface and the Eikomatrix Matrix. Through the Rust hub crate `claricle` (main after the 0.4.13 release; the published 0.4.13 crate carries the 17-format, 289-pair ledger) and `claricle-ffi` 0.1.1 (the native hub rebuilt from claricle 0.4.12 ships in the eikogram-svg 0.14.12 platform gems with the 17-format wire table), the matrix includes WMF in both directions through playback and the eikogram-emf 0.1.2 WMF writer, all fifteen raster formats — PNG, DIB, JPEG, WebP, TIFF, GIF, BMP, AVIF, JPEG XL, HEIC, PSD, PNM, TGA, QOI and DDS — tracing to the six vector targets, conversion receipts and deterministic SVG repair; the Ruby hub-only handlers add pure-Ruby magic detection for the eight raster codec formats. The Rust hub main after 0.4.13 adds additive ConvertOptions (resize, colour management, tracing presets, background) and the C2PA-compatible manifest lane. The hub surface also carries `Claricle::Publish` (EMF/PS/EPS/SVG → html SVG and print EPS/PNG with the legacy receipt schema) and the `claricle/asciidoctor` extension. Its purpose is the publication workflow, in which a single figure enters the pipeline in whatever format it arrived and leaves in every format the publication touches.

## Conversion discipline

The program does not convert between byte streams; every conversion path passes through models in both directions. The compatibility of each transformer is a measured property rather than a claim, and the [engines page](/guide/engines/) describes the native cores that carry the same conversions at higher throughput as they reach release.
