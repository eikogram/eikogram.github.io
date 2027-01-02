import { PROJECTS } from './projects';
import type { BenchmarkBudget } from './measurements';

/** One file per owner/repository. Each case appends one point per UTC night. */
export interface BenchmarkTrend {
  schema: 'eikogram-bench-trend/1';
  repo: string;
  project: string;
  sample: boolean;
  cases: BenchmarkSeries[];
}

export type BenchmarkMetrics = Pick<BenchmarkBudget, 'median_ms' | 'peak_rss_bytes'>;

export interface BenchmarkSeries {
  id: string;
  label: string;
  budget: BenchmarkMetrics | null;
  points: BenchmarkPoint[];
}

export interface BenchmarkPoint extends BenchmarkMetrics {
  date: string;
  /** Only illustrative sample points lack a source revision. */
  commit?: string;
}

const files = import.meta.glob<BenchmarkTrend>('./benchmarks/*.json', {
  eager: true,
  import: 'default',
});

export const BENCHMARKS = Object.values(files).map((trend) => {
  const project = PROJECTS.find((entry) => entry.id === trend.project);
  if (!project || project.github !== `https://github.com/${trend.repo}`) {
    throw new Error(`Unregistered benchmark project ${trend.project} in ${trend.repo}`);
  }
  return { ...trend, project };
});
