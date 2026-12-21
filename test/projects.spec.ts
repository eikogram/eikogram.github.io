import { describe, expect, it } from 'vitest';
import { PROJECTS, ROLE_META, ROLE_ORDER, presentRoles, byRole } from '../src/data/projects';

describe('project register', () => {
  it('has unique ids and names', () => {
    const ids = PROJECTS.map((p) => p.id);
    const names = PROJECTS.map((p) => p.name);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(names).size).toBe(names.length);
  });

  it('every github link points at the eikogram, eikomatrix, claricle, or eikopixel org', () => {
    for (const p of PROJECTS) {
      expect(p.github).toMatch(/^https:\/\/github\.com\/(eikogram|eikomatrix|claricle|eikopixel)(\/[\w.-]+)?$/);
    }
  });

  it('every rubygems link points at rubygems.org', () => {
    // A renamed gem links its still-published RubyGems page until the renamed
    // gem is republished, so the link is checked against the registry, not the
    // register name.
    for (const p of PROJECTS) {
      if (!p.rubygems) continue;
      expect(p.rubygems).toMatch(/^https:\/\/rubygems\.org\/gems\/[a-z0-9_-]+$/);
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
