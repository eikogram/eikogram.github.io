---
layout: ../../components/GuideLayout.astro
title: "Lenses"
description: "The lens libraries check a document against the rules of the syntax it claims, rather than against the tolerance of a decoder that happens to accept it."
---

The program draws a firm line between rendering and conformance, and the lens libraries staff that line. A lens is a read-only view that checks a document against the rules of the syntax it claims. A converted drawing that opens and renders has passed the weakest check that can be applied to it; whether it conforms is a separate question, and the lenses answer it.

## eikogram-svg-conform: SVG profiles and remediation

The `eikogram-svg-conform` lens validates an SVG document against a profile of requirements and remediates the violations that it finds. The operative profile lives with the consumer of the library, because the requirements that matter depend on the receiving system. The diagnostics are compatible with SVGCheck, so findings can be compared against an established reference.

## eikopixel-png-conform: PNG conformance to the chunk

The `eikopixel-png-conform` lens validates PNG files down to the chunk. It carries 47 chunk validators across the PNG, APNG, MNG and JNG subformats, it checks cyclic-redundancy codes and chunk-ordering rules, and it operates under six profiles with output compatible with pngcheck.

## lens_core: shared diagnostics

The `lens_core` library provides the diagnostics and profiling machinery that the lenses share, so that a finding is rendered the same way whichever lens produced it. It is declared as a runtime dependency by the lens gems.

## Using the lenses in a pipeline

The distinction the lenses enforce has a practical consequence: a converter can be required to emit output that not only renders but passes a conformance profile, and a received file can be examined before it enters a workflow, so that a failure is discovered at the boundary where it can be attributed. The profile options and diagnostics formats of each lens are documented in their repositories, linked from the [projects page](/projects/).
