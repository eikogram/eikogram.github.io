import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  RECEIPTS,
  RECEIPT_SCHEMA,
  everyFigure,
  figuresOf,
  receiptFor,
  type EngineReceipt,
  type ReceiptFigure,
} from '../src/data/receipts';
import { PROJECTS } from '../src/data/projects';

const raw = readFileSync(new URL('../src/data/receipts.json', import.meta.url), 'utf8');

/** The figure identifiers an emitted corpus receipt carries. */
const CORPUS_FIGURES = [
  'files_total',
  'parsed_ok',
  'rejected_typed',
  'round_trip_byte_identical',
  'serialize_idempotent',
  'vim_round_trip_identical',
  'losses_reported',
];

const figure = (figures: ReceiptFigure[], id: string): number =>
  figures.find((f) => f.id === id)?.value ?? 0;

/** The view the receipts page renders: every figure of every engine, in order. */
const renderedRows = (engines: readonly EngineReceipt[]) =>
  engines.flatMap((receipt) =>
    figuresOf(receipt).map((f) => [
      receipt.engine,
      f.id,
      f.label,
      f.value,
      f.unit,
      f.source,
    ])
  );

describe('correctness receipts', () => {
  it('parses as JSON from the committed file and declares schema 1', () => {
    const parsed = JSON.parse(raw);
    expect(parsed.schema).toBe(1);
    expect(RECEIPTS.schema).toBe(RECEIPT_SCHEMA);
    expect(RECEIPTS.note.length).toBeGreaterThan(0);
  });

  it('every figure carries a unit and a provenance sentence', () => {
    const figures = everyFigure();
    expect(figures.length).toBeGreaterThan(0);
    for (const f of figures) {
      expect(Number.isFinite(f.value), `${f.id} is not a finite number`).toBe(true);
      expect(f.label.trim().length, `${f.id} has no label`).toBeGreaterThan(0);
      expect(f.unit.trim().length, `${f.id} has no unit`).toBeGreaterThan(0);
      expect(f.source.trim().length, `${f.id} has no source`).toBeGreaterThan(0);
      // provenance is published prose, so it is a sentence and not a fragment
      expect(f.source, `${f.id} source is not a sentence`).toMatch(/[.!?]$/);
    }
  });

  it('figure identifiers are unique inside the receipt that holds them', () => {
    for (const receipt of RECEIPTS.engines) {
      const ids = figuresOf(receipt).map((f) => f.id);
      expect(new Set(ids).size, `${receipt.engine} repeats a figure id`).toBe(ids.length);
    }
  });

  it('a recorded corpus receipt carries core figures and only known figures', () => {
    for (const receipt of RECEIPTS.engines) {
      if (!receipt.corpus) continue;
      const ids = receipt.corpus.figures.map((f) => f.id);
      for (const core of ['files_total', 'parsed_ok']) {
        expect(ids, `${receipt.engine} corpus lacks ${core}`).toContain(core);
      }
      const known = new Set([...CORPUS_FIGURES]);
      for (const id of ids) {
        expect(known.has(id), `${receipt.engine} corpus carries unknown figure ${id}`).toBe(true);
      }
    }
  });

  it('the corpus figures describe a run rather than exceeding it', () => {
    const corpus = receiptFor('emf-rs')?.corpus;
    expect(corpus, 'emf-rs records no corpus receipt').not.toBeNull();
    const figures = corpus?.figures ?? [];
    const total = figure(figures, 'files_total');
    expect(total).toBeGreaterThan(0);
    expect(
      figure(figures, 'parsed_ok') + figure(figures, 'rejected_typed')
    ).toBeLessThanOrEqual(total);
    expect(figure(figures, 'round_trip_byte_identical')).toBeLessThanOrEqual(
      figure(figures, 'parsed_ok')
    );
  });

  it('every engine of the register has a receipt and no other project does', () => {
    const engines = PROJECTS.filter((p) => p.role === 'engine').map((p) => p.name).sort();
    const receipts = RECEIPTS.engines.map((r) => r.engine).sort();
    // collectively exhaustive and mutually exclusive with the register
    expect(receipts).toEqual(engines);
    for (const receipt of RECEIPTS.engines) {
      const project = PROJECTS.find((p) => p.name === receipt.engine);
      expect(receipt.repository).toBe(project?.github);
    }
  });

  it('the data the page renders is the committed file, figure for figure', () => {
    const file = JSON.parse(raw);
    expect(renderedRows(RECEIPTS.engines)).toEqual(renderedRows(file.engines));
    expect(RECEIPTS.note).toBe(file.note);
  });
});
