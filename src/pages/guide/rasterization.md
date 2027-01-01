---
layout: ../../components/GuideLayout.astro
title: "Rasterization"
description: "The projection of a drawing onto the pixel surface is a conversion like any other in the program, and it is held to the same standard of determinism."
---

The `svgpng` library renders an SVG document to PNG, and it treats the projection onto pixels as a conversion with a correctness contract rather than as an incidental rendering step.

## Determinism as a contract

The library renders with explicit font selection and a pinned PNG encoder, and it accepts no input from the filesystem, the network or a system loader, so the bytes it produces depend on nothing outside the call. Two runs of the same drawing through the same version produce the same bytes. This is the property a publication pipeline needs when it must reproduce an image months later, and it is the same discipline the transformers follow when their output is compared byte for byte against a corpus.

## Fonts

Font selection is explicit because host-installed fonts are the most common source of irreproducible raster output. The caller states which fonts the render uses, and the render does not silently substitute what the machine happens to have installed.

## Raster fidelity and tracing

The eikogram super-model carries the rasterisation lane behind its `raster` feature. In eikogram 0.1.5 the lane renders `ClipFromPath` clipping through tiny-skia masks, raster pattern and hatch fills, and embedded PNG/JPEG image compositing; eikogram 0.1.6 adds linear and radial gradient fills through tiny-skia shaders, 0.1.7 rasterizes text runs with supplied fonts (rustybuzz shaping and skrifa outlines), and 0.1.8 adds the enhanced tracing pipeline, text layout (UAX #14 + kinsoku breaks, UAX #9 bidi) and pathops features. The corresponding LossReport entries fire only for unsupported or failed cases; without supplied fonts, text runs remain lossy and are recorded in the LossReport rather than dropped silently. On the pixel side, eikopixel 0.2.1 adds the sixteen ISO 32000-2 / W3C straight-alpha blend modes with source-over compositing and Photoshop-fitted separable resampling, and eikopixel-cms 0.1.0 adds ICC v2/v4 colour management over the Surface.

In the other direction, the `tracing` feature projects an Eikopixel Surface back to a drawing as a polygonal trace with optional simplification and quantisation. The claricle-rs main hub after 0.4.13 wires all fifteen raster formats — PNG, DIB, JPEG, WebP, TIFF, GIF, BMP, AVIF, JPEG XL, HEIC, PSD, PNM, TGA, QOI and DDS — to SVG, EMF, CGM, PDF, PostScript and WMF through it, composing the codec decode losses ahead of the tracer's report. The trace is lossy by construction and reports its loss codes — such as `partial-alpha`, `color-bands`, `small-region`, `polygon-limit`, `vertex-limit` and `color-space` — in the LossReport.

## Packaging

The library ships as a packaged native component, built per platform, so that the determinism of the output does not depend on the configuration of the machine that produces it. The native component is part of the deliverable, in the same manner as the engines described on the [engines page](/guide/engines/).
