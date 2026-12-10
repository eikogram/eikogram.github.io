---
title: "Introducing eikogram: the internal vector image model"
description: "One model per format, transformers strictly between models — the format-neutral vector drawing super-model is now in public build-out."
date: 2026-12-10
author: Eikogram Team
---

Every vector format you have ever converted between — EMF, SVG, PostScript,
PNG — carries its own idea of what a drawing *is*. Tools that treat those
formats as opaque byte streams to be mutated in place lose geometry on every
trip. eikogram takes the opposite position: the drawing is a **model**, and
formats are projections of it.

## The thesis in three rules

1. **One model per format.** EMF, SVG, PNG/DIB — each format gets a typed,
   walkable, serializable model. No format is ever read as opaque bytes.
2. **Transformers between models.** Conversion is a transformer from one
   model to another — strictly model to model, so geometry survives the trip.
3. **SVG is one serialization.** Not the hub, not the truth — one
   serialization among several. The drawing lives in the model; formats are
   views of it.

This is why we call eikogram the *internal* vector image model: it is the
representation everything else is projected from and into.

## The stack

The project is organized as a family of small, single-purpose libraries —
models, transformers, lenses, rasterizers, and conformance checkers — grouped
by role:

- **Models** — typed object trees per format: EMF, PostScript, SVG, and the
  eikogram VIM (vector image model) itself.
- **Transformers** — model-to-model converters such as `emfsvg` and
  `postsvg`, plus `svgpng` for the raster boundary.
- **Lenses** — read-only views that walk a model and answer questions about
  it without mutating anything.
- **Conformance** — `svg_conform` and `png_conform` validate documents
  against format profiles, so "it renders" and "it conforms" are
  distinguishable claims.
- **Rasterization** — deterministic raster output from any model in the
  family.

Browse the full grid on the [projects page](/projects/).

## The engines

The Ruby libraries carry the models today. The high-throughput paths are
being rebuilt as Rust engines:

- `emf-rs` — already parses EMF and EMF+.
- `vectory-rs` — carries the SVG model, the eikogram VIM, and the
  transformers between them.

Both engines are registered as in-build on the
[project grid](https://github.com/eikogram), with CI public from the start.

## What's next

The near-term roadmap is engine completion and the first transformer
benchmarks against the Ruby implementations. This blog will carry release
notes, conformance reports, and notes from the model — and everything we
publish here also flows out as a NewsML-G2 feed for the Ribose news network.

Follow the work in [the org](https://github.com/eikogram), or start with the
[quickstart](/#quickstart).
