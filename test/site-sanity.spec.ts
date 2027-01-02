import { assert, describe, expect, expectTypeOf, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PROJECTS, type Format } from '../src/data/projects';
import * as safety from '../src/data/safety-results';
import receipts from '../src/data/receipts.json';
import { FIGURE_PIPELINE_BASE, FIGURE_PIPELINE_RECEIPT as receipt } from '../src/data/figure-pipeline';

function safetyResults(): safety.SafetyReport['SAFETY_RESULTS'] {
  assert('SAFETY_RESULTS' in safety, 'The parser measurement report is missing SAFETY_RESULTS');
  assert(Array.isArray(safety.SAFETY_RESULTS), 'SAFETY_RESULTS must be an array');
  return safety.SAFETY_RESULTS;
}

/**
 * The quickstart snippets must point at projects that exist in the register,
 * and every released project in the register must be reachable from the site
 * (featured on the home grid or listed on the projects page — the projects
 * page lists everything, so we assert the register is complete there).
 */
describe('site sanity', () => {
  it('exports the parser safety results and batch metadata at runtime', () => {
    expect(safety).toMatchObject({
      SAFETY_RESULTS: expect.any(Array),
      measuredOn: expect.any(String),
      memoryLimitMiB: expect.any(Number),
    });
  });

  it('lists each of the seven registered parsers once in the safety results', () => {
    const names = safetyResults().map((result) => result.name);
    const register = PROJECTS.map((project) => project.name);
    expect(names.toSorted()).toEqual([
      'cgm-rs',
      'eikogram-postscript',
      'eikogram-postsvg',
      'eikogram-svg-conform',
      'eikopixel-png',
      'emf-rs',
      'pdf-rs',
    ]);
    for (const name of names) expect(register).toContain(name);
  });

  it('requires a valid calendar date for the parser safety batch', () => {
    assert('measuredOn' in safety, 'Missing measurement date');
    const { measuredOn } = safety;
    assert.isString(measuredOn);
    expect(measuredOn).toEqual(expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/));
    expect(new Date(`${measuredOn}T00:00:00Z`).toISOString().slice(0, 10)).toBe(measuredOn);
  });

  it('requires a positive memory limit for the parser safety batch', () => {
    assert('memoryLimitMiB' in safety, 'Missing memory limit in MiB');
    const { memoryLimitMiB } = safety;
    assert.isNumber(memoryLimitMiB);
    expect(Number.isFinite(memoryLimitMiB)).toBe(true);
    expect(memoryLimitMiB).toBeGreaterThan(0);
  });

  it('requires batch metadata and reserves unmeasured entries for parsers without a harness', () => {
    expectTypeOf<safety.SafetyReport['measuredOn']>().toEqualTypeOf<string>();
    expectTypeOf<safety.SafetyReport['memoryLimitMiB']>().toEqualTypeOf<number>();
    expectTypeOf<Extract<safety.SafetyResult, { covered: false }>['harness']>().toEqualTypeOf<false>();
    expectTypeOf<Extract<safety.SafetyResult, { covered: true }>['harness']>().toEqualTypeOf<true>();
  });

  it.each([
    'emf-rs',
    'eikogram-postscript',
    'eikogram-postsvg',
    'eikogram-svg-conform',
    'eikopixel-png',
  ])('includes a measured result for the documented parser %s', (name) => {
    expect(safetyResults()).toContainEqual(
      expect.objectContaining({ name, harness: true, covered: true, status: 'measured' }),
    );
  });

  it('requires measurements for every parser unless its harness is confirmed absent', () => {
    for (const result of safetyResults()) {
      expect(result.covered, result.name).toBe(result.harness);
      if (!result.covered) {
        expect(result).toStrictEqual({
          name: result.name,
          harness: false,
          covered: false,
          status: 'not measured',
        });
      }
    }
  });

  it('includes parser measurements with run details and a common time budget', () => {
    const measured = safetyResults().filter((result) => result.covered);
    expect(measured.length).toBeGreaterThan(0);
    for (const result of measured) {
      expect(result.harness).toBe(true);
      expect(result.status).toBe('measured');
      expect(Number.isSafeInteger(result.executions)).toBe(true);
      expect(result.executions).toBeGreaterThan(0);
      expect(Number.isSafeInteger(result.panics)).toBe(true);
      expect(result.panics).toBeGreaterThanOrEqual(0);
      expect(result.peakRssMiB).toBeGreaterThan(0);
      expect(Number.isFinite(result.peakRssMiB)).toBe(true);
      expect(result.durationSeconds).toBeGreaterThan(0);
      expect(result.durationSeconds).toBe(measured[0].durationSeconds);
      expect(result.tool).toMatch(/\S/);
      expect(result.toolVersion).toMatch(/\S/);
      expect(result.commit).toMatch(/^[0-9a-f]{40}$/);
    }
  });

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
      for (const parser of ['emf-rs', 'eikogram-postscript', 'eikogram-postsvg', 'eikogram-svg-conform', 'eikopixel-png']) {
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
      expect(html).toContain('https://github.com/eikogram/eikogram-emfsvg/issues');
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
