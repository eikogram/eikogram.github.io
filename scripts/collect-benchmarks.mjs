import { execFileSync } from 'node:child_process';
import { log } from 'node:console';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { argv } from 'node:process';
import { fileURLToPath, URL } from 'node:url';

export const sources = [
  { repo: 'eikogram/eikogram-svg-ruby', project: 'eikogram-svg-ruby',
    workflow: 'benchmark.yml', artifact: 'eikogram-svg-benchmark', adapt: svgCases },
  { repo: 'eikogram/eikogram-emf-ruby', project: 'eikogram-emf',
    workflow: 'parser-benchmark.yml', artifact: 'bench-summary', adapt: emfCases },
  { repo: 'claricle/svgpng', project: 'svgpng',
    workflow: 'benchmark.yml', artifact: 'bench-summary', adapt: svgpngCases },
  // Enable once the PostScript benchmark workflow exists.
  { repo: 'eikogram/eikogram-ps-ruby', artifact: 'bench-summary', workflow: null },
];

function metrics(median_ms, peak_rss_bytes) {
  if (!Number.isFinite(median_ms) || median_ms <= 0 ||
      !Number.isSafeInteger(peak_rss_bytes) || peak_rss_bytes <= 0) {
    throw new Error('Invalid benchmark time or memory measurement');
  }
  return { median_ms, peak_rss_bytes };
}

function svgCases(summary, commit) {
  if (summary.schema !== 'eikogram-bench-summary/1' || summary.commit !== commit ||
      summary.repo !== 'eikogram/eikogram-svg-ruby') {
    throw new Error('Unexpected SVG summary or revision');
  }
  return summary.cases.map(({ id, budget, wall_ms, peak_rss_bytes }) => ({
    id, label: id.replace(/^svg-/, 'SVG ').replaceAll('-', ' '),
    budget: metrics(budget.median_ms, budget.peak_rss_bytes),
    measurement: metrics(wall_ms.median, peak_rss_bytes),
  }));
}

function caseId(label) {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function emfCases(rows, commit) {
  return rows.map(({ runner, fixture, path, revision, median_ms, peak_rss_mb }) => {
    if (!['ruby', 'native'].includes(runner.backend) || !fixture || !path || revision !== commit) {
      throw new Error('Unexpected EMF workload or revision');
    }
    const label = `${runner.backend} · ${fixture} · ${path}`;
    return {
      id: caseId(label), label, budget: null,
      measurement: metrics(median_ms, Math.round(peak_rss_mb * 1048576)),
    };
  });
}

function svgpngCases(summary) {
  if (summary.schema !== 'svgpng.rasterize.v1') throw new Error('Unexpected svgpng schema');
  return Object.entries(summary.fixtures).map(([label, row]) => ({
    id: caseId(label), label, budget: null,
    measurement: metrics(row.median_wall_seconds * 1000, row.max_rss_bytes),
  }));
}

export function mergeSummary(trend, { summary, commit, date }, source) {
  const { repo, project, adapt } = source;
  if (trend.repo !== repo || trend.project !== project || !/^[a-f0-9]{40}$/.test(commit)) {
    throw new Error(`Invalid benchmark identity for ${repo}`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || new Date(date).toISOString().slice(0, 10) !== date) {
    throw new Error(`Invalid benchmark date for ${repo}`);
  }

  // Sample figures must never become part of a measured series.
  const series = new Map(trend.sample ? [] : trend.cases.map((row) => [row.id, row]));
  const cases = adapt(summary, commit);
  if (!cases.length) throw new Error(`Empty benchmark summary for ${repo}`);
  const seen = new Set();
  let changed = false;
  for (const { id, label, budget, measurement } of cases) {
    if (!/^[a-z0-9-]+$/.test(id) || seen.has(id)) {
      throw new Error(`Invalid or duplicate case in ${repo}: ${id}`);
    }
    seen.add(id);
    const points = series.get(id)?.points ?? [];
    if (points.some((point) => point.commit === commit)) continue;
    const lastDate = points.at(-1)?.date;
    if (lastDate && lastDate > date) continue;
    const history = lastDate === date ? points.slice(0, -1) : points;
    series.set(id, { id, label, budget, points: [...history, { date, commit, ...measurement }] });
    changed = true;
  }
  if (!changed) return trend;
  const rows = [...series.values()].sort((a, b) => a.id < b.id ? -1 : 1);
  return { ...trend, sample: false, cases: rows };
}

function api(path) {
  return JSON.parse(execFileSync('gh', ['api', path], {
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 8 * 1024 * 1024,
  }));
}

function download(repo, run, artifact) {
  const dir = mkdtempSync(join(tmpdir(), 'bench-'));
  try {
    execFileSync('gh', ['run', 'download', String(run.id), '--repo', repo, '--name', artifact, '--dir', dir]);
    const files = readdirSync(dir, { recursive: true }).filter((file) => file.endsWith('.json'));
    if (files.length !== 1) throw new Error(`Expected one JSON file in ${repo} ${artifact}`);
    return JSON.parse(readFileSync(join(dir, files[0]), 'utf8'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export function latestSummary({ repo, workflow, artifact }, request = api, read = download) {
  const actions = `repos/${repo}/actions`;
  const runs = `${actions}/workflows/${workflow}/runs?event=schedule&branch=main&status=completed&per_page=100`;
  for (let page = 1; ; page++) {
    let result;
    try {
      result = request(`${runs}&page=${page}`);
    } catch (error) {
      // A workflow that has not landed yet has no runs endpoint.
      if (error.stderr?.includes('HTTP 404')) return null;
      throw error;
    }
    for (const run of result.workflow_runs) {
      const { artifacts } = request(`${actions}/runs/${run.id}/artifacts?name=${artifact}`);
      if (!artifacts.some((item) => item.name === artifact && !item.expired)) continue;
      return {
        summary: read(repo, run, artifact),
        commit: run.head_sha,
        date: run.created_at.slice(0, 10),
      };
    }
    if (page * 100 >= result.total_count || !result.workflow_runs.length) return null;
  }
}

export async function collectBenchmarks(directory, latest = latestSummary) {
  const updates = [];
  for (const source of sources) {
    if (!source.workflow) continue;
    const { repo, project } = source;
    const result = await latest(source);
    if (!result) {
      log(`${repo}: no nightly artifact yet`);
      continue;
    }
    const path = join(directory, `${repo.split('/')[1]}.json`);
    const trend = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {
      schema: 'eikogram-bench-trend/1', repo, project, sample: false, cases: [],
    };
    const merged = mergeSummary(trend, result, source);
    if (merged !== trend) updates.push({ path, merged });
  }
  // Validate every source before replacing any local data.
  for (const { path, merged } of updates) {
    writeFileSync(path, JSON.stringify(merged, null, 2) + '\n');
  }
}

if (argv[1] === fileURLToPath(import.meta.url)) {
  await collectBenchmarks(fileURLToPath(new URL('../src/data/benchmarks/', import.meta.url)));
}
