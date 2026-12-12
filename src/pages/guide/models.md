---
layout: ../../components/GuideLayout.astro
title: "Models"
description: "The model libraries parse formats into typed, walkable, serializable objects, and every other capability of the program operates on those objects rather than on bytes."
---

The model libraries turn the bytes of a format into typed objects that a program can inspect, transform, and write back. Every conversion, conformance check, and rasterization in the program operates on these models rather than on the raw bytes, which is the property that lets geometry survive a conversion.

## emf: the Windows Metafile family

The `emf` library is a clean-room Ruby parser that reads Microsoft metafile records into an object-oriented domain model and serializes the model back to binary. It covers WMF, EMF, and the EMF+ extension, and it carries an optional Rust native backend that accelerates parsing on the platforms where the backend is packaged.

## postscript: PostScript and EPS

The `postscript` library is a pure-Ruby parser with a typed domain model and serializer for PostScript and Encapsulated PostScript (EPS). It produces the typed program model that the `postsvg` transformer consumes, and it is independently reusable by any tool that reads, writes, or transforms PostScript.

## What a model provides

A model represents the constructs of its format as objects: records in the metafile family, program structure and operators in the PostScript family. Because the constructs are typed, a program can walk the drawing and decide what each construct means for another format; that decision is the work of the [transformers](/guide/transformers/). Because the models serialize, a parsed document can be written back, which is what makes round trips and byte comparisons possible.
