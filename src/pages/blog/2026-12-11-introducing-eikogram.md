---
layout: ../../components/BlogPostLayout.astro
title: "Introducing eikogram: the internal vector image model"
date: 2026-12-11
description: "eikogram is a program for vector drawings in which the drawing lives in a model. This post introduces the model, the runtimes that generate images from it, the syntaxes it supports, and the principles the program is built on."
authors:
  - Eikogram Team
---

## The problem

Vector drawing formats do not share a representation of a drawing. The Windows Metafile (WMF) family, which comprises WMF, Enhanced Metafile (EMF) and the EMF+ extension, records a drawing as a sequence of graphics operations. Scalable Vector Graphics (SVG) represents a drawing as a tree of shapes and transformations. PostScript describes a drawing as a program that a page-description interpreter executes, and Encapsulated PostScript (EPS) wraps such a program so that a document can embed it as a figure. Portable Network Graphics (PNG) departs from this company: it stores a raster image, in which the drawing has been projected onto a grid of pixels and the vector structure that produced them is gone.

A tool that treats these formats as opaque byte streams can concatenate, patch and re-encode them, but it cannot faithfully convert between them. The reason is structural. A byte-level tool has no object that represents the drawing, so it has nothing whose geometry can be inspected, transformed and re-expressed in another format's terms, and every conversion it performs is a translation between two encodings without a shared meaning. The errors are also silent: a drawing that survives the conversion still opens and may still render, so the loss discloses itself only when someone examines the geometry that no longer matches the source.

A second failure mode sits inside the tools that do work on structured drawings. Most of them treat SVG as the hub of the vector world, the format through which every other format must pass, which quietly redefines SVG as the canonical form of a drawing. Constructs that the Windows Metafile family records natively are reduced to approximations on the way in, constructs that PostScript expresses precisely are flattened on the way out, and the fidelity of the whole system is bounded by the features of one serialization at one point in its history.

There is a third failure mode, and it is the one that users meet last and remember longest. A converted drawing that opens and renders has passed the weakest check that can be applied to it. Whether the file also conforms to the syntax it claims, with the structures that the specification requires in the places where it requires them, is a separate question, and the tools that answer it are rare, format-bound and difficult to wire into a pipeline. The gap between "it renders" and "it conforms" is where interoperability projects fail.

## The model

eikogram is a program that exists to remove the cause of these failures rather than to treat their symptoms. The program provides an internal vector image model, the eikogram Vector Image Model (VIM), which is a typed, walkable and serializable representation of a drawing that is independent of any serialization format. The VIM is a part of the project in the same sense that the format libraries are: it is carried in the codebase by the eikogram-svg engine alongside the SVG model and the transformers, and the direction of the program is that every capability of eikogram operates on models rather than on bytes.

The program follows three principles, and each of them constrains the design in a way that can be checked. First, each format receives a model of its own, which represents the constructs of that format as typed objects that a program can parse, walk, transform and serialize; the bytes of a file are the input to a parser and the output of a serializer, and they are never the medium in which work is done. Second, conversion between formats is performed by transformers, which operate from one model to another rather than from one byte stream to another; a transformer reads the objects of one model, decides what each object means for the target format, and constructs the objects of the other model, so the geometry passes through the conversion with its meaning intact. Third, no format holds a privileged position in the program, so the drawing lives in the model and each serialization, including SVG, is a projection of it; the fidelity of a conversion is therefore bounded by what the two formats can express, not by what an intermediate hub format happens to support.

This arrangement changes what it means for a conversion to be correct. When both sides of a conversion are models, the correspondence between them can be stated and tested: the transformer produces a target model whose objects stand in a defined relation to the source objects, and the relation can be checked by comparing rendered output byte for byte across a corpus of files, as the eikogram-emfsvg transformer does. Correctness stops being an impression formed by opening the result and becomes a property that a test run confirms or denies.

## The transformers

The transformer libraries carry out the conversions that the model arrangement makes possible, and each of them carries its own compatibility discipline.

The eikogram-emfsvg library converts between EMF and SVG in both directions, with compatibility enforced by strict byte comparisons of rendered output against a pinned corpus of files, so the corpus, and not the judgment of a reviewer, defines what "the same drawing" means for the transformer. The library is a clean-room implementation, written from the format documentation, and it carries no licensing obligation from any other implementation.

The eikogram-postsvg library converts between PostScript, EPS and SVG in both directions without Ghostscript or any other external interpreter. Its design rests on a single typed program model: whether the source was parsed from PostScript or constructed from SVG, the same model results, and a round trip returns the drawing to the state in which it started. The eikogram-postscript library beneath it provides that program model as an independent package, reusable by any tool that reads or writes PostScript.

The claricle library binds the transformer libraries into one surface: it converts EPS, PS, EMF and SVG pairwise and emits PNG output from each, through one command-line tool and one Ruby API. Its purpose is the publication workflow, in which a single figure enters the pipeline in whatever format it arrived in and leaves in every format the publication touches, having passed through models at every step.

## The conformance lenses

The program draws a firm line between rendering and conformance, and it staffs that line with a family of libraries called lenses. A lens is a read-only view that checks a document against the rules of the syntax it claims, rather than against the tolerance of a decoder that happens to accept it.

The eikogram-svg-conform lens validates an SVG document against a profile of requirements and remediates the violations that it finds. The operative profile lives with the consumer, because the requirements that matter depend on the receiving system, and the diagnostics are compatible with SVGCheck, so findings can be compared against an established reference.

