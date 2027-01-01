---
layout: ../../components/GuideLayout.astro
title: "Lenses"
description: "The conformance lenses check a document against the rules of the syntax it claims, rather than against the tolerance of a decoder that happens to accept it."
---

The program draws a firm line between rendering and conformance, and the conformance lenses staff that line. A lens is a read-only view that checks a document against the rules of the syntax it claims. A converted drawing that opens and renders has passed the weakest check that can be applied to it; whether it conforms is a separate question, and the lenses answer it.

The conformance lens for each format-model gem is embedded in that gem, with `validate` and `validate_file` entry points on the format model and the lens under a `Conform` namespace. The PNG lens, `eikopixel-png`, is a standalone gem.

## eikogram-svg: SVG profiles and remediation

The SVG conformance lens is embedded in the `eikogram-svg` gem as `Eikogram::Svg::Conform`, with `Eikogram::Svg.validate` and `Eikogram::Svg.validate_file` as the entry points. It validates an SVG document against a profile of requirements and remediates the violations that it finds. The operative profile lives with the consumer of the library, because the requirements that matter depend on the receiving system. The diagnostics are compatible with SVGCheck, so findings can be compared against an established reference.

## eikogram-pdf: PDF conformance profiles

The PDF conformance lens is embedded in the `eikogram-pdf` gem as `Eikogram::Pdf::Conform`, with `Eikogram::Pdf.validate` and `Eikogram::Pdf.validate_file` as the entry points. eikogram-pdf 0.8.19 validates a document against PDF/A in all 11 flavours (`a1a`, `a1b`, `a2a`, `a2b`, `a2u`, `a3a`, `a3b`, `a3u`, `a4`, `a4e`, `a4f`), PDF/UA-1 and PDF/UA-2, WTPDF 1.0 (`wt1a` Accessibility and `wt1r` Reuse), PDF/X, PDF/VT, PDF 2.0 AF, PAdES, LTV, Tagged PDF and structure elements, plus the deep checks, over the `Eikogram::Pdf::Conformance` rule sets, returning a `lens_core` diagnostics report. Its veraPDF 1.30.2 parity harness records 180/180 agreeing verdicts across 12 flavours; the lens covers a structural subset of the standards and does not replace exhaustive standalone validation.

## eikogram-cgm: the WebCGM 2.1 profile

The CGM conformance lens is embedded in the `eikogram-cgm` gem as `Eikogram::Cgm::Conform`, with `Eikogram::Cgm.validate` and `Eikogram::Cgm.validate_file` as the entry points. It validates a CGM metafile against the WebCGM 2.1 profile and returns a `lens_core` diagnostics report; `Eikogram::Cgm::WebCGM.validate` returns the typed report without the adapter.

## eikogram-emf: metafile conformance

The EMF conformance lens is embedded in the `eikogram-emf` gem as `Eikogram::Emf::Conform`, with `Eikogram::Emf.validate` and `Eikogram::Emf.validate_file` as the entry points over the strict and tolerant profiles. The checks live in `Eikogram::Emf::Conformance`, which checks a metafile against the Microsoft specifications (MS-EMF, MS-EMFPLUS and MS-WMF).

## eikogram-ps: PostScript language levels

The PostScript conformance lens is embedded in the `eikogram-ps` gem as `Eikogram::Ps::Conform`, with `Eikogram::Ps.validate` and `Eikogram::Ps.validate_file` as the entry points. It checks grammar, language level and unknown names against one profile per target language level (`postscript-level-1`, `postscript-level-2`, `postscript-level-3`).

## eikopixel-png: PNG conformance to the chunk

The `eikopixel-png` lens validates PNG files down to the chunk. It carries 47 chunk validators across the PNG, APNG, MNG and JNG subformats, it checks cyclic-redundancy codes and chunk-ordering rules, and it operates under six profiles with output compatible with pngcheck.

## The Rust hub lenses

The Rust hub crate `claricle` (main after the 0.4.13 release; Cargo.toml 0.4.13) composes the folded lenses of `eikogram-pdf` 0.1.5, `eikogram-cgm`, `eikogram-ps` 0.1.7 and `eikogram-svg` 0.2.4 plus the hub's own PNG and EMF lenses in `claricle::conform`: PDF under the `pdfa4`, `pdfua2` and `wtpdf` profiles, CGM under `webcgm21`, PostScript under `postscript-level-1`, `postscript-level-2` and `postscript-level-3` (the source's `%%LanguageLevel` decides the default), SVG under `svg_2_secure_static` (alias `svg-secure-static`), PNG under `png` (aliases `png-1.2` and `png1`), and EMF under `emf`, `emf-strict` and `emf-tolerant`. A format without a Rust lens answers `Error::NoConformLens` rather than a fake pass. The conformance status matrix lists 22 formats and 73 format-and-profile rows, of which 16 formats have no conform lens (WMF, DIB, QR, PSD and the twelve raster codec formats JPEG, WebP, TIFF, GIF, BMP, AVIF, JPEG XL, HEIC, PNM, TGA, QOI and DDS).

## lens_core: shared diagnostics

The `lens_core` library provides the diagnostics and profiling machinery that the lenses share, so that a finding is rendered the same way whichever lens produced it. It is declared as a runtime dependency by the lens gems.

## Using the lenses in a pipeline

The distinction the lenses enforce has a practical consequence: a converter can be required to emit output that not only renders but passes a conformance profile, and a received file can be examined before it enters a workflow, so that a failure is discovered at the boundary where it can be attributed. The `claricle` gem calls the embedded lenses for its conformance checks. The profile options and diagnostics formats of each lens are documented in their gems' repositories, linked from the [projects page](/projects/).
