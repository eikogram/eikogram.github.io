#!/usr/bin/env node
/* global console, process */
// check-measurements.mjs — fails when the published measurements drift from
// the measurement sources they claim.
//
// The site publishes generated sections in src/data/measurements.json:
//
//   benchmark    the verbatim tmp/summary.json artifact of the Benchmark
//                workflow in eikogram-svg-ruby. This check compares every
//                case's pinned budget, input digest and case list against
//                bench/budgets.yml and bench/corpus.yml of the source
//                repository, and recomputes every status from the published
//                measured values and budget.
//   conformance  the SVG lens output of script/conformance_metrics.rb in
//                eikogram-svg-ruby (data/conformance_metrics.json).
//   conformance_{pdf,cgm,emf,postscript,png}
//                the lens output of script/conformance_metrics.rb in
//                eikogram-pdf-conform, eikogram-cgm-conform,
//                eikogram-emf-conform, eikogram-postscript-conform and
//                eikopixel-png-ruby (data/conformance_metrics.json).
//
// Every conformance section must equal its source repository's committed
// measurement exactly.
//
// The source checkouts are supplied by CI (see .github/workflows/ci.yml).
//
// Usage:
//   node scripts/check-measurements.mjs \
//     --conformance <eikogram-svg-ruby>/data/conformance_metrics.json \
//     --conformance-pdf <eikogram-pdf-conform>/data/conformance_metrics.json \
//     --conformance-cgm <eikogram-cgm-conform>/data/conformance_metrics.json \
//     --conformance-emf <eikogram-emf-conform>/data/conformance_metrics.json \
//     --conformance-postscript <eikogram-postscript-conform>/data/conformance_metrics.json \
//     --conformance-png <eikopixel-png-ruby>/data/conformance_metrics.json \
//     --budgets <eikogram-svg-ruby>/bench/budgets.yml \
//     --corpus <eikogram-svg-ruby>/bench/corpus.yml \
//     --schema <eikogram-svg-ruby>/bench/summary.schema.json

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { load as yamlLoad } from 'js-yaml';

const CONFORMANCE_SECTIONS = [
  { option: 'conformance', field: 'conformance', label: 'SVG conformance' },
  { option: 'conformance-pdf', field: 'conformance_pdf', label: 'PDF conformance' },
  { option: 'conformance-cgm', field: 'conformance_cgm', label: 'CGM conformance' },
  { option: 'conformance-emf', field: 'conformance_emf', label: 'EMF conformance' },
  {
    option: 'conformance-postscript',
    field: 'conformance_postscript',
    label: 'PostScript conformance',
  },
  { option: 'conformance-png', field: 'conformance_png', label: 'PNG conformance' },
];

const failures = [];
const fail = (message) => failures.push(message);
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const sorted = (value) =>
  Array.isArray(value) ? value.map(sorted) : isObject(value)
    ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, sorted(value[key])]))
    : value;
const equal = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));

let opts;
try {
  opts = parseArgs({
    options: {
      measurements: { type: 'string', default: 'src/data/measurements.json' },
      conformance: { type: 'string' },
      'conformance-pdf': { type: 'string' },
      'conformance-cgm': { type: 'string' },
      'conformance-emf': { type: 'string' },
      'conformance-postscript': { type: 'string' },
      'conformance-png': { type: 'string' },
      budgets: { type: 'string' },
      corpus: { type: 'string' },
      schema: { type: 'string' },
    },
  }).values;
} catch (err) {
  console.error(`check-measurements: ${err.message}`);
  process.exit(2);
}
for (const name of [
  ...CONFORMANCE_SECTIONS.map((section) => section.option),
  'budgets',
  'corpus',
  'schema',
]) {
  if (!opts[name]) {
    console.error(`check-measurements: --${name} is required`);
    process.exit(2);
  }
}

const readJson = (path, label) => {
  try {
    return JSON.parse(readFileSync(resolve(path), 'utf8'));
  } catch (err) {
    console.error(`check-measurements: cannot read ${label} at ${path}: ${err.message}`);
    process.exit(2);
  }
};
const readYaml = (path, label) => {
  try {
    return yamlLoad(readFileSync(resolve(path), 'utf8'));
  } catch (err) {
    console.error(`check-measurements: cannot read ${label} at ${path}: ${err.message}`);
    process.exit(2);
  }
};

const measurements = readJson(opts.measurements, 'measurements');
const conformanceSources = new Map(
  CONFORMANCE_SECTIONS.map((section) => [
    section.field,
    {
      path: opts[section.option],
      data: readJson(opts[section.option], `${section.label} metrics`),
    },
  ]),
);
const budgets = readYaml(opts.budgets, 'bench budgets');
const corpus = readYaml(opts.corpus, 'bench corpus');
const schema = readJson(opts.schema, 'bench summary schema');

