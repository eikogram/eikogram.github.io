import { describe, expect, it } from 'vitest';
import { PROJECTS, type Format } from '../src/data/projects';

/**
 * The quickstart snippets must point at projects that exist in the register,
 * and every released project in the register must be reachable from the site
 * (featured on the home grid or listed on the projects page — the projects
 * page lists everything, so we assert the register is complete there).
 */
describe('site sanity', () => {
  it('the featured grid is a subset of the register', () => {
    const featured = PROJECTS.filter((p) => p.featured);
    expect(featured.length).toBeGreaterThan(0);
    expect(featured.length).toBeLessThan(PROJECTS.length);
  });

  it('every project link uses https', () => {
    for (const p of PROJECTS) {
      expect(p.github.startsWith('https://')).toBe(true);
      if (p.rubygems) expect(p.rubygems.startsWith('https://')).toBe(true);
    }
  });

  it('the register includes the core roles the thesis needs', () => {
    // the thesis requires at least: EMF + SVG vector models, transformers,
    // a lens, and rasterization
    const names = PROJECTS.map((p) => p.name);
    for (const required of ['emf', 'postscript', 'emfsvg', 'postsvg', 'vectory', 'svg_conform', 'png_conform', 'svgpng']) {
      expect(names, `${required} missing from the register`).toContain(required);
    }
  });

  it('the Rust engines are registered as in-build', () => {
    for (const engine of ['emf-rs', 'vectory-rs']) {
      const p = PROJECTS.find((x) => x.name === engine);
      expect(p, `${engine} missing`).toBeDefined();
      expect(p?.status).toBe('in-build');
      expect(p?.language).toBe('rust');
    }
  });

  it('every project declares syntaxes from the format vocabulary and a valid packaging', () => {
    const vocabulary = new Set([
      'WMF', 'EMF', 'EMF+', 'PostScript', 'EPS', 'SVG', 'PNG', 'APNG', 'MNG', 'JNG', 'VIM', 'PDF', 'CGM',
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

  it('CGM has a model-role provider', () => {
    expect(
      PROJECTS.some((p) => p.role === 'model' && p.syntaxes.includes('CGM')),
      'CGM has no model-role provider'
    ).toBe(true);
  });

  it('every project link is structurally valid', () => {
    const github = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/;
    const rubygems = /^https:\/\/rubygems\.org\/gems\/[\w.-]+$/;
    for (const p of PROJECTS) {
      expect(p.github, `${p.name} github url`).toMatch(github);
      if (p.rubygems) expect(p.rubygems, `${p.name} rubygems url`).toMatch(rubygems);
    }
  });
});
