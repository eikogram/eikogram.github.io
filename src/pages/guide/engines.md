---
layout: ../../components/GuideLayout.astro
title: "Engines"
description: "The engines carry the performance-critical paths as native code, and the project register states the release status of every project rather than leaving it to be inferred."
---

The engines are the native tier of the program. The Ruby libraries carry every capability today, and the engines rebuild the performance-critical paths in Rust; the project register states the release status of each of them, and it changes when the release evidence exists.

## emf-rs: the metafile core

The `emf-rs` engine parses EMF, EMF+, and WMF documents and serves as the native core behind the `eikogram-emf` model. It matches the Ruby parser on the valid and corrupt fixture corpora against which compatibility is measured, which means its behavior is defined by the same corpus that defines the Ruby behavior rather than by a separate interpretation of the format. The Rust crate `eikogram-emf` 0.1.1 is published on crates.io with WMF playback into the Eikogram Drawing Model; the `emf-rs` entry remains in build in the project register.

## pdf-rs: the PDF core

The `pdf-rs` engine mirrors the eikogram-pdf layers — Source, Model, Serializer — grammar-faithful to the Ruby reference. It conforms to the shared `eikogram-pdf-testsuite` corpus that the eikogram-pdf oracle gates, and it is published on crates.io as `eikogram-pdf`.

## cgm-rs: the CGM core

The `cgm-rs` engine carries the ISO/IEC 8632 binary element framing, the 116-element catalogue and the precision machinery behind the `eikogram-cgm` gem. It conforms to the shared `eikogram-cgm-testsuite` corpus, and it is published on crates.io as `eikogram-cgm`.

## postscript-rs: the PostScript core

The `postscript-rs` engine carries the PostScript tokenizer, the DSC header parser and the operator vocabulary behind the `eikogram-ps` gem, gated on byte-for-byte token-stream parity with the Ruby lexer. It is published on crates.io as `eikogram-ps`.

## eikopixel: the raster codecs

The eikopixel 0.2.1 Surface is the raster super-model (with blend modes, resampling and capability metadata), and the twelve pure-Rust codec crates 0.1.0 published on crates.io implement its codec contract: `eikopixel-jpeg` (quality 85, 4:2:0), `eikopixel-webp` (lossless default), `eikopixel-tiff` (uncompressed default), `eikopixel-gif`, `eikopixel-bmp`, `eikopixel-avif` (heifer decode, ravif/rav1e encode, lossy), `eikopixel-jxl` (jxl-oxide decode, jixel encode, lossless distance 0 default), `eikopixel-heic` (heifer decode and encode, lossy default), `eikopixel-pnm` (binary P5/P6/PAM), `eikopixel-tga` (run-length encoded), `eikopixel-qoi` (lossless) and `eikopixel-dds` (uncompressed textures). `eikopixel-psd` 0.1.0 adds the Photoshop PSD/PSB model, and `eikopixel-cms` 0.1.0 adds ICC v2/v4 colour management; each returns a loss report that the hub composes into the conversion LossReport.

## png-rs: the PNG chunk core

The `png-rs` engine carries the PNG signature and chunk walk with CRC-32 verification, the typed IHDR, IDAT and PLTE views, and a byte-identical round trip. It is the Rust backing of the `eikopixel-png` gem and is published on crates.io as `eikopixel-png`.

## eikogram-svg and eikomatrix-qr: the Rust format models

`eikogram-svg` is the published face of the SVG engine in eikogram-svg: the SVG model, and the eikogram Vector Image Model (VIM) with its transformers, under the `vim` module. `qr-rs` carries the QR Code model, encoder and decoder — ISO/IEC 18004 QR Code and Micro QR, and ISO/IEC 23941 rMQR — and is published as `eikomatrix-qr`, with bindings for Ruby (the `eikomatrix-qr` gem), Python and TypeScript.

## Platforms and packaging

Pure Ruby packages run wherever a Ruby runtime exists. Native components do not pretend to be portable; they are compiled and packaged per platform, and the packaging is part of the deliverable. The program spans platforms and architectures by explicit packaging rather than by hope, and the project index states, for each project, which arrangement it uses.

## Measured coverage

Each engine records the figures it was measured against, and the [receipts page](/receipts/) publishes those figures with a provenance sentence beside each one. The page states the corpus an engine ran, the files it parsed and rejected, the round trips it compared byte for byte, and the record types or grammar it decodes, and it states the absence where an engine has recorded no receipt for a measure.

## Status

The project index states the release status of every project, and the repositories are linked from the [projects page](/projects/). The status is stated there rather than inferred, and it changes when the release evidence exists, not before.
