---
layout: ../../components/GuideLayout.astro
title: "Getting started"
description: "The released Ruby libraries install as gems and run on any platform that provides a Ruby interpreter; the native components ship as per-platform packages."
---

The Ruby libraries of the program are published as gems, and they run on any platform that provides a Ruby interpreter. The library that carries an optional compiled backend and the library that renders raster output ship native components as per-platform packages, so no compilation step is required on the supported platforms.

## Installation

Each library installs independently with RubyGems:

```sh
gem install claricle
gem install eikogram-svg
gem install eikopixel-png
```

The `claricle` gem carries the transformer layer and provides one command-line tool and one Ruby API over the package map, which makes it the usual entry point for conversions. The conformance lenses are embedded in the format-model gems — `eikogram-svg`, `eikogram-pdf`, `eikogram-cgm`, `eikogram-emf` and `eikogram-ps` — and `eikopixel-png` provides the PNG lens.

## What runs where

The pure Ruby packages, which include the model libraries, the claricle gem and its transformers, and the lenses, run wherever a Ruby runtime exists. The `svgpng` renderer and the `eikogram-emf` model's optional backend carry compiled components, and those components are packaged per platform; the packaging is part of the deliverable rather than a build step left to the reader.

## The first conversion and the first check

A conversion moves a drawing from one format to another through the claricle transformers, and a conformance check examines a document against the syntax it claims. The interfaces of each library, including the command-line tool of `claricle` and the profile options of the embedded lenses and `eikopixel-png`, are documented in their repositories: the [projects page](/projects/) links every one of them.

The [models page](/guide/models/) explains what the parsers produce, the [transformers page](/guide/transformers/) explains how conversions are disciplined, and the [lenses page](/guide/lenses/) explains the difference between a document that renders and a document that conforms.
