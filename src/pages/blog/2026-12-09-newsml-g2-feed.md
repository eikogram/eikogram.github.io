---
layout: ../../components/BlogPostLayout.astro
title: Eikogram joins the Ribose news network with a NewsML-G2 feed
date: 2026-12-09
description: This site now publishes a dated blog section and emits a static NewsML-G2 feed at /news-data/newsml.xml for ingestion by the Ribose network hub.
authors:
  - Eikogram Team
---

`eikogram.org` now includes a dated blog section under `/blog/` to publish project news and updates alongside the site's model-flow overview and project register.

As part of the static site build, the site emits a machine-readable NewsML-G2 feed at `/news-data/newsml.xml` together with per-article packages under `/news-data/articles/`.

The Ribose network hub (`www.ribose.com`) ingests this feed at build time, with canonical links on each item pointing back to the corresponding post URL on `https://eikogram.org`.
