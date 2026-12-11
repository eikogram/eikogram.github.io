---
layout: ../../components/BlogPostLayout.astro
title: "Introducing eikogram: the internal vector image model"
date: 2026-12-11
description: "eikogram is a program that provides a format-neutral vector image model, in which each drawing format is represented as a typed model and all conversion passes through transformers between models."
authors:
  - Eikogram Team
---

## The problem

Vector drawing formats do not share a representation of a drawing. The Windows Metafile (WMF) family, which comprises WMF, Enhanced Metafile (EMF) and the EMF+ extension, records a drawing as a sequence of graphics operations. Scalable Vector Graphics (SVG) represents a drawing as a tree of shapes and transformations, and PostScript describes a drawing as a program that a page-description interpreter executes. A tool that treats these formats as opaque byte streams can re-encode them, but it cannot preserve geometry across a conversion, because the bytes do not carry a representation of the drawing that the tool can inspect.

## The model

eikogram is a program that provides an internal vector image model (VIM), which is a typed, walkable and serializable representation of a drawing that is independent of any serialization format. The program follows three principles: each format receives a model of its own, which represents the constructs of that format as typed objects that a program can parse, walk and serialize; conversion between formats is performed by transformers, which operate from one model to another rather than from one byte stream to another; and no format holds a privileged position in the program, so that the drawing lives in the model and each serialization, including SVG, is a projection of it.

## The libraries

The libraries of the program are developed in the claricle organization on GitHub, and this site registers every library with its role and release status on the projects page. The model libraries are emf, which reads WMF, EMF and EMF+ records into a typed object model and serializes the model back to binary, and postscript, which reads PostScript and Encapsulated PostScript (EPS) sources into a typed program model. The transformer libraries are emfsvg, which converts between EMF and SVG in both directions, postsvg, which converts between PostScript and SVG in both directions and produces the same program model from either source, and vectory, which converts EPS, PS, EMF and SVG pairwise and emits Portable Network Graphics (PNG) output from each. The lens libraries apply conformance views to documents: svg_conform validates an SVG document against a profile of requirements and remediates the violations that it finds, and png_conform validates a PNG file down to the chunk with 47 chunk validators across the PNG, APNG, MNG and JNG subformats. The rasterization library svgpng renders an SVG document onto the pixel surface with explicit font selection and a pinned PNG encoder, so that raster output is reproducible byte for byte.

## The engines

The Ruby libraries carry the released models of the program. The high-throughput paths are being rebuilt as engines in Rust: emf-rs parses EMF, EMF+ and WMF documents and serves as the native core behind the emf model, and vectory-rs carries the SVG model, the VIM and the transformers between models. Both engines are registered as in-build in the project index, and emf-rs already matches the Ruby parser on the valid and corrupt fixture corpora against which compatibility is measured.

## Boundaries

The program does not treat SVG as the canonical representation of a drawing; the VIM holds the drawing, and each format, including SVG, is a projection of it. This post introduces the program and its purpose; it does not document the interfaces of the libraries, which are documented in their respective repositories.

## This blog

This blog publishes project news and documentation summaries for the program. The posts are additionally emitted as a NewsML-G2 feed at `/news-data/newsml.xml`, which the Ribose network hub at www.ribose.com ingests at build time and from which it republishes posts with canonical links pointing back to this site. The quickstart section of the home page demonstrates the model libraries and the transformers in use.
