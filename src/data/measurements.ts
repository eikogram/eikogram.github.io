/**
 * The published measurements: benchmark ratios and conformance percentages.
 *
 * `measurements.json` is the single source of truth. Its benchmark summary is
 * the verbatim artifact of the benchmark workflow in eikogram-svg-ruby, and
 * its conformance section is the output of script/conformance_metrics.rb in
 * eikogram-svg-conform. This module only derives the view (budget ratios and
 * formatted values) the measurements page renders; no number is asserted,
 * adjusted or invented here.
 */

import measurements from './measurements.json';

export interface BenchmarkBudget {
  median_ms: number;
  allocations: number;
  peak_rss_bytes: number;
}

export interface BenchmarkInput {
  path: string;
  sha256: string;
}

export interface BenchmarkWallMs {
  median: number;
  p95: number;
}

export interface BenchmarkCase {
  id: string;
  input: BenchmarkInput;
  iterations: number;
  wall_ms: BenchmarkWallMs;
  peak_rss_bytes: number;
  allocations: number;
  budget: BenchmarkBudget;
  status: 'pass' | 'over_budget';
}

export interface BenchmarkEnvironment {
  arch: string;
  cpu: string;
  os: string;
  ruby: string;
}

export interface BenchmarkSummary {
  schema: string;
  repo: string;
  commit: string;
  environment: BenchmarkEnvironment;
  cases: BenchmarkCase[];
}

export interface BenchmarkMeasurement {
  source: string;
  workflow: string;
  artifact: string;
  run: string;
  note: string;
  summary: BenchmarkSummary;
}

export interface ConformanceFixtures {
  total: number;
  passed: number;
  percent: number;
}

export interface ConformanceDeltas {
  in_scope: number;
  addressed: number;
  percent: number;
}

export interface ConformanceProfile {
  profile: string;
  description: string | null;
  specification: string | null;
  rules: number;
  registered: number;
  registered_percent: number;
  fixtures: ConformanceFixtures | null;
  svg2_deltas: ConformanceDeltas;
}

export interface ConformanceMeasurement {
  schema: number;
  source: string;
  generated_by: string;
  definitions: Record<string, string>;
  profiles: ConformanceProfile[];
}

export interface MeasurementsFile {
  schema: number;
  note: string;
  benchmark: BenchmarkMeasurement;
  conformance: ConformanceMeasurement;
}

export const MEASUREMENT_SCHEMA = 1;

export const MEASUREMENTS: MeasurementsFile = measurements as MeasurementsFile;

export interface BudgetRatio {
  measured: number;
  budget: number;
  /** Measured divided by budget; at or below 1 is inside the budget. */
  ratio: number;
}

const ratio = (measured: number, budget: number): BudgetRatio => ({
  measured,
  budget,
  ratio: budget === 0 ? 0 : measured / budget,
});

/** The measured-against-budget ratios of every metric of one benchmark case. */
export const budgetRatios = (row: BenchmarkCase) => ({
  median_ms: ratio(row.wall_ms.median, row.budget.median_ms),
  p95_ms: ratio(row.wall_ms.p95, row.budget.median_ms),
  allocations: ratio(row.allocations, row.budget.allocations),
  peak_rss_bytes: ratio(row.peak_rss_bytes, row.budget.peak_rss_bytes),
});

/** The verdict the pinned budget implies, independent of the recorded status. */
export const derivedStatus = (row: BenchmarkCase): 'pass' | 'over_budget' =>
  row.wall_ms.median <= row.budget.median_ms &&
  row.allocations <= row.budget.allocations &&
  row.peak_rss_bytes <= row.budget.peak_rss_bytes
    ? 'pass'
    : 'over_budget';

export const formatMs = (value: number): string => {
  if (value >= 1) return `${value.toFixed(2)} ms`;
  if (value >= 0.01) return `${value.toFixed(3)} ms`;
  return `${value.toFixed(4)} ms`;
};

export const formatBytes = (bytes: number): string => {
  const mib = bytes / (1024 * 1024);
  return `${mib.toFixed(1)} MiB`;
};

export const formatRatio = (value: BudgetRatio): string =>
  `${value.ratio.toFixed(2)}× budget`;

export const formatPercent = (value: number): string => `${value.toFixed(1)}%`;
