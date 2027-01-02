import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PROJECTS, type Format } from '../src/data/projects';
import { BENCHMARKS } from '../src/data/benchmarks';
import { formatBytes, formatMs } from '../src/data/measurements';
import receipts from '../src/data/receipts.json';
import { FIGURE_PIPELINE_BASE, FIGURE_PIPELINE_RECEIPT as receipt } from '../src/data/figure-pipeline';

/**
 * The quickstart snippets must point at projects that exist in the register,
 * and every released project in the register must be reachable from the site
 * (featured on the home grid or listed on the projects page — the projects
 * page lists everything, so we assert the register is complete there).
 */
describe('site sanity', () => {
  it('builds the benchmark histories, About safety statement and guides with every published file and receipt', () => {
    // Keep this build separate from the NewsML spec's dist directory.
    const outDir = mkdtempSync(join(tmpdir(), 'eikogram-guide-'));
    try {
      execFileSync('node', ['node_modules/astro/bin/astro.mjs', 'build', '--outDir', outDir], { stdio: 'pipe' });
      const benchmarks = readFileSync(join(outDir, 'benchmarks/index.html'), 'utf8');
      const home = readFileSync(join(outDir, 'index.html'), 'utf8');
      for (const tag of ['header', 'footer']) {
        const region = home.match(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?</${tag}>`))?.[0];
        expect(region, tag).toContain('href="/benchmarks/"');
      }
      const articles = benchmarks.match(/<article\b[^>]*>[\s\S]*?<\/article>/g) ?? [];
      for (const { project, cases, sample } of BENCHMARKS) {
        expect(PROJECTS).toContain(project);
        for (const { id, budget, points } of cases) {
          const key = `${project.id}-${id}`;
          const article = articles.find((entry) => entry.includes(`id="${key}"`));
          expect(article, key).toBeDefined();
          const summary = article!.split('<details')[0];
          const latest = points[points.length - 1];
          expect(summary.includes('Sample')).toBe(sample);
          expect(summary).toContain(formatMs(latest.median_ms));
          expect(summary).toContain(formatBytes(latest.peak_rss_bytes));
          if (budget) {
            expect(summary).toContain(formatMs(budget.median_ms));
            expect(summary).toContain(formatBytes(budget.peak_rss_bytes));
            const exceeded = Number(latest.median_ms > budget.median_ms) +
              Number(latest.peak_rss_bytes > budget.peak_rss_bytes);
            expect(summary.match(/Over budget/g) ?? []).toHaveLength(exceeded);
          } else {
            expect(summary.match(/No budget yet/g)).toHaveLength(2);
            expect(summary).not.toContain('Over budget');
          }
          const rows = article!.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/g)?.slice(1);
          expect(rows).toHaveLength(points.length);
          points.forEach((point, index) => {
            expect(rows![index]).toContain(point.date);
            expect(rows![index]).toContain(formatMs(point.median_ms));
            expect(rows![index]).toContain(formatBytes(point.peak_rss_bytes));
          });
        }
      }
      const about = readFileSync(join(outDir, 'about/index.html'), 'utf8');
      const safety = about.match(/<section\b[^>]*>\s*<h2\b[^>]*>Parser safety<\/h2>[\s\S]*?<\/section>/)?.[0];
      expect(safety, 'About page parser safety section').toBeDefined();
      for (const engine of receipts.engines.filter((entry) => entry.fuzz.targets.length === 0)) {
        expect(safety, `${engine.engine} has no recorded fuzz targets`).not.toContain(engine.engine);
      }
      for (const parser of ['emf-rs', 'eikogram-postscript', 'eikogram-postsvg', 'eikogram-svg-conform', 'eikopixel-png']) {
        expect(safety).toContain(parser);
      }
      for (const guarantee of ['no panics', 'typed errors only', 'bounded memory']) {
        expect(safety).toContain(guarantee);
      }
      const html = readFileSync(join(outDir, 'guide/document-pipeline/index.html'), 'utf8');
      const overview = readFileSync(join(outDir, 'guide/index.html'), 'utf8');
      const rasterization = readFileSync(join(outDir, 'guide/rasterization/index.html'), 'utf8');
      const contract = readFileSync(join(outDir, 'guide/determinism/index.html'), 'utf8');
      const link = 'href="/guide/determinism/"';
      expect(overview.match(/<table\b[^>]*>[\s\S]*?<\/table>/)?.[0]).toContain(link);
      expect(rasterization.match(/<h2\b[^>]*>Determinism as a contract<\/h2>([\s\S]*?)<h2\b/)?.[1]).toContain(link);
      for (const format of ['SVG', 'EMF', 'WMF', 'PostScript', 'EPS', 'PNG']) {
        expect(contract, format).toContain(format);
      }
      expect(contract).toContain('<code>%!PS-Adobe-3.0</code> for PostScript');
      expect(contract).toContain('<code>%!PS-Adobe-3.0 EPSF-3.0</code> for EPS');
      const checks = contract.match(/<h2\b[^>]*>Checking the contract<\/h2>([\s\S]*?)<\/div>/)?.[1];
      expect(checks).toMatch(/eikogram-emfsvg[^.]*canonical SVG bytes[^.]*committed SVG files/);
      expect(checks).toMatch(/eikogram-postsvg[^.]*twice in the same process/);
      expect(checks).toMatch(/reference SVG file[^.]*SHA-256[^.]*manifest/);
      expect(checks).not.toContain('A fresh process serializes');
      expect(overview).toContain('href="/guide/document-pipeline/"');
      for (const path of ['source.adoc', receipt.input, 'receipt.json', ...receipt.outputs.map((output) => output.path)]) {
        const url = `${FIGURE_PIPELINE_BASE}${path.replace(/^\.\//, '')}`;
        expect(html, path).toContain(`href="${url}"`);
        expect(readFileSync(join(outDir, url)).length, path).toBeGreaterThan(0);
      }
      for (const output of receipt.outputs) {
        const row = html.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/g)?.find((entry) => entry.includes(output.sha256));
        expect(row, output.path).toBeDefined();
        expect(row).toContain(`>${output.conformance.status}<`);
        expect(row).toContain(output.conformance.profile ?? output.conformance.reason!);
        if (output.conformance.validator_version) {
          expect(row).toContain(output.conformance.validator_version);
          expect(row).toContain(`>${output.conformance.findings_count}<`);
        }
      }
      expect(html).toContain('fails two base-profile checks today');
      expect(html).toContain('https://github.com/eikogram/eikogram-emfsvg/issues');
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  }, 120_000);

  it('the guide makes no throughput or speed comparison', () => {
    const dir = 'src/pages/guide';
    for (const page of readdirSync(dir)) {
      const text = readFileSync(join(dir, page), 'utf8').replace(/\s+/g, ' ').toLowerCase();
      expect(text, page).not.toContain('higher throughput');
      expect(text, page).not.toContain('faster than');
    }
  });

  it('the featured grid is a subset of the register', () => {
    const featured = PROJECTS.filter((p) => p.featured);
    expect(featured.length).toBeGreaterThan(0);
    expect(featured.length).toBeLessThan(PROJECTS.length);
  });

  it('every project link uses https', () => {
    for (const p of PROJECTS) {
      expect(p.github.startsWith('https://')).toBe(true);
      if (p.site) expect(p.site.startsWith('https://')).toBe(true);
      if (p.rubygems) expect(p.rubygems.startsWith('https://')).toBe(true);
    }
  });

  it('the register includes the core roles the thesis needs', () => {
    // the thesis requires at least: the super-models, a format model for EMF
    // and one for SVG, the hub, transformers, a lens, and rasterization
    const names = PROJECTS.map((p) => p.name);
    for (const required of [
      'eikogram-emf',
      'eikogram-postscript',
      'eikogram-svg',
      'eikogram',
      'eikopixel',
      'claricle',
      'eikogram-emfsvg',
      'eikogram-postsvg',
      'eikogram-svg-conform',
      'eikopixel-png',
      'svgpng',
    ]) {
      expect(names, `${required} missing from the register`).toContain(required);
    }
  });

  it('the Rust engines carry their release status and published crate', () => {
    const published: Record<string, string> = {
      'pdf-rs': 'eikogram-pdf',
      'cgm-rs': 'eikogram-cgm',
      'postscript-rs': 'eikogram-postscript',
      'png-rs': 'eikopixel-png',
    };
    for (const [name, crate] of Object.entries(published)) {
      const p = PROJECTS.find((x) => x.name === name);
      expect(p, `${name} missing`).toBeDefined();
      expect(p?.status).toBe('released');
      expect(p?.crate).toBe(crate);
      expect(p?.language).toBe('rust');
    }
    const emf = PROJECTS.find((x) => x.name === 'emf-rs');
    expect(emf, 'emf-rs missing').toBeDefined();
    expect(emf?.status).toBe('in-build');
    expect(emf?.language).toBe('rust');
  });

  it('eikogram-svg is the published Rust format model', () => {
    const p = PROJECTS.find((x) => x.name === 'eikogram-svg');
    expect(p, 'eikogram-svg missing').toBeDefined();
    expect(p?.role).toBe('format-model');
    expect(p?.status).toBe('released');
    expect(p?.crate).toBe('eikogram-svg');
    expect(p?.language).toBe('rust');
  });

  it('the QR family registers its engine, Ruby binding and in-build bindings', () => {
    const engine = PROJECTS.find((x) => x.name === 'qr-rs');
    expect(engine, 'qr-rs missing').toBeDefined();
    expect(engine?.role).toBe('format-model');
    expect(engine?.status).toBe('released');
    expect(engine?.crate).toBe('eikomatrix-qr');
    const ruby = PROJECTS.find((x) => x.name === 'eikomatrix-qr');
    expect(ruby, 'eikomatrix-qr missing').toBeDefined();
    expect(ruby?.role).toBe('binding');
    expect(ruby?.rubygems).toBe('https://rubygems.org/gems/eikomatrix-qr');
    for (const name of ['qr-python', 'qr-ts']) {
      const p = PROJECTS.find((x) => x.name === name);
      expect(p, `${name} missing`).toBeDefined();
      expect(p?.role).toBe('binding');
      expect(p?.status).toBe('in-build');
    }
  });

  it('the super-models are published crates', () => {
    for (const name of ['eikogram', 'eikopixel']) {
      const p = PROJECTS.find((x) => x.name === name);
      expect(p, `${name} missing`).toBeDefined();
      expect(p?.status).toBe('released');
      expect(p?.crate).toBe(name);
    }
  });

  it('eikopixel is registered as the published raster super-model', () => {
    const p = PROJECTS.find((x) => x.name === 'eikopixel');
    expect(p, 'eikopixel missing').toBeDefined();
    expect(p?.role).toBe('super-model');
    expect(p?.status).toBe('released');
    expect(p?.crate).toBe('eikopixel');
    expect(p?.site).toBe('https://www.eikopixel.org/');
    expect(p?.github).toBe('https://github.com/eikopixel');
  });

  it('every project declares syntaxes from the format vocabulary and a valid packaging', () => {
    const vocabulary = new Set([
      'WMF', 'EMF', 'EMF+', 'PostScript', 'EPS', 'SVG', 'PNG', 'APNG', 'MNG', 'JNG', 'VIM', 'PDF', 'CGM', 'QR',
    ]);
    for (const p of PROJECTS) {
      for (const f of p.syntaxes) {
        expect(vocabulary.has(f), `${p.name} declares unknown format ${f}`).toBe(true);
      }
      expect(['pure', 'hybrid', 'native'], `${p.name} packaging`).toContain(p.packaging);
    }
  });

  it('the core syntaxes are each provided by at least one project', () => {
    const core: Format[] = ['WMF', 'EMF', 'EMF+', 'PostScript', 'EPS', 'SVG', 'PNG', 'VIM'];
    for (const f of core) {
      expect(
        PROJECTS.some((p) => p.syntaxes.includes(f)),
        `${f} is provided by no project`
      ).toBe(true);
    }
  });

  it('CGM, PDF and QR each have a format-model-role provider', () => {
    for (const format of ['CGM', 'PDF', 'QR'] as Format[]) {
      expect(
        PROJECTS.some((p) => p.role === 'format-model' && p.syntaxes.includes(format)),
        `${format} has no format-model-role provider`
      ).toBe(true);
    }
  });

  it('eikogram-pdf provides a released pure Ruby format model for PDF', () => {
    const pdf = PROJECTS.find((p) => p.name === 'eikogram-pdf');
    expect(pdf).toMatchObject({
      role: 'format-model',
      syntaxes: ['PDF'],
      language: 'ruby',
      packaging: 'pure',
      status: 'released',
      github: 'https://github.com/eikogram/eikogram-pdf-ruby',
      rubygems: 'https://rubygems.org/gems/eikogram-pdf',
    });
  });

  it('every project link is structurally valid', () => {
    const github = /^https:\/\/github\.com\/[\w.-]+(\/[\w.-]+)?$/;
    const rubygems = /^https:\/\/rubygems\.org\/gems\/[\w.-]+$/;
    const crate = /^[a-z][a-z0-9-]*$/;
    for (const p of PROJECTS) {
      expect(p.github, `${p.name} github url`).toMatch(github);
      if (p.rubygems) expect(p.rubygems, `${p.name} rubygems url`).toMatch(rubygems);
      if (p.crate) expect(p.crate, `${p.name} crate name`).toMatch(crate);
    }
  });
});
