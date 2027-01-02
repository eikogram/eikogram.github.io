import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Vectory is now Claricle. Both names refer to the same history.
const files = ['claricle', 'eikogram-emf-ruby', 'eikogram-postscript-ruby', 'svgpng'];

function metrics(median_ms, peak_rss_bytes) {
  if (!Number.isFinite(median_ms) || median_ms <= 0 ||
      !Number.isSafeInteger(peak_rss_bytes) || peak_rss_bytes <= 0) {
    throw new Error('Invalid benchmark time or memory measurement');
  }
  return { median_ms, peak_rss_bytes };
}

/** Project a repository's summary into the page's nightly series. */
export function mergeSummary(trend, summary, date) {
  const { repo, commit, cases } = summary;
  if (summary.schema !== 'eikogram-bench-summary/1' || repo !== trend.repo ||
      typeof commit !== 'string' || !/^[a-f0-9]{40}$/.test(commit) ||
      !Array.isArray(cases) || !cases.length) {
    throw new Error(`Invalid benchmark summary for ${trend.repo}`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || new Date(date).toISOString().slice(0, 10) !== date) {
    throw new Error(`Invalid benchmark date for ${repo}`);
  }

  // Sample figures must never become part of a measured series.
  const series = new Map();
  if (!trend.sample) {
    for (const row of trend.cases) {
      if (row.points.some((point) => point.commit === commit)) return trend;
      series.set(row.id, row);
    }
  }

  const seen = new Set();
  for (const row of cases) {
    const { id, budget } = row;
    if (typeof id !== 'string' || !/^[a-z0-9-]+$/.test(id) || seen.has(id)) {
      throw new Error(`Invalid or duplicate case in ${repo}: ${id}`);
    }
    seen.add(id);
    const prior = series.get(id);
    const points = prior?.points ?? [];
    if (points.length && points.at(-1).date >= date) {
      throw new Error(`Expected a later night for ${repo} ${id} on ${date}`);
    }
    const label = trend.cases.find((entry) => entry.id === id)?.label ?? id.replaceAll('-', ' ');
    const point = { date, commit, ...metrics(row.wall_ms.median, row.peak_rss_bytes) };
    series.set(id, {
      id, label,
      budget: metrics(budget.median_ms, budget.peak_rss_bytes),
      points: [...points, point],
    });
  }
  const rows = [...series.values()].sort((a, b) => a.id.localeCompare(b.id, 'en'));
  return { ...trend, sample: false, cases: rows };
}

export async function collectBenchmarks(directory, latestSummary) {
  // Validate every source before replacing any local data.
  const updates = [];
  for (const name of files) {
    const path = join(directory, `${name}.json`);
    const trend = JSON.parse(readFileSync(path, 'utf8'));
    const { summary, date } = await latestSummary(trend.repo);
    const merged = mergeSummary(trend, summary, date);
    if (merged !== trend) updates.push({ path, merged });
  }
  for (const { path, merged } of updates) {
    writeFileSync(path, JSON.stringify(merged, null, 2) + '\n');
  }
}
