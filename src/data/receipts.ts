/**
 * The correctness receipts of the program, one per engine.
 *
 * `receipts.json` is the single source of truth. The engines publish receipts
 * of the same shape as CI artifacts, so this module only declares the types of
 * that file and derives the views the receipts page renders; no figure is
 * computed, adjusted or asserted here.
 */

import receipts from './receipts.json';

export interface ReceiptFigure {
  /** Stable identifier of the figure, which the emitted receipt also carries. */
  id: string;
  label: string;
  value: number;
  /** Unit of the value, or the denominator when a figure is part of a whole. */
  unit: string;
  /** One sentence stating where the figure comes from. */
  source: string;
}

export interface ReceiptGroup {
  title: string;
  note: string;
  figures: ReceiptFigure[];
}

export interface ReceiptFuzz {
  title: string;
  note: string;
  targets: string[];
  source: string;
}

export interface EngineReceipt {
  engine: string;
  title: string;
  repository: string;
  standfirst: string;
  /** Date the engine generated the receipt; absent until the engines emit it. */
  generated?: string;
  coverage: ReceiptGroup;
  /** `null` where the engine has recorded no corpus receipt. */
  corpus: ReceiptGroup | null;
  fuzz: ReceiptFuzz;
}

export interface ReceiptFile {
  schema: number;
  note: string;
  engines: EngineReceipt[];
}

export const RECEIPT_SCHEMA = 1;

export const RECEIPTS: ReceiptFile = receipts;

/** Every figure of one receipt, in the order the page renders them. */
export const figuresOf = (receipt: EngineReceipt): ReceiptFigure[] => [
  ...receipt.coverage.figures,
  ...(receipt.corpus?.figures ?? []),
];

/** Every figure of every receipt, used by the tests that walk provenance. */
export const everyFigure = (): ReceiptFigure[] =>
  RECEIPTS.engines.flatMap((receipt) =>
    figuresOf(receipt).map((figure) => ({ ...figure, engine: receipt.engine }))
  );

export const receiptFor = (engine: string): EngineReceipt | undefined =>
  RECEIPTS.engines.find((receipt) => receipt.engine === engine);
