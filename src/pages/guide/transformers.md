---
layout: ../../components/GuideLayout.astro
title: "Transformers"
description: "The transformer libraries convert from one model to another, and each carries its own compatibility discipline: byte comparisons against pinned corpora, shared program models, and a single pipeline surface."
---

The transformers convert a drawing from one format's model to another's. Because both endpoints of every conversion are models, the correspondence between them can be stated and tested, and each transformer in the program carries the discipline that tests it. Since claricle 0.3.0 the two transformers ship inside the `claricle` gem as `Claricle::Emfsvg` and `Claricle::Postsvg`; their standalone gems are code-frozen.

## Claricle::Emfsvg: EMF and SVG

The EMF to SVG transformer, formerly the `eikogram-emfsvg` gem, converts between Enhanced Metafile (EMF) and SVG in both directions. Its compatibility is enforced by strict byte comparisons of rendered output against a pinned corpus of files, so the corpus, and not the judgment of a reviewer, defines what the same drawing means for the transformer. The implementation is clean-room, written from the format documentation, and it carries no licensing obligation from any other implementation.

## Claricle::Postsvg: PostScript, EPS and SVG

The PostScript transformer, formerly the `eikogram-postsvg` gem, converts between PostScript, EPS and SVG in both directions without Ghostscript or any other external interpreter. Its design rests on a single typed program model: whether the source was parsed from PostScript or constructed from SVG, the same model results, and a round trip returns the drawing to the state in which it started.

## claricle: the hub surface

The `claricle` library is the hub surface: it carries the transformer layer itself, detects the format of a file from its bytes, inspects and checks it, and converts SVG, EMF, EPS and PS pairwise, through one command-line tool and one Ruby API. Its purpose is the publication workflow, in which a single figure enters the pipeline in whatever format it arrived and leaves in every format the publication touches.

## Conversion discipline

The program does not convert between byte streams; every conversion path passes through models in both directions. The compatibility of each transformer is a measured property rather than a claim, and the [engines page](/guide/engines/) describes the native cores that carry the same conversions at higher throughput as they reach release.
