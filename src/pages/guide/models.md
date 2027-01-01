---
layout: ../../components/GuideLayout.astro
title: "Models"
description: "The model libraries parse formats into typed, walkable, serializable objects, and every other capability of the program operates on those objects rather than on bytes."
---

The model libraries turn the bytes of a format into typed objects that a program can inspect, transform, and write back. Every conversion, conformance check, and rasterization in the program operates on these models rather than on the raw bytes, which is the property that lets geometry survive a conversion.

## eikogram-emf: the Windows Metafile family

The `eikogram-emf` library is a clean-room Ruby parser that reads Microsoft metafile records into an object-oriented domain model and serializes the model back to binary. It covers WMF, EMF, and the EMF+ extension, and it carries an optional Rust native backend that accelerates parsing on the platforms where the backend is packaged.

## eikogram-ps: PostScript and EPS

The `eikogram-ps` library is a pure-Ruby parser with a typed domain model and serializer for PostScript and Encapsulated PostScript (EPS). It produces the typed program model that the claricle PostScript transformer consumes, and it is independently reusable by any tool that reads, writes, or transforms PostScript.

## eikogram-cgm: the CGM metafile

The `eikogram-cgm` library is a pure-Ruby reader for the binary encoding of the Computer Graphics Metafile (ISO/IEC 8632-3). It decodes the elements through a 116-element catalogue of 25 parameter kinds, and it serializes the model back without change.

## eikogram-pdf: PDF

The `eikogram-pdf` library is a pure-Ruby PDF library: a byte-level reader, a typed domain model sourced from the Arlington PDF Model tables of ISO 32000-2, and a serializer. It is the oracle that gates the shared PDF corpus.

## The Rust format models

`eikogram-svg` is the Rust format model of Scalable Vector Graphics, and it re-exports the eikogram Vector Image Model (VIM) and the transformers between the two under its `vim` module. `qr-rs` carries the QR Code, Micro QR and rMQR matrix model, its encoder and its decoder.

## The eikopixel raster models

The Eikopixel Surface (`eikopixel` 0.2.1) is the raster super-model, with straight-alpha blend modes, source-over compositing, high-quality separable resampling, capability metadata (`eikopixel-caps` 0.1.0) and ICC v2/v4 colour management through `eikopixel-cms` 0.1.0. PNG and DIB project through `eikopixel-png` 0.2.2 and `eikopixel-dib` 0.1.1; the Photoshop PSD/PSB model is `eikopixel-psd` 0.1.0, projecting the stored merged composite; and the twelve pure-Rust codec crates (`eikopixel-jpeg`, `eikopixel-webp`, `eikopixel-tiff`, `eikopixel-gif`, `eikopixel-bmp`, `eikopixel-avif`, `eikopixel-jxl`, `eikopixel-heic`, `eikopixel-pnm`, `eikopixel-tga`, `eikopixel-qoi` and `eikopixel-dds`, all 0.1.0) implement the codec decode/encode contract over the Surface with a loss report; the hub bridges the 0.1 and 0.2 surface layouts. The Eikobar Bar Symbol Model (`eikobar` 0.1.0) is the linear bar-code sibling super-model: the `Bars` symbol, `ToBars`/`FromBars` and the Code 128, EAN-13, UPC-A, Code 39 and PDF417 encoders and decoders.

## What a model provides

A model represents the constructs of its format as objects: records in the metafile family, program structure and operators in the PostScript family. Because the constructs are typed, a program can walk the drawing and decide what each construct means for another format; that decision is the work of the [transformers](/guide/transformers/). Because the models serialize, a parsed document can be written back, which is what makes round trips and byte comparisons possible.

The conformance lens of each Ruby format-model gem is embedded in the gem — `Eikogram::Emf::Conform`, `Eikogram::Ps::Conform`, `Eikogram::Cgm::Conform`, `Eikogram::Pdf::Conform` and `Eikogram::Svg::Conform` — and is described on the [lenses page](/guide/lenses/).
