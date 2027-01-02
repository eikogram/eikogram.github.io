---
layout: ../../components/GuideLayout.astro
title: "The canonical serialization contract"
description: "The same model produces the same bytes when the serializer version, output format and options are fixed."
---

Two files can draw the same figure and still have different checksums. An extra decimal place in a coordinate, a new identifier for a clipping path or a creation date in a header changes the bytes a publication pipeline compares.

Canonical serialization makes those bytes part of the compatibility contract. For a given writer version, format and set of options, the same model produces the same bytes even in a fresh process. The order of drawing operations belongs to the model because it determines which marks cover earlier ones. The writer fixes the spelling of numbers, the order of attributes and the allocation of identifiers, and it never consults the clock.

## Scalable Vector Graphics (SVG)

The [PostScript transformer](https://github.com/eikogram/eikogram-postsvg) writes drawing elements in painting order and attributes in a fixed order for each element. It places definitions before the drawing and assigns identifiers as it registers each definition. Each document starts with separate counters for `clip1`, `grad1` and `pattern1`. A second use of the same clip path refers to the first definition. The number formatter writes up to four fractional digits and drops trailing zeros.

The [metafile transformer](https://github.com/eikogram/eikogram-emfsvg) offers an optional canonical SVG pass. It writes namespace declarations first, then `id`, then the remaining attributes in qualified name order. It assigns identifiers in document order and rewrites local references to match. Geometry and presentation values round to four decimal places, with ties going to the even digit. The writer trims trailing fractional zeros, drops comments and processing instructions, and preserves whitespace in text. A second pass produces identical bytes.

## Enhanced Metafile (EMF) and Windows Metafile (WMF)

When the transformer converts SVG back to EMF, drawing operations become an ordered sequence of records. The [metafile serializer](https://github.com/eikogram/eikogram-emf-ruby) writes the records in model order using fixed-width binary fields and adds no timestamp. With `canonical: true`, it recomputes the EMF byte and record counts and the handle table size. It zeroes the specified reserved fields and alignment padding. It copies raw records, opaque gaps in the header and trailing bytes verbatim.

EMF+ frames stay in their original comments and in their original order. The writer pads edited bodies with zeros to a four-byte boundary. WMF records align on 16-bit words. The writer recomputes the file size, the size of the largest record and the checksum of a placeable header, and preserves trailing bytes.

## PostScript and Encapsulated PostScript (EPS)

The [PostScript serializer](https://github.com/eikogram/eikogram-postscript-ruby) starts with `%!PS-Adobe-3.0` for PostScript and `%!PS-Adobe-3.0 EPSF-3.0` for EPS. The creator precedes the bounding boxes, title, page count, language level and resource lists. Other comments keep their source order. With `canonical: true`, the writer omits `%%CreationDate` even when the source supplies it. The default mode preserves supplied dates for round trips.

Statements keep program order and dictionaries keep insertion order. Numbers use a decimal point for fractions and at most four fractional digits. For example, `1.2300` becomes `1.23` and `-0.00001` becomes `0`. The file ends with `%%EOF` and a newline.

## Portable Network Graphics (PNG)

The [rasterizer](https://github.com/claricle/svgpng) takes the SVG bytes, rendering options and font bytes as inputs. Its pinned encoder writes rows from top to bottom without interlacing. Each pixel has four eight-bit channels for red, green, blue and alpha. The encoder applies no scanline filter and uses compression level 9. These choices fix the compressed bytes even when several encodings could represent the same pixels.

The PNG signature precedes the header (`IHDR`), the optional color declaration (`sRGB` or `iCCP`), the image data (`IDAT`) and the end marker (`IEND`), in that order. The encoder omits the modification time (`tIME`). The default output carries no color declaration.

## Checking the contract

The two SVG transformers check the contract in different ways. For a fixed sample of drawings, eikogram-emfsvg compares canonical SVG bytes with committed SVG files. A separate test converts the same metafile twice in one process and compares the two results byte for byte.

For each PostScript input expected to convert successfully, eikogram-postsvg runs the conversion twice in the same process. It compares both outputs with the reference SVG file and checks the SHA-256 digest of that file against the value in the manifest.