The eikopixel-png lens validates PNG files down to the chunk. It carries 47 chunk validators across the PNG, APNG, MNG and JNG subformats, it checks cyclic-redundancy codes and chunk-ordering rules, and it operates under six profiles with output compatible with pngcheck. The lens_core library provides the diagnostics machinery the lenses share, so that a finding is rendered the same way whichever lens produced it.

The distinction has a practical consequence for pipelines: a converter can be required to emit output that not only renders but passes a conformance profile, and a received file can be examined before it enters a workflow, so that a failure is discovered at the boundary where it can be attributed rather than downstream where it can only be observed.

## Rasterization

The projection of a drawing onto the pixel surface is a conversion like any other, and it is held to the same standard of determinism. The svgpng library renders an SVG document to PNG with explicit font selection and a pinned PNG encoder, and it accepts no input from the filesystem, the network or a system loader, so the bytes it produces depend on nothing outside the call. It ships as a packaged native component per platform, so the determinism of the output does not depend on the configuration of the producing machine. Two runs of the same drawing through the same version produce the same bytes, which is the property that a publication pipeline needs when it must reproduce an image months later.

## The engines and the runtimes

The runtimes are the half of the program that turns the models into images, and they are organized in two tiers.

The first tier is Ruby: the models, the transformers, the lenses and the rasterization API are delivered as gems, and they run on any platform that provides a Ruby interpreter. This tier is the complete program, and every conversion that the register describes can be executed with it today.

The second tier is native. The performance-critical paths are being rebuilt as engines in Rust, and they are registered in the project index as in-build. The emf-rs engine parses EMF, EMF+ and WMF documents and serves as the native core behind the eikogram-emf model; it already matches the Ruby parser on the valid and corrupt fixture corpora, so its behavior is defined by the same corpus that defines the Ruby behavior. The eikogram-svg engine carries the SVG model, the VIM and the transformers between models, and it is the native heart toward which the conversion program converges.

The two tiers follow the same principle of portability as the rest of the program. Pure Ruby packages run wherever a Ruby runtime exists. Native components do not pretend to be portable; they are compiled and packaged per platform, and the packaging is part of the deliverable. The program spans platforms and architectures by explicit packaging rather than by hope, and the project index states, for each project, which arrangement it uses.

## The syntaxes

The syntaxes of the program are the drawing formats that its models and transformers speak. The Windows Metafile family is covered by the eikogram-emf model and the emf-rs engine, which read WMF, EMF and EMF+ records into typed objects and serialize them back to binary. The PostScript family is covered by the eikogram-postscript model and the eikogram-postsvg transformer, which read PostScript and EPS and produce SVG in both directions. SVG itself is produced and consumed by the transformers, validated by eikogram-svg-conform, and projected onto the pixel surface by svgpng. PNG is the raster boundary of the program, written by eikogram-svg and svgpng, and examined to the chunk by eikopixel-png, which extends conformance checking to the APNG, MNG and JNG extensions of the format.

The complete matrix of syntaxes and capabilities, with the project that provides each cell, is published on the About page and is generated from the project register, so the matrix cannot drift from the facts that the register states.

## Boundaries

The boundaries of the program are stated as sentences rather than silences. The program does not treat SVG as the canonical representation of a drawing; the VIM holds the drawing, and each format, including SVG, is a projection of it. The program does not convert between byte streams; every conversion path passes through models in both directions. The implementations are clean-room and carry no licensing obligations from the implementations that preceded them. The engines are in development, and the project index states the status of every project rather than leaving it to be inferred. This post introduces the program and its purpose; it does not document the interfaces of the libraries, which are documented in their respective repositories.

## The register

The program is organized by model family across its organizations, and the register on this site is the authoritative statement of what each project is.

| Project | Role | Provides |
|---------|------|----------|
| eikogram-emf | Model | Typed model for WMF, EMF and EMF+ metafiles, with an optional Rust backend |
| eikogram-postscript | Model | Typed program model for PostScript and EPS |
| eikogram-emfsvg | Transformer | EMF and SVG, both directions, byte-compared against a pinned corpus (in claricle 0.3.0 as Claricle::Emfsvg) |
| eikogram-postsvg | Transformer | PostScript, EPS and SVG, both directions, without Ghostscript (in claricle 0.3.0 as Claricle::Postsvg) |
| claricle | Hub | Pairwise conversion across EPS, PS, EMF and SVG, with PNG output, through one API and CLI |
| eikogram-svg-conform | Lens | Profile-based SVG validation with remediation |
| eikopixel-png | Lens | PNG conformance to the chunk, across PNG, APNG, MNG and JNG |
| lens_core | Lens | Shared diagnostics and profiling machinery for the lenses |
| svgpng | Rasterization | Deterministic SVG to PNG rendering with a pinned encoder |
| emf-rs | Engine | Rust parser for EMF, EMF+ and WMF, matching the Ruby corpora |
| eikogram-svg | Format model | The SVG format model, the VIM and the transformers, in Rust |

The program is organized by model family: the eikogram organization on GitHub carries the vector family — the super-model, the format models, the engines, the conformance lenses and this site — and the eikopixel organization carries the raster family. The eikomatrix organization carries two-dimensional matrix symbols, and the eikobar organization carries linear bar codes. The claricle organization is the suite and hub: the claricle gem and its command-line tool compose the family libraries. The program is maintained by Ribose Inc.

## Getting started

The quickstart section of the home page shows the model libraries and the transformers in use, and the projects page presents the full register with role, status and links for every project. A drawing that needs to travel between formats enters the program through claricle or through one of the transformers directly, and it leaves with its geometry, its conformance status and its raster projections all stated rather than assumed.
