import { createHash } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import { isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  FIGURE_PIPELINE_BASE,
  FIGURE_PIPELINE_RECEIPT as receipt,
} from '../src/data/figure-pipeline';

const publicRoot = fileURLToPath(new URL('../public/', import.meta.url));
const exampleRoot = resolve(publicRoot, `.${FIGURE_PIPELINE_BASE}`);

function publicFile(path: string): Buffer {
  expect(isAbsolute(path), path).toBe(false);
  const actual = realpathSync(resolve(exampleRoot, path));
  const local = relative(realpathSync(exampleRoot), actual);
  expect(local, path).not.toMatch(/^\.\.(?:[/\\]|$)/);
  expect(isAbsolute(local), path).toBe(false);
  return readFileSync(actual);
}

describe('published figure pipeline example', () => {
  it('publishes its source document, EMF input and exactly the three target formats', () => {
    expect(publicFile('source.adoc').toString()).toContain(`image::${receipt.input}[`);
    const emf = publicFile(receipt.input);
    expect(emf.readUInt32LE(0)).toBe(1); // EMR_HEADER
    expect(emf.toString('ascii', 40, 44)).toBe(' EMF');
    expect(receipt.outputs.map((output) => output.format).sort()).toEqual(['eps', 'png', 'svg']);
    expect(new Set(receipt.outputs.map((output) => output.path)).size).toBe(3);
  });

  it('matches every output to its published bytes and SHA-256', () => {
    for (const output of receipt.outputs) {
      expect(output.path).toMatch(new RegExp(`\\.${output.format}$`));
      const bytes = publicFile(output.path);
      expect(bytes.length).toBeGreaterThan(0);
      expect(output.sha256).toMatch(/^[a-f0-9]{64}$/);
      expect(createHash('sha256').update(bytes).digest('hex'), output.path).toBe(output.sha256);
    }
  });

  it('records real SVG and PNG checks with explicit profiles and validator versions', () => {
    for (const format of ['svg', 'png']) {
      const output = receipt.outputs.find((entry) => entry.format === format)!;
      const check = output.conformance;
      expect(['pass', 'fail'], output.path).toContain(check.status);
      expect(check.profile).toBe(format === 'svg' ? 'base' : 'strict');
      expect(check.validator_version).toMatch(/^\d+\.\d+\.\d+/);
      expect(Number.isInteger(check.findings_count)).toBe(true);
      expect(check.findings_count).toBeGreaterThanOrEqual(check.status === 'fail' ? 1 : 0);
    }
  });

  it('keeps EPS explicitly unchecked with the fixed D22 reason, never pass', () => {
    const eps = receipt.outputs.find((output) => output.format === 'eps')!;
    expect(eps.conformance).toEqual({
      status: 'unchecked',
      reason: 'no EPS/PS conformance basis exists (claricle D22)',
    });
  });
});
