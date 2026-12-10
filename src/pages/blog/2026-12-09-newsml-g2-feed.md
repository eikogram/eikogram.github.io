---
layout: ../../components/BlogPostLayout.astro
date: 2026-12-09
authors:
  - Eikogram Team

title: "Eikogram: the internal vector image model"
description: "One model per format, transformers strictly between models — SVG is one serialization among several, and the drawing lives in the model."
---

Vector drawings are commonly exchanged as bytes: an SVG file, an EMF stream, a PNG raster. eikogram treats each format as a projection of a common internal model — one model per format, and transformers that convert strictly between models, never bytes to bytes. The drawing lives in the model; the format is a serialization of it.

The design has a practical consequence: a drawing enters as EMF, SVG, or PNG/DIB, and leaves as any of the others, without byte-level shortcuts that would lose the structure of the drawing in transit. Transformers are verified between models, so a round trip through the internal model preserves the drawing rather than approximating it.

This site now publishes dated news for the project as well: releases, model changes, and notes, published as dated posts and as a machine-readable feed.

eikogram is developed in the open; the gem suite and the model documentation are available through the repository and this site.
