import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PROJECTS, type Format } from '../src/data/projects';
import receipts from '../src/data/receipts.json';
import { FIGURE_PIPELINE_BASE, FIGURE_PIPELINE_RECEIPT as receipt } from '../src/data/figure-pipeline';

/**
 * The quickstart snippets must point at projects that exist in the register,
 * and every released project in the register must be reachable from the site
 * (featured on the home grid or listed on the projects page — the projects
 * page lists everything, so we assert the register is complete there).
 */
describe('site sanity', () => {
  it('builds the About safety statement and document pipeline guide with every published file and receipt', () => {
    // Keep this build separate from the NewsML spec's dist directory.
    const outDir = mkdtempSync(join(tmpdir(), 'eikogram-guide-'));
    try {
      execFileSync('node', ['node_modules/astro/bin/astro.mjs', 'build', '--outDir', outDir], { stdio: 'pipe' });
      const about = readFileSync(join(outDir, 'about/index.html'), 'utf8');
      const safety = about.match(/<section\b[^>]*>\s*<h2\b[^>]*>Parser safety<\/h2>[\s\S]*?<\/section>/)?.[0];
      expect(safety, 'About page parser safety section').toBeDefined();
      for (const engine of receipts.engines.filter((entry) => entry.fuzz.targets.length === 0)) {
        expect(safety, `${engine.engine} has no recorded fuzz targets`).not.toContain(engine.engine);
      }
      for (const parser of ['emf-rs', 'eikogram-ps', 'claricle PostScript transformer', 'eikogram-svg conformance lens', 'eikopixel-png']) {
        expect(safety).toContain(parser);
      }
      for (const guarantee of ['no panics', 'typed errors only', 'bounded memory']) {
        expect(safety).toContain(guarantee);
      }
      const html = readFileSync(join(outDir, 'guide/document-pipeline/index.html'), 'utf8');
      const overview = readFileSync(join(outDir, 'guide/index.html'), 'utf8');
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
      expect(html).toContain('https://github.com/claricle/claricle/issues');

      // The vectory migration guide is the complete parity mapping and
      // links back to the upstream claricle doc.
      const migration = readFileSync(
        join(outDir, 'guide/migrating-from-vectory/index.html'),
        'utf8'
      );
      for (const term of [
        'Claricle::Publish',
        'Claricle::Asciidoctor',
        'Claricle::InvocationError',
        'claricle/asciidoctor',
        'claricle-conformance',
        'claricle-receipt',
        'docs/migration-from-vectory.adoc',
        '0.14.12',
        '0.3.15',
        '0.4.12',
        '0.1.7',
        '0.1.1',
        '17-format wire table',
        'Issue transfer and legacy repositories',
        'eikogram/vectory-rs-legacy',
        'eikogram/eikogram-emfsvg',
        'eikogram/eikogram-postsvg',
        'claricle/vectory',
        'eikogram/eikogram-svg-ruby',
        'archived',
        'closed with evidence',
        'no open issues',
        'not a separate repository',
        '#228',
        '#229',
        '#230',
        '#231',
        '#232',
        '#233',
      ]) {
        expect(migration, `vectory guide term ${term}`).toContain(term);
      }
      const roadmap = readFileSync(join(outDir, 'roadmap/index.html'), 'utf8');
      expect(roadmap).toContain('id="vectory-retirement"');
      for (const term of ['legacy repositories', 'archived', 'migrated', 'eikogram-svg-ruby', 'stays frozen']) {
        expect(roadmap, `roadmap vectory retirement term ${term}`).toContain(term);
      }

      // The refreshed information architecture: the home page entry points
      // and the new top-level pages build.
      const home = readFileSync(join(outDir, 'index.html'), 'utf8');
      for (const href of ['/formats/', '/solutions/', '/developers/', '/trust/', '/compare/', '/roadmap/', '/community/']) {
        expect(home, `home links ${href}`).toContain(`href="${href}"`);
      }
      for (const route of [
        'formats/index.html',
        'formats/svg/index.html',
        'formats/pdf/index.html',
        'formats/emf/index.html',
        'formats/cgm/index.html',
        'formats/ps/index.html',
        'formats/wmf/index.html',
        'formats/png/index.html',
        'formats/dib/index.html',
        'formats/jpeg/index.html',
        'formats/webp/index.html',
        'formats/tiff/index.html',
        'formats/gif/index.html',
        'formats/bmp/index.html',
        'formats/avif/index.html',
        'formats/jxl/index.html',
        'formats/heic/index.html',
        'formats/qr/index.html',
        'solutions/index.html',
        'solutions/technical-documentation/index.html',
        'developers/index.html',
        'developers/mcp/index.html',
        'developers/loss-report/index.html',
        'developers/quickstarts/index.html',
        'guide/conversion-receipts/index.html',
        'guide/migrating-from-ghostscript/index.html',
        'guide/migrating-from-imagemagick/index.html',
        'guide/migrating-from-vectory/index.html',
        'guide/webcgm-s1000d-ata/index.html',
        'guide/pdf-a4-ua2-wtpdf/index.html',
        'guide/ai-agent-graphics-pipelines/index.html',
        'guide/clean-room-no-gpl/index.html',
        'guide/metanorma-figure-pipeline/index.html',
        'trust/index.html',
        'trust/security/index.html',
        'community/index.html',
        'compare/index.html',
        'roadmap/index.html',
      ]) {
        expect(existsSync(join(outDir, route)), `missing built page ${route}`).toBe(true);
      }

      const trustPage = readFileSync(join(outDir, 'trust/index.html'), 'utf8');
      expect(trustPage).toContain('href="/trust/security/"');
      // The adoption snapshot is published as a machine-readable JSON document
      // beside the pages, byte-for-data with the committed file.
      const adoptionPath = join(outDir, 'adoption.json');
      expect(existsSync(adoptionPath), 'missing built adoption.json').toBe(true);
      const builtAdoption = JSON.parse(readFileSync(adoptionPath, 'utf8'));
      const sourceAdoption = JSON.parse(
        readFileSync(new URL('../src/data/adoption.json', import.meta.url), 'utf8')
      );
      expect(builtAdoption).toEqual(sourceAdoption);
      expect(builtAdoption.schema).toBe('eikogram-adoption-snapshot/1');
      expect(builtAdoption.snapshot_date).toBe('2027-01-01');
      const communityPage = readFileSync(join(outDir, 'community/index.html'), 'utf8');
      expect(communityPage).toContain('id="adoption"');
      expect(communityPage).toContain('href="/adoption.json"');
      expect(communityPage).toContain('Adoption snapshot');
      const securityPage = readFileSync(join(outDir, 'trust/security/index.html'), 'utf8');
      expect(securityPage).toContain('Security and licence FAQ');
      expect(securityPage).toContain('href="/guide/clean-room-no-gpl/"');
      expect(securityPage).toContain('security.reports@ribose.com');
      // The sitemap covers both new pages.
      const sitemap = readFileSync(join(outDir, 'sitemap-0.xml'), 'utf8');
      expect(sitemap).toContain('https://www.eikogram.org/community/');
      expect(sitemap).toContain('https://www.eikogram.org/trust/security/');

      // The conformance status matrix is published as a machine-readable
      // JSON document beside the pages, byte-for-data with the committed file.
      const matrixPath = join(outDir, 'conformance-matrix.json');
      expect(existsSync(matrixPath), 'missing built conformance-matrix.json').toBe(true);
      const builtMatrix = JSON.parse(readFileSync(matrixPath, 'utf8'));
      const sourceMatrix = JSON.parse(
        readFileSync(new URL('../src/data/conformance-matrix.json', import.meta.url), 'utf8')
      );
      expect(builtMatrix).toEqual(sourceMatrix);
      expect(builtMatrix.schema).toBe('eikogram-conformance-matrix/1');
      expect(builtMatrix.formats).toHaveLength(22);
      expect(builtMatrix.rows).toHaveLength(73);
      expect(builtMatrix.rows.filter((row: { engine: string }) => row.engine === 'none')).toHaveLength(16);
      expect(
        builtMatrix.rows.filter((row: { parity: string }) => row.parity.startsWith('veraPDF'))
      ).toHaveLength(12);
      const measurementsPage = readFileSync(join(outDir, 'measurements/index.html'), 'utf8');
      expect(measurementsPage).toContain('id="conformance-matrix"');
      expect(measurementsPage).toContain('href="/conformance-matrix.json"');
      expect(trustPage).toContain('href="/conformance-matrix.json"');
      expect(trustPage).toContain('href="/measurements/#conformance-matrix"');
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  }, 120_000);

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
    // and one for SVG, the hub (which carries the transformers), a lens, and
    // rasterization
    const names = PROJECTS.map((p) => p.name);
    for (const required of [
      'eikogram-emf',
      'eikogram-ps',
      'eikogram-cgm',
      'eikogram-pdf',
      'eikogram-svg',
      'eikogram',
      'eikopixel',
      'claricle',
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
      'postscript-rs': 'eikogram-ps',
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
      'Code 128', 'EAN-13', 'UPC-A', 'Code 39', 'PDF417',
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