if (!isObject(measurements) || measurements.schema !== 1) {
  fail('measurements.json must declare schema 1');
} else {
  checkBenchmark(measurements.benchmark, budgets, corpus, schema);
  for (const section of CONFORMANCE_SECTIONS) {
    checkConformance(
      measurements[section.field],
      conformanceSources.get(section.field),
      section,
    );
  }
}

function checkBenchmark(benchmark, budgets, corpus, schema) {
  if (!isObject(benchmark) || !isObject(benchmark.summary)) {
    fail('measurements.benchmark.summary is missing');
    return;
  }
  const summary = benchmark.summary;
  if (summary.schema !== schema.properties.schema.const) {
    fail(`benchmark summary schema is ${summary.schema}, expected ${schema.properties.schema.const}`);
  }
  for (const key of schema.required) {
    if (!(key in summary)) fail(`benchmark summary lacks required field ${key}`);
  }
  if (summary.repo !== schema.properties.repo.const) {
    fail(`benchmark summary repo is ${summary.repo}, expected ${schema.properties.repo.const}`);
  }
  if (!Array.isArray(summary.cases) || summary.cases.length === 0) {
    fail('benchmark summary carries no cases');
    return;
  }

  const budgetIds = Object.keys(budgets).sort();
  const caseIds = summary.cases.map((row) => row.id).sort();
  if (!equal(budgetIds, caseIds)) {
    fail(`benchmark cases drift from bench/budgets.yml: published ${caseIds.join(', ')}, budgets ${budgetIds.join(', ')}`);
  }
  const corpusIds = Object.keys(corpus).sort();
  if (!equal(corpusIds, caseIds)) {
    fail(`benchmark cases drift from bench/corpus.yml: published ${caseIds.join(', ')}, corpus ${corpusIds.join(', ')}`);
  }

  for (const row of summary.cases) {
    if (!isObject(row) || row.id === undefined) {
      fail('benchmark case without an id');
      continue;
    }
    for (const key of schema.properties.cases.items.required) {
      if (!(key in row)) fail(`${row.id} lacks required field ${key}`);
    }
    const pinnedBudget = budgets[row.id];
    if (!pinnedBudget) {
      fail(`${row.id} is not in bench/budgets.yml`);
    } else if (!equal(row.budget, pinnedBudget)) {
      fail(`${row.id} budget drifted from bench/budgets.yml: published ${JSON.stringify(row.budget)}, source ${JSON.stringify(pinnedBudget)}`);
    }
    const pinnedInput = corpus[row.id];
    if (!pinnedInput) {
      fail(`${row.id} is not in bench/corpus.yml`);
    } else {
      if (row.input?.path !== pinnedInput.path) {
        fail(`${row.id} input path drifted from bench/corpus.yml: published ${row.input?.path}, source ${pinnedInput.path}`);
      }
      if (row.input?.sha256 !== pinnedInput.sha256) {
        fail(`${row.id} input digest drifted from bench/corpus.yml`);
      }
    }
    const limit = pinnedBudget ?? row.budget;
    const expected =
      row.wall_ms.median <= limit.median_ms &&
      row.allocations <= limit.allocations &&
      row.peak_rss_bytes <= limit.peak_rss_bytes
        ? 'pass'
        : 'over_budget';
    if (row.status !== expected) {
      fail(`${row.id} status is ${row.status}, but the measured values and budget imply ${expected}`);
    }
  }
}

function checkConformance(published, source, section) {
  if (equal(published, source.data)) return;
  const detail = [];
  if (published?.generated_by !== source.data?.generated_by) {
    detail.push(`generated_by ${published?.generated_by} != ${source.data?.generated_by}`);
  }
  const publishedProfiles = new Map((published?.profiles ?? []).map((row) => [row.profile, row]));
  for (const row of source.data?.profiles ?? []) {
    const other = publishedProfiles.get(row.profile);
    if (!other) {
      detail.push(`profile ${row.profile} is missing from the published data`);
    } else if (!equal(other, row)) {
      detail.push(`profile ${row.profile} differs from the generated measurement`);
    }
  }
  for (const name of publishedProfiles.keys()) {
    if (!(source.data?.profiles ?? []).some((row) => row.profile === name)) {
      detail.push(`published profile ${name} is not in the generated measurement`);
    }
  }
  fail(
    `published ${section.field} differs from ${source.path}` +
      (detail.length > 0 ? ` (${detail.join('; ')})` : ''),
  );
}

if (failures.length > 0) {
  console.error(`check-measurements: FAILED (${failures.length} drift finding${failures.length === 1 ? '' : 's'})`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
const conformanceSummary = CONFORMANCE_SECTIONS.map(
  (section) =>
    `${section.field} (${(measurements[section.field]?.profiles ?? []).length})`,
).join(', ');
console.log(
  `check-measurements: PASSED — ${measurements.benchmark.summary.cases.length} benchmark cases ` +
    `and conformance profiles ${conformanceSummary} match their measurement sources`,
);
