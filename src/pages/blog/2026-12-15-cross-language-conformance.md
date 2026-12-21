---
layout: ../../components/BlogPostLayout.astro
title: "One corpus, many implementations: cross-language conformance for the claricle engines"
date: 2026-12-15
description: "Each format family in the claricle program now has one shared test suite, with one expectations manifest, that its Ruby gem and its Rust engine both consume. This post introduces the suite model, the oracles that produce the expectations, and what a conformance claim in the program now means."
authors:
  - Eikogram Team
---

## The problem

A parsing library earns trust the same way a compiler does: over a corpus. The trust decays quickly, though, when the corpus lives inside one repository. The fixtures that a Ruby gem curates drift away from the fixtures its Rust engine curates, because each tree adds cases for its own bugs; the expectations that one implementation records are assertions in that implementation's test language, which the other implementation cannot read; and a claim of conformance that cannot be checked from outside the repository is indistinguishable from a claim that was never checked. The emf program already measured this failure mode: the eikogram-emf gem and the emf-rs engine each carried their own fixture trees, and reconciling what the two trees said about the same files cost more than the files were worth.

The second problem is language. A corpus that only Ruby can execute excludes the Rust engine, and a corpus that only Rust can execute excludes the gem, so the corpus that both can share must carry its expectations as data rather than as code. The expectations must also say who produced them, because an expectation without a producer is an opinion.

## The suite model

Each format family in the claricle program now has one shared test-suite repository, and every implementation of that format consumes the same repository. The suite carries three things. The corpus holds the fixture files themselves, committed as bytes: real-world documents where they exist, and deterministic synthetic files that exercise specific grammar rules where they do not. The expectations manifest records, for every fixture, a SHA-256 digest that pins the bytes, together with the observations that a reference implementation made when it processed the file: whether it parsed, what version it detected, how many records it decoded, and which typed error it produced when it rejected the file. A validation script checks the corpus against the manifest and depends on no library, so a consumer in any language can prove the corpus intact before running its own checks.

The manifest records observations, not prescriptions, and it names the implementation that made them. That implementation is the oracle: the most authoritative implementation of the format in the program, whose behavior the other implementations must reproduce. Where the oracle reads a file, a conforming implementation reads the same file with the same structure; where the oracle rejects a file with a typed error, a conforming implementation rejects it with a typed error too, and no input in the corpus causes any implementation to terminate abnormally.

## The oracles

The four suites take their expectations from four different kinds of authority, and the difference is deliberate.

The PDF suite, eikogram/eikogram-pdf-testsuite, takes them from eikogram-pdf, the pure-Ruby PDF library that sources its object model from the Arlington PDF Model and that serves as the reference implementation for the program's Rust port, pdf-rs. Its corpus carries the thirteen exemplar files of ISO 32000-2 Annex H, including their incremental updates and their deliberately imprecise cross-reference offsets, alongside synthetic fixtures for the lexical corners: escaped names, hexadecimal strings with an odd nibble count, octal escapes that mask to one octet, streams whose declared length self-validates, and streams whose length lies. The manifest records twenty-four fixtures, and pdf-rs matches the oracle on every one of them, including the merged entry counts of files whose cross-reference chains span several revisions.

The EMF suite, eikogram/eikogram-emf-testsuite, takes them from the emf-rs engine itself, which is the most complete EMF, WMF and EMF+ implementation in the program. Its forty-seven fixtures mix real-world metafiles, files that are corrupt in specific documented ways, and synthetic files that each trigger one typed rejection. The manifest records, for every parsed file, the decoded record count and whether serialization round-trips byte-identically, because for metafiles the round-trip is the correctness backbone: a document that the engine cannot write back to the bytes it was read from has been understood only partially.

The CGM suite, eikogram/eikogram-cgm-testsuite, takes its expectations from construction. The Computer Graphics Metafile (CGM) binary encoding defines its element framing exactly, so the generator writes each fixture byte by byte from the framing rules and records the element count that a conforming framer must produce; the three truncated fixtures in the corpus must be rejected with typed errors rather than guessed at.

The SVG suite, eikogram/eikogram-svg-testsuite, takes them from the eikogram-svg-rs engine, whose measured receipts over its corpus — parse outcome, serialization idempotence, and the loss-ledger entries that its Vector Image Model conversion reports — become the manifest that the eikogram-svg gem and any other consumer must match.

## What conformance means now

Each Rust engine carries an integration test that locates the shared suite, walks the corpus, and asserts its own observations against the manifest; the engines' continuous integration checks the suite out alongside the engine and runs that gate on Linux on two architectures, on macOS on two architectures, and on Windows. The Windows target earned its place the hard way: git's line-ending conversion silently rewrote the binary fixtures on checkout, which changed their digests and failed the manifests, and the suites now pin their corpora as binary so the bytes a consumer receives are the bytes the oracle measured. The Ruby gems consume the same corpus and manifest directly, and the eikogram-pdf oracle runs the full PDF corpus on every platform as part of the suite's own continuous integration, which is what makes the PDF expectations reproducible rather than historical.

A conformance claim in the program therefore has a fixed shape. It names a corpus that any party can download, a manifest that names its oracle, a digest check that proves the bytes, and a result: matched or not. The emf-rs engine matches its oracle on all forty-seven metafile fixtures; pdf-rs matches eikogram-pdf on all twenty-four PDF fixtures; cgm-rs frames all four valid CGM fixtures to the recorded element counts and rejects all three truncated ones with typed errors. Those sentences are checkable, and the machinery that checks them is public.
