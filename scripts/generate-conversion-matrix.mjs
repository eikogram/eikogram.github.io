#!/usr/bin/env node
/* global console, process */
// generate-conversion-matrix.mjs — regenerate src/data/conversion-matrix.json
// from the claricle-rs conversion ledger.
//
// The ledger is `tests/fixtures/conversion-matrix.tsv` in claricle/claricle-rs:
// one tab-separated row for every ordered format pair, with the measured
// outcome and loss codes. The site never invents a cell: this script copies
// the ledger rows into the static JSON the data modules read.
//
// Usage:
//   node scripts/generate-conversion-matrix.mjs [LEDGER.tsv] [--commit SHA] [--hub-version VERSION]
//
// With no argument, the ledger is read from the sibling claricle-rs checkout
// ($CLARICLE_RS or ../claricle-rs relative to the repository root). The commit
// defaults to the ledger repository's HEAD. The hub version defaults to the
// version declared in the ledger repository's Cargo.toml.

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
let ledgerPath = null;
let commit = null;
let hubVersion = null;
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === '--commit') {
    commit = args[i + 1];
    i += 1;
  } else if (args[i] === '--hub-version') {
    hubVersion = args[i + 1];
    i += 1;
  } else if (!args[i].startsWith('-')) {
    ledgerPath = resolve(args[i]);
  }
}

if (!ledgerPath) {
  const candidate = process.env.CLARICLE_RS || join(root, '..', 'claricle-rs');
  ledgerPath = join(candidate, 'tests', 'fixtures', 'conversion-matrix.tsv');
}

const ledgerRepo = dirname(dirname(dirname(ledgerPath)));
if (!commit) {
  try {
    commit = execFileSync('git', ['-C', ledgerRepo, 'rev-parse', 'HEAD'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    commit = null;
  }
}

if (!hubVersion) {
  try {
    const cargo = readFileSync(join(ledgerRepo, 'Cargo.toml'), 'utf8');
    const match = cargo.match(/^version\s*=\s*"([^"]+)"/m);
    hubVersion = match ? match[1] : 'unknown';
  } catch {
    hubVersion = 'unknown';
  }
}

const text = readFileSync(ledgerPath, 'utf8');
const lines = text
  .split('\n')
  .filter((line) => line.trim() !== '' && !line.startsWith('#'));

const header = lines.shift().split('\t');
const expectedHeader = [
  'from',
  'to',
  'status',
  'lane',
  'projection',
  'reason',
  'fixture',
  'outcome',
  'loss_codes',
];
if (header.join('\t') !== expectedHeader.join('\t')) {
  throw new Error(`unexpected ledger header: ${header.join('\t')}`);
}

const rows = lines.map((line, index) => {
  const cells = line.split('\t');
  if (cells.length !== expectedHeader.length) {
    throw new Error(`ledger row ${index + 2} has ${cells.length} columns`);
  }
  const [from, to, status, lane, projection, reason, fixture, outcome, lossCodes] = cells;
  if (!['supported', 'unsupported'].includes(status)) {
    throw new Error(`ledger row ${index + 2} has status ${status}`);
  }
  const dash = (value) => (value === '-' ? null : value);
  return {
    from,
    to,
    status,
    lane: dash(lane),
    projection: dash(projection),
    reason: dash(reason),
    fixture: dash(fixture),
    outcome: dash(outcome),
    loss_codes: lossCodes === '-' ? [] : lossCodes.split(',').sort(),
  };
});

const formats = [];
for (const row of rows) {
  if (!formats.includes(row.from)) formats.push(row.from);
}
const seen = new Set();
for (const row of rows) {
  const key = `${row.from}\t${row.to}`;
  if (seen.has(key)) throw new Error(`duplicate ledger pair ${key}`);
  seen.add(key);
  if (!formats.includes(row.to)) {
    throw new Error(`target ${row.to} is not a source in the ledger`);
  }
}
const expectedPairs = formats.length * formats.length;
if (rows.length !== expectedPairs) {
  throw new Error(`ledger has ${rows.length} rows; expected ${expectedPairs}`);
}
for (const from of formats) {
  for (const to of formats) {
    if (!seen.has(`${from}\t${to}`)) throw new Error(`ledger is missing ${from} -> ${to}`);
  }
}

const supported = rows.filter((row) => row.status === 'supported');
const outcomes = { faithful: 0, lossy: 0, refused: 0 };
for (const row of supported) {
  if (!(row.outcome in outcomes)) {
    throw new Error(`supported pair ${row.from} -> ${row.to} has outcome ${row.outcome}`);
  }
  outcomes[row.outcome] += 1;
}

const data = {
  schema: 1,
  source: 'https://github.com/claricle/claricle-rs/blob/main/tests/fixtures/conversion-matrix.tsv',
  commit,
  hub_version: hubVersion,
  hub_status:
    'claricle-rs main after the 0.4.13 release (unreleased in the crate); the published claricle 0.4.13 crate carries the 17-format, 289-pair ledger.',
  formats,
  rows,
};

const out = join(root, 'src', 'data', 'conversion-matrix.json');
writeFileSync(out, `${JSON.stringify(data, null, 2)}\n`);
console.log(
  `wrote ${out}: ${formats.length} formats, ${rows.length} pairs, ` +
    `${supported.length} supported (${outcomes.faithful} faithful, ${outcomes.lossy} lossy, ${outcomes.refused} refused), ` +
    `${rows.length - supported.length} unsupported`
);
