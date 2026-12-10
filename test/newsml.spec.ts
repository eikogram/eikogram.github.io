import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

function snapshot(root: string): Map<string, string> {
  const files = new Map<string, string>();
  const walk = (d: string) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) {
        walk(p);
      } else {
        files.set(relative(root, p), createHash('sha256').update(readFileSync(p)).digest('hex'));
      }
    }
  };
  walk(root);
  return files;
}

describe('newsml spoke emission', () => {
  it('emits one newsItem per post with site canonicals', () => {
    execFileSync('node', ['scripts/emit-newsml.mjs'], { stdio: 'pipe' });
    const xml = readFileSync('dist/news-data/newsml.xml', 'utf8');
    const posts = readdirSync('blog').filter((f) => f.endsWith('.md'));
    expect(posts.length).toBeGreaterThan(0);
    expect(xml.match(/<newsItem/g)?.length).toBe(posts.length);
    for (const stem of posts.map((f) => f.replace(/\.md$/, ''))) {
      expect(xml).toContain(`https://eikogram.org/blog/${stem}`);
    }
  });

  it('is byte-deterministic across runs', () => {
    execFileSync('node', ['scripts/emit-newsml.mjs'], { stdio: 'pipe' });
    const first = snapshot('dist/news-data');
    expect(first.size).toBeGreaterThan(0);
    execFileSync('node', ['scripts/emit-newsml.mjs'], { stdio: 'pipe' });
    expect(snapshot('dist/news-data')).toEqual(first);
  });
});
