---
layout: ../../components/BlogPostLayout.astro
title: "Every figure of a standards document through eikogram"
date: 2026-12-15
description: "A standards document can carry drawings inherited from several generations of tools. The eikogram figure pipeline turns one source into publication outputs with receipts that distinguish checked conformance, failures and unchecked formats."
authors:
  - Eikogram Team
---

## The publication problem

A standards document can outlive the drawing tools that supplied its figures. A revision inherits an EMF diagram from a Windows application, an EPS illustration prepared for print, and an SVG drawing from a newer editor. The document needs to publish to HTML and print, and each figure must reach those targets without requiring the editor to redraw it or maintain separate originals.

Conversion alone does not settle the problem. A file that opens in an image viewer may still violate the requirements of its format, and a successful document build can leave that violation undiscovered. When conformance is assumed from the appearance of the page, the next publishing system becomes the first place a defect is noticed. The publisher needs both a usable figure and a record of what was checked.

The eikogram figure pipeline brings those two products together. claricle provides the conversion surface, and the conformance lenses examine the emitted files. A receipt travels with the outputs so that the decision to publish can be based on the recorded result for each format.

## From document source to publication outputs

In an Asciidoctor or Metanorma workflow, the AsciiDoc source identifies a figure through an image reference. The figure conversion step takes the referenced drawing and produces the formats needed by the publication targets. For the worked example, the input is EMF: the HTML target receives SVG, and the print target receives EPS and PNG. The document processor can then incorporate the appropriate output into the publication.

claricle binds the format models and transformers into one interface. The EMF drawing is read into a model, and the transformers express the drawing in the output formats. PNG is the raster projection, produced through svgpng. This makes the conversion step usable independently of the surrounding document: the same input figure and target selection can be processed and inspected before the document is assembled.

The publication command recorded by the example, run against the pinned eikogram-svg commit before the conversion layer moved to claricle, is:

```sh
bundle exec vectory publish figure.emf --targets html,print --out .
```

It writes the three figure files and `receipt.json`. The receipt records a SHA-256 hash for each output, identifying the emitted bytes. For SVG and PNG it also records the conformance result, profile, validator version and finding count. SVG is checked with the `eikogram-svg-conform` **base** profile; PNG is checked with the `eikopixel-png` **strict** profile. Those profile names make the scope of each verdict explicit.

## One figure, with its evidence

The [document-pipeline guide](/guide/document-pipeline/) follows a small, text-free drawing: a blue square connected to a green circle. Its AsciiDoc source refers to `figure.emf`, and the example keeps that input beside the SVG, EPS and PNG outputs, the receipt, and the generator used to create the original artwork. The source document records the eikogram-svg commit and commands needed to reproduce the run.

The recorded results are deliberately visible. PNG passes the strict profile with `eikopixel-png` 0.1.9 and zero findings. SVG fails the base profile with `eikogram-svg-conform` 0.2.13 and two findings. The eikogram-emfsvg 0.1.5 converter omitted the root `viewBox`; one finding reports the missing attribute, and the other proposes the value `0 0 240.0 120.0`. The guide lists both messages and points to the upstream converter tracking.

The published SVG and receipt preserve that result. The example's publish command exits with status 4 for the failed check while still writing the receipt. A reviewer can therefore see which output failed and inspect the bytes that produced the result. Once the converter fix lands, the outputs, hashes and receipt must be regenerated together using the recorded commands.

EPS has a different boundary. Its receipt says `unchecked`, with the reason `no EPS/PS conformance basis exists (claricle D22)`. Its hash identifies the file; it does not establish conformance. A successful PostScript parse would not supply that missing verdict either.

## What the example establishes

This example demonstrates the publication path for one geometric EMF figure. It does not establish fidelity for every legacy drawing, and the figure receipt does not validate the surrounding standards document. Rendering a preview, checking a format profile and comparing a drawing's geometry answer different questions; a publisher needs to preserve those distinctions when deciding whether an output is acceptable.

Text also introduces an explicit input. PNG output containing text needs fonts supplied through the Ruby API's `fonts:` and `fallback_fonts:` arguments. The renderer does not discover system fonts or supply a default font. A drawing with uncovered text raises a font error; the text-free example works with the empty defaults.

Applying this workflow to every figure means making each conversion and each verdict inspectable. The [guide and worked example](/guide/document-pipeline/) provide the source, outputs and reproduction instructions for that first step, including the failure that still needs to be fixed.
