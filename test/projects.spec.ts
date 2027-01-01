import { describe, expect, it } from 'vitest';
import { PROJECTS, ROLE_META, ROLE_ORDER, presentRoles, byRole, type Format } from '../src/data/projects';
import { ALL_FORMATS, PACKAGES } from '../src/data/formats';

describe('project register', () => {
  it('has unique ids and names', () => {
    const ids = PROJECTS.map((p) => p.id);
    const names = PROJECTS.map((p) => p.name);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(names).size).toBe(names.length);
  });

  it('every github link points at the eikogram, eikomatrix, claricle, eikopixel or eikobar org', () => {
    for (const p of PROJECTS) {
      expect(p.github).toMatch(/^https:\/\/github\.com\/(eikogram|eikomatrix|claricle|eikopixel|eikobar)(\/[\w.-]+)?$/);
    }
  });

  it('every rubygems link points at rubygems.org under the register name', () => {
    // Every renamed gem has been republished under its eikogram-style name, so
    // the RubyGems link names the register entry.
    for (const p of PROJECTS) {
      if (!p.rubygems) continue;
      expect(p.rubygems).toBe(`https://rubygems.org/gems/${p.name}`);
    }
  });

  it('released packages are published in their registry, and in-build ones claim no gem', () => {
    for (const p of PROJECTS) {
      if (p.status === 'released' && p.role !== 'suite') {
        if (p.language === 'ruby') {
          expect(p.rubygems, `${p.name} is released but has no rubygems link`).toBeDefined();
          expect(p.crate, `${p.name} is a ruby project but declares a crate`).toBeUndefined();
        } else {
          expect(p.crate, `${p.name} is released but declares no crate`).toBeDefined();
          expect(p.rubygems, `${p.name} is a rust project but has a rubygems link`).toBeUndefined();
        }
      }
      if (p.status === 'in-build') {
        expect(p.rubygems, `${p.name} is in build and must not claim a rubygems link`).toBeUndefined();
      }
    }
  });

  it('the retired vectory names are not register ids or names', () => {
    for (const p of PROJECTS) {
      expect(p.id.toLowerCase(), `${p.id} carries a retired name`).not.toContain('vectory');
      expect(p.name.toLowerCase(), `${p.name} carries a retired name`).not.toContain('vectory');
    }
  });

  it('the folded conform lenses and absorbed transformers are not standalone register entries', () => {
    const retired = [
      'eikogram-svg-conform',
      'eikogram-pdf-conform',
      'eikogram-cgm-conform',
      'eikogram-emf-conform',
      'eikogram-postscript-conform',
      'eikogram-ps-conform',
      'eikogram-emfsvg',
      'eikogram-postsvg',
    ];
    for (const p of PROJECTS) {
      expect(retired, `${p.id} is a retired package name`).not.toContain(p.id);
      expect(retired, `${p.name} is a retired package name`).not.toContain(p.name);
    }
  });

  it('the renamed entries carry their retired name as a previous-name note', () => {
    const renamed: Record<string, string> = {
      claricle: 'vectory',
      'eikogram-svg': 'vectory-rs',
      eikogram: 'vectory-vim',
      'eikogram-svg-testsuite': 'vectory-testsuite',
      eikopixel: 'pixel-surface',
    };
    for (const [name, previous] of Object.entries(renamed)) {
      const entry = PROJECTS.find((p) => p.name === name);
      expect(entry, `${name} missing from the register`).toBeDefined();
      expect(entry?.previousName, name).toBe(previous);
    }
  });

  it('roles are defined, ordered, and MECE', () => {
    for (const p of PROJECTS) {
      expect(ROLE_ORDER).toContain(p.role);
      expect(ROLE_META[p.role]).toBeDefined();
    }
    // collectively exhaustive: every role in ROLE_ORDER has at least one project
    for (const role of ROLE_ORDER) {
      expect(byRole(role).length, `role ${role} has no projects`).toBeGreaterThan(0);
    }
  });

  it('presentRoles covers exactly the roles that have projects', () => {
    const present = presentRoles().map((r) => r.role);
    expect(present).toEqual(ROLE_ORDER);
  });
});

describe('format register alignment', () => {
  it('names a register project for every published RubyGems and crates.io package', () => {
    for (const pkg of Object.values(PACKAGES)) {
      if (pkg.ecosystem === 'PyPI') continue;
      const inRegister = PROJECTS.some((p) => p.name === pkg.name);
      // The raster codec and CMS crates live in the eikopixel family; the
      // register names the eikopixel super-model rather than each codec crate.
      const rasterFamily =
        pkg.name.startsWith('eikopixel-') && PROJECTS.some((p) => p.name === 'eikopixel');
      expect(
        inRegister || rasterFamily,
        `${pkg.name} is stated as published but is not in the project register`
      ).toBe(true);
    }
  });

  it('backs every format page with a register syntax provider', () => {
    const syntaxes: Partial<Record<string, Format[]>> = {
      svg: ['SVG'],
      emf: ['EMF', 'EMF+', 'WMF'],
      cgm: ['CGM'],
      pdf: ['PDF'],
      ps: ['PostScript', 'EPS'],
      png: ['PNG', 'APNG', 'MNG', 'JNG'],
      qr: ['QR'],
      wmf: ['WMF'],
    };
    // DIB and the twelve raster codec formats (including PSD, PNM, TGA, QOI
    // and DDS) are hub formats carried by the Rust hub and the eikopixel
    // raster family; the project register's syntax vocabulary does not list
    // them.
    const hubOnly = new Set([
      'dib',
      'jpeg',
      'webp',
      'tiff',
      'gif',
      'bmp',
      'avif',
      'jxl',
      'heic',
      'psd',
      'pnm',
      'tga',
      'qoi',
      'dds',
    ]);
    for (const slug of ALL_FORMATS) {
      const expected = syntaxes[slug];
      if (!expected) {
        expect(hubOnly.has(slug), `${slug} has no expected syntax entry`).toBe(true);
        expect(
          PROJECTS.some((p) => p.name === 'eikopixel'),
          `${slug} has no eikopixel raster family provider`
        ).toBe(true);
        continue;
      }
      expect(
        PROJECTS.some((p) => p.syntaxes.some((s) => expected.includes(s))),
        `${slug} has no register syntax provider`
      ).toBe(true);
    }
  });
});
