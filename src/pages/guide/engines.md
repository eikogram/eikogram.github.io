---
layout: ../../components/GuideLayout.astro
title: "Engines"
description: "The engines carry the performance-critical paths as native code, and the project register states the release status of every project rather than leaving it to be inferred."
---

The engines are the native tier of the program. The Ruby libraries carry every capability today, and the engines rebuild the performance-critical paths in Rust; the project register states the release status of each of them, and it changes when the release evidence exists.

## emf-rs: the metafile core

The `emf-rs` engine parses EMF, EMF+, and WMF documents and serves as the native core behind the `emf` model. It matches the Ruby parser on the valid and corrupt fixture corpora against which compatibility is measured, which means its behavior is defined by the same corpus that defines the Ruby behavior rather than by a separate interpretation of the format. It is in build-out in the project register.

## pdf-rs: the PDF core

The `pdf-rs` engine mirrors the pdfrb layers — Source, Model, Serializer — grammar-faithful to the Ruby reference. It conforms to the shared `pdf-testsuite` corpus that the pdfrb oracle gates, and it is published on crates.io as `claricle-pdf`.

## cgm-rs: the CGM core

The `cgm-rs` engine carries the ISO/IEC 8632 binary element framing, the 116-element catalogue and the precision machinery behind the `cgm` gem. It conforms to the shared `cgm-testsuite` corpus, and it is published on crates.io as `claricle-cgm`.

## postscript-rs: the PostScript core

The `postscript-rs` engine carries the PostScript tokenizer, the DSC header parser and the operator vocabulary behind the `postscript` gem, gated on byte-for-byte token-stream parity with the Ruby lexer. It is published on crates.io as `claricle-ps`.

## png-rs: the PNG chunk core

The `png-rs` engine carries the PNG signature and chunk walk with CRC-32 verification, the typed IHDR, IDAT and PLTE views, and a byte-identical round trip. It is the Rust backing of the `png_conform` gem and is published on crates.io as `claricle-png`.

## claricle-svg and claricle-qr: the Rust format models

`claricle-svg` is the published face of the SVG engine in vectory-rs: the SVG model, and the eikogram Vector Image Model (VIM) with its transformers, under the `vim` module. `qr-rs` carries the QR Code model, encoder and decoder — ISO/IEC 18004 QR Code and Micro QR, and ISO/IEC 23941 rMQR — and is published as `claricle-qr`, with bindings for Ruby (the `claricle-qr` gem), Python and TypeScript.

## Platforms and packaging

Pure Ruby packages run wherever a Ruby runtime exists. Native components do not pretend to be portable; they are compiled and packaged per platform, and the packaging is part of the deliverable. The program spans platforms and architectures by explicit packaging rather than by hope, and the project index states, for each project, which arrangement it uses.

## Measured coverage

Each engine records the figures it was measured against, and the [receipts page](/receipts/) publishes those figures with a provenance sentence beside each one. The page states the corpus an engine ran, the files it parsed and rejected, the round trips it compared byte for byte, and the record types or grammar it decodes, and it states the absence where an engine has recorded no receipt for a measure.

## Status

The project index states the release status of every project, and the repositories are linked from the [projects page](/projects/). The status is stated there rather than inferred, and it changes when the release evidence exists, not before.
