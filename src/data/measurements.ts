/**
 * The published measurements: benchmark ratios and conformance percentages.
 *
 * `measurements.json` is the single source of truth. Its benchmark summary is
 * the verbatim artifact of the benchmark workflow in eikogram-svg-ruby, and
 * each conformance section is the verbatim `data/conformance_metrics.json` of
 * its lens repository: eikogram-svg-ruby (the SVG lens), eikogram-pdf-conform,
 * eikogram-cgm-conform, eikogram-emf-conform, eikogram-postscript-conform and
 * eikopixel-png-ruby. This module only derives the view (budget
 * ratios, section descriptors and formatted values) the measurements page
 * renders; no number is asserted, adjusted or invented here.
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
  /** SVG profiles only: the in-scope SVG 2 Appendix K.2 feature deltas. */
  svg2_deltas?: ConformanceDeltas;
  /** EMF profiles only: the requirement manifest's counts by status. */
  requirements?: Record<string, number>;
  /** EMF profiles only: registered rules reported as warnings. */
  downgraded_rules?: number;
  /** PostScript profiles only: operators at or below the target level. */
  available_operators?: number;
  /** PostScript profiles only: operators above the target level. */
  restricted_operators?: number;
  /** PNG profiles only: the profile's chunk policy counts. */
  required_chunks?: number;
  optional_chunks?: number;
  prohibited_chunks?: number;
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
  conformance_pdf: ConformanceMeasurement;
  conformance_cgm: ConformanceMeasurement;
  conformance_emf: ConformanceMeasurement;
  conformance_postscript: ConformanceMeasurement;
  conformance_png: ConformanceMeasurement;
}

export type ConformanceSectionKey =
  | 'conformance'
  | 'conformance_pdf'
  | 'conformance_cgm'
  | 'conformance_emf'
  | 'conformance_postscript'
  | 'conformance_png';

export interface ConformanceSection {
  /** The key of the conformance section in `measurements.json`. */
  key: ConformanceSectionKey;
  family: 'svg' | 'pdf' | 'cgm' | 'emf' | 'postscript' | 'png';
  title: string;
  measurement: ConformanceMeasurement;
}

export const MEASUREMENT_SCHEMA = 1;

export const MEASUREMENTS: MeasurementsFile = measurements as MeasurementsFile;

/** Every published conformance section, in page order. */
export const CONFORMANCE_SECTIONS: ConformanceSection[] = [
  {
    key: 'conformance',
    family: 'svg',
    title: 'SVG conformance per profile',
    measurement: MEASUREMENTS.conformance,
  },
  {
    key: 'conformance_pdf',
    family: 'pdf',
    title: 'PDF conformance per profile',
    measurement: MEASUREMENTS.conformance_pdf,
  },
  {
    key: 'conformance_cgm',
    family: 'cgm',
    title: 'CGM (WebCGM 2.1) conformance per profile',
    measurement: MEASUREMENTS.conformance_cgm,
  },
  {
    key: 'conformance_emf',
    family: 'emf',
    title: 'EMF conformance per profile',
    measurement: MEASUREMENTS.conformance_emf,
  },
  {
    key: 'conformance_postscript',
    family: 'postscript',
    title: 'PostScript conformance per profile',
    measurement: MEASUREMENTS.conformance_postscript,
  },
  {
    key: 'conformance_png',
    family: 'png',
    title: 'PNG conformance per profile',
    measurement: MEASUREMENTS.conformance_png,
  },
];

const DEFINITION_ORDER = [
  'profile',
  'rules',
  'registered_percent',
  'fixture_pass_percent',
  'svg2_delta_percent',
  'requirements',
  'downgraded_rules',
  'available_operators',
  'restricted_operators',
  'required_chunks',
  'optional_chunks',
  'prohibited_chunks',
];

const DEFINITION_LABELS: Record<string, string> = {
  profile: 'Profile',
  rules: 'Declared rules',
  registered_percent: 'Registered checks',
  fixture_pass_percent: 'Profile fixtures',
  svg2_delta_percent: 'SVG 2 K.2 deltas',
  requirements: 'Requirement status',
  downgraded_rules: 'Downgraded rules',
  available_operators: 'Available operators',
  restricted_operators: 'Restricted operators',
  required_chunks: 'Required chunks',
  optional_chunks: 'Optional chunks',
  prohibited_chunks: 'Prohibited chunks',
};

export interface DefinitionEntry {
  key: string;
  label: string;
  text: string;
}

/** The definitions of one conformance section, in reading order. */
export const definitionEntries = (
  definitions: Record<string, string>,
): DefinitionEntry[] => {
  const order = (key: string): number => {
    const index = DEFINITION_ORDER.indexOf(key);
    return index === -1 ? DEFINITION_ORDER.length : index;
  };
  return Object.entries(definitions)
    .sort(([a], [b]) => order(a) - order(b) || a.localeCompare(b))
    .map(([key, text]) => ({ key, label: DEFINITION_LABELS[key] ?? key, text }));
};

/** The owner/name of a measurement source repository URL. */
export const sourceRepoName = (source: string): string =>
  source.replace(/^https:\/\/github\.com\//, '');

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
