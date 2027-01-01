/**
 * The guide register: the core guide pages, the migration guides, the
 * whitepapers and the integration guides.
 *
 * `GuideLayout` builds its sidebar from `GUIDE_SECTIONS`, and the site footer
 * links the new pages from `GUIDE_FOOTER_LINKS`. Every path here is a real
 * Astro route; `test/ia.spec.ts` checks the built pages.
 */

export type GuideGroupKey = 'core' | 'migration' | 'whitepapers' | 'integration';

export interface GuidePage {
  path: string;
  /** Short label shown in the guide sidebar. */
  label: string;
  group: GuideGroupKey;
  /** Full page title; declared for the pages added in the 2027 guide set. */
  title?: string;
  /** Meta description; declared for the pages added in the 2027 guide set. */
  description?: string;
  /** Short label shown in the site footer. */
  footerLabel?: string;
}

export interface GuideSection {
  key: GuideGroupKey;
  label: string;
  pages: GuidePage[];
}

export const GUIDE_SECTIONS: GuideSection[] = [
  {
    key: 'core',
    label: 'Guide',
    pages: [
      { path: '/guide/', label: 'Overview', group: 'core' },
      { path: '/guide/getting-started/', label: 'Getting started', group: 'core' },
      { path: '/guide/models/', label: 'Models', group: 'core' },
      { path: '/guide/transformers/', label: 'Transformers', group: 'core' },
      { path: '/guide/lenses/', label: 'Lenses', group: 'core' },
      { path: '/guide/rasterization/', label: 'Rasterization', group: 'core' },
      { path: '/guide/engines/', label: 'Engines', group: 'core' },
      { path: '/guide/conversion-receipts/', label: 'Conversion receipts', group: 'core' },
      { path: '/guide/document-pipeline/', label: 'Document pipeline', group: 'core' },
    ],
  },
  {
    key: 'migration',
    label: 'Migration guides',
    pages: [
      {
        path: '/guide/migrating-from-ghostscript/',
        label: 'From Ghostscript',
        footerLabel: 'Ghostscript migration',
        group: 'migration',
        title: 'Migrating from Ghostscript to claricle',
        description:
          'How to replace Ghostscript’s EPS, PostScript and PDF rendering jobs with claricle: conversions to SVG and raster formats, LossReports, conformance lenses and verifiable receipts, with the boundaries stated.',
      },
      {
        path: '/guide/migrating-from-imagemagick/',
        label: 'From ImageMagick',
        footerLabel: 'ImageMagick migration',
        group: 'migration',
        title: 'Migrating from ImageMagick to claricle',
        description:
          'How to move ImageMagick’s vector, document and raster conversion jobs to claricle’s 17-format, 289-pair model-native matrix, deterministic LossReports, conformance lenses and receipts — while keeping ImageMagick for pixel editing.',
      },
      {
        path: '/guide/migrating-from-vectory/',
        label: 'From vectory',
        footerLabel: 'vectory migration',
        group: 'migration',
        title: 'Migrating from vectory to claricle',
        description:
          'vectory is retired: the Ruby SVG library is now eikogram-svg 0.14.12 (module Eikogram::Svg) and the hub, CLI, Publish, PNG render options and Asciidoctor extension live in the claricle gem 0.3.15 and the claricle crate 0.4.12 — mapped class by class, error by error and option by option.',
      },
    ],
  },
  {
    key: 'whitepapers',
    label: 'Whitepapers',
    pages: [
      {
        path: '/guide/webcgm-s1000d-ata/',
        label: 'WebCGM for S1000D/ATA',
        footerLabel: 'WebCGM for S1000D/ATA',
        group: 'whitepapers',
        title: 'S1000D / ATA WebCGM ↔ SVG with claricle',
        description:
          'WebCGM 2.1 conformance, clear-text CGM inspection and the CGM ↔ SVG, PDF, EMF, PostScript and raster conversions for S1000D and ATA illustrations — with the shipped profile and the roadmap boundary stated.',
      },
      {
        path: '/guide/pdf-a4-ua2-wtpdf/',
        label: 'PDF/A-4, UA-2 and WTPDF',
        footerLabel: 'PDF/A-4, UA-2 & WTPDF',
        group: 'whitepapers',
        title: 'PDF/A-4, PDF/UA-2 and WTPDF archival and accessibility with eikogram-pdf 0.8.19',
        description:
          'The eikogram-pdf 0.8.19 conformance lens covers 11 PDF/A flavours, PDF/UA-1 and PDF/UA-2, and WTPDF wt1a/wt1r, with 180/180 veraPDF 1.30.2 parity verdicts across 12 flavours and the generation, editing and signing boundary stated.',
      },
      {
        path: '/guide/ai-agent-graphics-pipelines/',
        label: 'AI-agent pipelines',
        footerLabel: 'AI-agent pipelines',
        group: 'whitepapers',
        title: '2027 AI-agent graphics pipelines: MCP, conversion, repair and receipts',
        description:
          'A deterministic graphics toolchain for agents: claricle-mcp with five tools including claricle_repair, the claricle WASM hub npm package (renamed from claricle-wasm), deterministic SVG repair, conversion receipts with Ed25519 signatures, and the validate → repair → convert → receipt workflow.',
      },
      {
        path: '/guide/clean-room-no-gpl/',
        label: 'Clean-room, no GPL',
        footerLabel: 'Clean-room, no GPL',
        group: 'whitepapers',
        title: 'Clean-room, no-GPL conversion',
        description:
          'The permissive, clean-room stack behind eikogram and claricle: BSD-licensed packages, pure-Rust raster codecs with their dependency licences (jixel instead of AGPL jxl-encoder), and the places a C compiler is still involved.',
      },
    ],
  },
  {
    key: 'integration',
    label: 'Integration',
    pages: [
      {
        path: '/guide/metanorma-figure-pipeline/',
        label: 'Metanorma & Asciidoctor',
        footerLabel: 'Metanorma figure pipeline',
        group: 'integration',
        title: 'Metanorma and Asciidoctor figure pipeline integration',
        description:
          'How to convert, validate and receipt figure formats in an Asciidoctor or Metanorma build with the claricle CLI, its conversion receipts, the claricle 0.3.15 Asciidoctor extension and the eikogram-svg SVG-only extension.',
      },
    ],
  },
];

export const GUIDE_PAGES: GuidePage[] = GUIDE_SECTIONS.flatMap((section) => section.pages);

/** The 2027 guide set wired into the footer (migration, whitepapers and integration). */
export const GUIDE_FOOTER_LINKS: { href: string; label: string }[] = [
  ...GUIDE_SECTIONS.filter((section) => section.key !== 'core').flatMap((section) =>
    section.pages.map((page) => ({ href: page.path, label: page.footerLabel ?? page.label })),
  ),
  { href: '/developers/quickstarts/', label: 'Quickstarts & MCP clients' },
];
