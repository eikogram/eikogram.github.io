---
layout: ../../components/GuideLayout.astro
title: "Engines"
description: "The engines carry the performance-critical paths as native code, and the project register states their in-build status for every project rather than leaving it to be inferred."
---

The engines are the native tier of the program. The Ruby libraries carry every capability today; the engines rebuild the performance-critical paths in Rust and are registered as in-build until they release.

## emf-rs: the metafile core

The `emf-rs` engine parses EMF, EMF+, and WMF documents and serves as the native core behind the `emf` model. It already matches the Ruby parser on the valid and corrupt fixture corpora against which compatibility is measured, which means its behavior is defined by the same corpus that defines the Ruby behavior rather than by a separate interpretation of the format.

## vectory-rs: the SVG model, the VIM and the transformers

The `vectory-rs` engine carries the SVG model, the eikogram Vector Image Model (VIM), and the transformers between models. It is the native core toward which the conversion program converges, and the VIM it carries is the format-independent representation of a drawing that every capability of the program operates on.

## Platforms and packaging

Pure Ruby packages run wherever a Ruby runtime exists. Native components do not pretend to be portable; they are compiled and packaged per platform, and the packaging is part of the deliverable. The program spans platforms and architectures by explicit packaging rather than by hope, and the project index states, for each project, which arrangement it uses.

## Measured coverage

Each engine records the figures it was measured against, and the [receipts page](/receipts/) publishes those figures with a provenance sentence beside each one. The page states the corpus an engine ran, the files it parsed and rejected, the round trips it compared byte for byte, and the record types or grammar it decodes, and it states the absence where an engine has recorded no receipt for a measure.

## Status

Both engines are registered as in-build in the project index, and their repositories are linked from the [projects page](/projects/). The status of every project is stated there rather than inferred, and it changes when the release evidence exists, not before.
