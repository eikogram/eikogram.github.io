#!/usr/bin/env node
/* global Buffer, console, process */
// Reproducible benchmark harness for the eikogram.org benchmarks page.
//
// Usage (from the repository root):
//   node benchmarks/run.mjs [--out src/data/benchmarks.json] [--runs 3]
//
// The harness measures the published claricle Ruby gem against incumbent
// command-line tools installed on the benchmark host. `claricle` rows are
// timed in-process through benchmarks/claricle_runner.rb (file read,
// conversion, output write, with the gem loaded once); every incumbent row is
// timed around a complete CLI process invocation. Each tool and case is run
// `--runs` times (default 3) into separate output files; the median elapsed
// time is reported, and `deterministic` is true only when all runs are
// byte-identical. Every number in the emitted JSON comes from this run.
//
// The tool and case lists are deliberately small and honest: a tool that is
// not installed, has no CLI, or cannot perform a case is recorded as
// not-measured or as a failed row with the reason; no figure is invented.

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import { performance } from 'node:perf_hooks';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const FIXTURES = join(HERE, 'fixtures');

function parseArgs(argv) {
  const options = {
    out: join(ROOT, 'src', 'data', 'benchmarks.json'),
    runs: Number(process.env.BENCH_RUNS ?? 3),
    cases: [],
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--out') {
      options.out = resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--runs') {
      options.runs = Number(argv[i + 1]);
      i += 1;
    } else if (arg === '--case') {
      options.cases.push(argv[i + 1]);
      i += 1;
    } else if (arg === '--help' || arg === '-h') {
      console.log('usage: node benchmarks/run.mjs [--out <path>] [--runs <n>] [--case <name>]...');
      process.exit(0);
    }
  }
  if (!Number.isInteger(options.runs) || options.runs < 1) {
    throw new Error(`--runs must be a positive integer, got ${options.runs}`);
  }
  return options;
}

const options = parseArgs(process.argv.slice(2));
const RUNS = options.runs;

const TIMEOUT_MS = 300_000;

function runCapture(cmd, args, opts = {}) {
  return spawnSync(cmd, args, {
    encoding: 'utf8',
    timeout: opts.timeout ?? 60_000,
    maxBuffer: 64 * 1024 * 1024,
    cwd: opts.cwd,
  });
}

function which(bin) {
  const res = runCapture('which', [bin]);
  if (res.status !== 0) return null;
  const hit = (res.stdout ?? '').split('\n').map((line) => line.trim()).find(Boolean);
  return hit ?? null;
}

function firstLine(text) {
  return (text ?? '')
    .split('\n')
    .map((line) => line.trim())
    .find(Boolean) ?? '';
}

function versionOutput(cmd, args, timeout = 60_000) {
  const res = runCapture(cmd, args, { timeout });
  return firstLine(`${res.stdout ?? ''}\n${res.stderr ?? ''}`);
}

function inkscapeVersion() {
  const plist = '/Applications/Inkscape.app/Contents/Info.plist';
  if (existsSync(plist)) {
    const res = runCapture('/usr/libexec/PlistBuddy', [
      '-c',
      'Print :CFBundleShortVersionString',
      plist,
    ]);
    if (res.status === 0) return `Inkscape ${firstLine(res.stdout)}`;
  }
  return versionOutput('inkscape', ['--version'], 120_000) || 'unknown';
}

function shellQuote(value) {
  return /^[A-Za-z0-9_./:=+-]+$/.test(value) ? value : `'${value.replaceAll("'", "'\\''")}'`;
}

function formatCommand(cmd, args, workDir) {
  const shown = [cmd, ...args].map((part) => {
    if (part.startsWith(FIXTURES)) return relative(ROOT, part);
    const workIndex = part.indexOf(workDir);
    if (workIndex !== -1) {
      const rest = part.slice(workIndex + workDir.length);
      const extension = rest.match(/\.[A-Za-z0-9]+$/)?.[0] ?? '';
      return `${part.slice(0, workIndex)}<out${extension}>`;
    }
    return part;
  });
  return `$ ${shown.map(shellQuote).join(' ')}`;
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function validateOutput(to, buffer) {
  if (!buffer || buffer.length === 0) return false;
  switch (to) {
    case 'png':
      return (
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
      );
    case 'svg': {
      const text = buffer.toString('utf8');
      return /<svg[\s>]/i.test(text) && /<\/svg>/i.test(text);
    }
    case 'pdf': {
      const text = buffer.toString('latin1');
      return text.startsWith('%PDF-') && text.includes('%%EOF');
    }
    case 'eps':
    case 'ps':
      return buffer.toString('latin1').startsWith('%!PS');
    case 'dib': {
      if (buffer.length >= 2 && buffer[0] === 0x42 && buffer[1] === 0x4d) return true;
      if (buffer.length < 4) return false;
      const header = buffer.readUInt32LE(0);
      return [12, 40, 52, 56, 108, 124].includes(header);
    }
    default:
      return true;
  }
}

function failureNote(res, finalOut) {
  if (res.error?.code === 'ETIMEDOUT') {
    return `timed out after ${res.timeout ?? TIMEOUT_MS} ms`;
  }
  const raw = `${res.stderr ?? ''}\n${res.stdout ?? ''}`;
  const lines = raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 2);
  if (lines.length > 0) return lines.join(' | ').slice(0, 300);
  if (res.status !== 0) return `exit status ${res.status}`;
  if (res.error) return `${res.error.code ?? 'error'}: ${res.error.message}`;
  if (!existsSync(finalOut)) return `no output written to ${relative(ROOT, finalOut)}`;
  return 'conversion failed';
}

// Tools discovered on the host, in the order they are published.
const TOOL_IDS = [
  'claricle',
  'resvg',
  'rsvg-convert',
  'magick',
  'inkscape',
  'mutool',
  'pdftocairo',
  'pdftoppm',
  'gs',
  'potrace',
];

const TOOL_META = {
  claricle: {
    name: 'claricle',
    kind: 'eikogram',
    lane: 'Ruby gem, in-process library call',
    binary: 'ruby',
  },
  resvg: { name: 'resvg', kind: 'incumbent', lane: 'CLI', binary: 'resvg' },
  'rsvg-convert': {
    name: 'rsvg-convert (librsvg)',
    kind: 'incumbent',
    lane: 'CLI',
    binary: 'rsvg-convert',
  },
  magick: { name: 'ImageMagick (magick)', kind: 'incumbent', lane: 'CLI', binary: 'magick' },
  inkscape: { name: 'Inkscape', kind: 'incumbent', lane: 'CLI', binary: 'inkscape' },
  mutool: { name: 'MuPDF (mutool draw)', kind: 'incumbent', lane: 'CLI', binary: 'mutool' },
  pdftocairo: { name: 'Poppler (pdftocairo)', kind: 'incumbent', lane: 'CLI', binary: 'pdftocairo' },
  pdftoppm: { name: 'Poppler (pdftoppm)', kind: 'incumbent', lane: 'CLI', binary: 'pdftoppm' },
  gs: { name: 'Ghostscript (gs)', kind: 'incumbent', lane: 'CLI', binary: 'gs' },
  potrace: { name: 'potrace', kind: 'incumbent', lane: 'CLI', binary: 'potrace' },
};

function discoverTools() {
  const tools = {};
  for (const id of TOOL_IDS) {
    const meta = TOOL_META[id];
    if (id === 'claricle') {
      tools[id] = {
        id,
        name: meta.name,
        kind: meta.kind,
        lane: meta.lane,
        version: 'unknown',
        path: null,
        available: which('ruby') !== null,
      };
      continue;
    }
    const path = which(meta.binary);
    if (!path) {
      tools[id] = {
        id,
        name: meta.name,
        kind: meta.kind,
        lane: meta.lane,
        version: 'unknown',
        path: null,
        available: false,
      };
      continue;
    }
    let version = 'unknown';
    switch (id) {
      case 'resvg':
        version = versionOutput('resvg', ['--version']);
        break;
      case 'rsvg-convert':
        version = versionOutput('rsvg-convert', ['--version']);
        break;
      case 'magick':
        version = versionOutput('magick', ['-version'])
          .replace(/^Version:\s*/, '')
          .replace(/\s+https?:\/\/\S+$/, '');
        break;
      case 'inkscape':
        version = inkscapeVersion();
        break;
      case 'mutool':
        version = versionOutput('mutool', ['-v']);
        break;
      case 'pdftocairo':
        version = versionOutput('pdftocairo', ['-v']);
        break;
      case 'pdftoppm':
        version = versionOutput('pdftoppm', ['-v']);
        break;
      case 'gs':
        version = versionOutput('gs', ['--version']);
        break;
      case 'potrace':
        version = versionOutput('potrace', ['--version']);
        break;
      default:
        version = 'unknown';
    }
    tools[id] = {
      id,
      name: meta.name,
      kind: meta.kind,
      lane: meta.lane,
      version,
      path: path ? path.split('/').pop() : null,
      available: true,
    };
  }
  return tools;
}

// The cases. Every row is measured with the same fixture across the listed
// tools, so a case is directly comparable. `tools` lists only tools expected
// to attempt the case; tools that cannot serve it are recorded in the case
// note or as an honest failed row (for example Ghostscript has no SVG device).
const CASES = [
  {
    name: 'svg-to-png',
    input: 'drawing.svg',
    from: 'svg',
    to: 'png',
    tools: ['claricle', 'resvg', 'rsvg-convert', 'magick', 'inkscape'],
    note: 'Rasterise the 320×240 SVG drawing fixture (rectangles, circles, paths, lines) to PNG at the fixture width.',
  },
  {
    name: 'emf-to-svg',
    input: 'image1.emf',
    from: 'emf',
    to: 'svg',
    tools: ['claricle', 'inkscape', 'magick'],
    note: 'Convert the 92 KB EMF fixture to SVG. ImageMagick has no EMF decoder on this host and fails through its missing LibreOffice delegate; the row records the attempt.',
  },
  {
    name: 'pdf-to-svg',
    input: 'sample.pdf',
    from: 'pdf',
    to: 'svg',
    tools: ['claricle', 'mutool', 'pdftocairo', 'inkscape'],
    note: 'Convert the one-page PDF fixture to SVG.',
  },
  {
    name: 'pdf-to-png',
    input: 'sample.pdf',
    from: 'pdf',
    to: 'png',
    tools: ['claricle', 'mutool', 'pdftoppm', 'gs', 'magick'],
    note: 'Render the one-page PDF fixture to PNG. Ghostscript uses png16m at 96 dpi.',
  },
  {
    name: 'eps-to-svg',
    input: 'rect_and_line.eps',
    from: 'eps',
    to: 'svg',
    tools: ['claricle', 'magick', 'inkscape', 'gs'],
    note: 'Convert the EPS fixture to SVG. Ghostscript 10.07.0 has no SVG output device, so its row records the failed attempt rather than a result.',
  },
  {
    name: 'eps-to-png',
    input: 'rect_and_line.eps',
    from: 'eps',
    to: 'png',
    tools: ['claricle', 'gs', 'magick'],
    note: 'Render the EPS fixture to PNG; Ghostscript uses png16m at 96 dpi.',
  },
  {
    name: 'cgm-to-pdf',
    input: 'sample.cgm',
    from: 'cgm',
    to: 'pdf',
    tools: ['claricle', 'magick'],
    note: 'Convert the CGM fixture to PDF. ImageMagick has no CGM decoder on this host; the row records the attempt.',
  },
  {
    name: 'cgm-to-svg',
    input: 'sample.cgm',
    from: 'cgm',
    to: 'svg',
    tools: ['claricle', 'magick'],
    note: 'Convert the CGM fixture to SVG. ImageMagick has no CGM decoder on this host; the row records the attempt.',
  },
  {
    name: 'png-to-dib',
    input: 'qr.png',
    from: 'png',
    to: 'dib',
    tools: ['claricle', 'magick'],
    note: 'Convert the 148×148 RGBA PNG fixture to a DIB bitmap.',
  },
  {
    name: 'pbm-to-svg',
    input: 'trace.pbm',
    from: 'pbm',
    to: 'svg',
    tools: ['potrace', 'claricle'],
    note: 'Trace the 148×148 monochrome bitmap (PBM) to SVG with potrace. claricle does not accept PBM, so its row records the failed attempt; PNG and DIB raster → vector tracing ships in the claricle 0.4.4 hub crate.',
  },
];

// Argument builders for each incumbent CLI. Each returns the output file the
// tool is expected to leave on disk (pdftoppm derives its name from a base).
const COMMANDS = {
  resvg: {
    build: (_c, input, out) => ({ cmd: 'resvg', args: [input, out], finalOut: out }),
  },
  'rsvg-convert': {
    build: (_c, input, out) => ({ cmd: 'rsvg-convert', args: ['-o', out, input], finalOut: out }),
  },
  magick: {
    build: (_c, input, out) => ({ cmd: 'magick', args: [input, out], finalOut: out }),
  },
  inkscape: {
    build: (c, input, out) => ({
      cmd: 'inkscape',
      args: [input, `--export-type=${c.to}`, `--export-filename=${out}`],
      finalOut: out,
    }),
  },
  mutool: {
    build: (c, input, out) => ({
      cmd: 'mutool',
      args: ['draw', '-F', c.to, '-o', out, input],
      finalOut: out,
    }),
  },
  pdftocairo: {
    build: (_c, input, out) => ({ cmd: 'pdftocairo', args: ['-svg', input, out], finalOut: out }),
  },
  pdftoppm: {
    build: (_c, input, out) => {
      const base = out.replace(/\.png$/, '');
      return { cmd: 'pdftoppm', args: ['-png', '-singlefile', input, base], finalOut: `${base}.png` };
    },
  },
  gs: {
    build: (c, input, out) => {
      if (c.to === 'svg') {
        return {
          cmd: 'gs',
          args: [
            '-q',
            '-dSAFER',
            '-dBATCH',
            '-dNOPAUSE',
            '-sDEVICE=svg',
            `-sOutputFile=${out}`,
            input,
          ],
          finalOut: out,
        };
      }
      return {
        cmd: 'gs',
        args: [
          '-q',
          '-dSAFER',
          '-dBATCH',
          '-dNOPAUSE',
          '-sDEVICE=png16m',
          '-r96',
          `-sOutputFile=${out}`,
          input,
        ],
        finalOut: out,
      };
    },
  },
  potrace: {
    build: (_c, input, out) => ({ cmd: 'potrace', args: [input, '-s', '-o', out], finalOut: out }),
  },
};

function claricleCallsRunner() {
  return join(HERE, 'claricle_runner.rb');
}

function runClaricle(workDir, selectedCases) {
  const claricleCases = [];
  for (const caseDef of selectedCases) {
    if (!caseDef.tools.includes('claricle')) continue;
    claricleCases.push({
      name: caseDef.name,
      input: join(FIXTURES, caseDef.input),
      to: caseDef.to,
      out_dir: join(workDir, caseDef.name, 'claricle'),
      runs: RUNS,
    });
  }
  const manifestPath = join(workDir, 'claricle-manifest.json');
  writeFileSync(manifestPath, JSON.stringify({ cases: claricleCases }, null, 2));

  const started = performance.now();
  const res = spawnSync('ruby', [claricleCallsRunner(), manifestPath], {
    encoding: 'utf8',
    timeout: 1_800_000,
    maxBuffer: 64 * 1024 * 1024,
    env: process.env,
  });
  const wallMs = performance.now() - started;

  if (res.status !== 0 || !res.stdout) {
    const detail = firstLine(`${res.stderr ?? ''}\n${res.stdout ?? ''}`) || res.error?.message || 'no output';
    return {
      ok: false,
      error: `claricle runner failed: ${detail}`,
      wallMs,
      results: {},
    };
  }
  try {
    const parsed = JSON.parse(res.stdout);
    const results = {};
    for (const item of parsed.cases ?? []) results[item.name] = item;
    return {
      ok: true,
      error: null,
      wallMs,
      version: parsed.version,
      nativeAvailable: parsed.native_available,
      requireMs: parsed.require_ms,
      results,
    };
  } catch (error) {
    return {
      ok: false,
      error: `claricle runner emitted invalid JSON: ${error.message}`,
      wallMs,
      results: {},
    };
  }
}

function claricleRow(caseDef, claricleRun, tool) {
  const rowBase = {
    name: caseDef.name,
    input: `benchmarks/fixtures/${caseDef.input}`,
    from: caseDef.from,
    to: caseDef.to,
    tool: 'claricle',
    tool_version: claricleRun.version ?? tool.version,
    tool_kind: tool.kind,
    ok: false,
    ms_median: null,
    ms_samples: [],
    bytes: null,
    sha256: null,
    deterministic: null,
    valid: null,
    command: `Claricle::Image.from_path("benchmarks/fixtures/${caseDef.input}").convert(to: :${caseDef.to})`,
    notes: '',
  };

  if (!claricleRun.ok) {
    return { ...rowBase, notes: claricleRun.error ?? 'claricle runner failed' };
  }
  const result = claricleRun.results[caseDef.name];
  if (!result) {
    return { ...rowBase, notes: 'claricle runner returned no result for this case' };
  }
  if (!result.ok) {
    return { ...rowBase, notes: result.error ?? 'conversion failed' };
  }

  const samples = result.runs.map((run) => Number(run.ms.toFixed(3)));
  const hashes = result.runs.map((run) => run.sha256);
  const deterministic = hashes.every((hash) => hash === hashes[0]);
  let buffer = null;
  if (result.output && existsSync(result.output)) {
    buffer = readFileSync(result.output);
  }
  const valid = buffer ? validateOutput(caseDef.to, buffer) : false;
  const lastRun = result.runs[result.runs.length - 1];
  const native = claricleRun.nativeAvailable ? 'available' : 'unavailable';
  const notes = [
    `In-process Ruby library call (read, convert, write); gem ${claricleRun.version}; native hub lane ${native}`,
    `lossiness: ${result.lossiness ?? 'unknown'}`,
    deterministic ? 'byte-identical across runs' : 'output differed across runs',
    valid ? 'structural check passed' : 'structural check failed',
  ].join('; ');

  return {
    ...rowBase,
    ok: true,
    ms_median: Number(median(samples).toFixed(3)),
    ms_samples: samples,
    bytes: buffer ? buffer.length : lastRun.bytes,
    sha256: lastRun.sha256,
    deterministic,
    valid,
    lossiness: result.lossiness ?? null,
    notes,
  };
}

function incumbentRow(caseDef, tool, workDir) {
  const inputPath = join(FIXTURES, caseDef.input);
  let commandShown = '';
  const samples = [];
  const hashes = [];
  let bytes = null;
  let valid = null;
  let lastError = null;
  let finalOut = null;

  for (let i = 0; i < RUNS; i += 1) {
    const outPath = join(workDir, caseDef.name, tool.id, `run-${i}.${caseDef.to}`);
    mkdirSync(dirname(outPath), { recursive: true });
    const built = COMMANDS[tool.id].build(caseDef, inputPath, outPath);
    finalOut = built.finalOut;
    if (!commandShown) commandShown = formatCommand(built.cmd, built.args, workDir);

    const started = performance.now();
    const res = spawnSync(built.cmd, built.args, {
      timeout: TIMEOUT_MS,
      maxBuffer: 64 * 1024 * 1024,
      env: process.env,
    });
    const elapsed = performance.now() - started;

    if (res.error || res.status !== 0 || !existsSync(finalOut)) {
      lastError = failureNote(res, finalOut);
      break;
    }
    const buffer = readFileSync(finalOut);
    if (buffer.length === 0) {
      lastError = 'output file is empty';
      break;
    }
    samples.push(Number(elapsed.toFixed(3)));
    hashes.push(sha256(buffer));
    bytes = buffer.length;
    valid = validateOutput(caseDef.to, buffer);
  }

  const inputRel = `benchmarks/fixtures/${caseDef.input}`;
  const base = {
    name: caseDef.name,
    input: inputRel,
    from: caseDef.from,
    to: caseDef.to,
    tool: tool.id,
    tool_version: tool.version,
    tool_kind: tool.kind,
    ok: false,
    ms_median: null,
    ms_samples: [],
    bytes: null,
    sha256: null,
    deterministic: null,
    valid: null,
    command: commandShown,
    notes: '',
  };

  if (lastError) {
    return { ...base, notes: lastError };
  }

  const deterministic = hashes.every((hash) => hash === hashes[0]);
  const notes = [
    'CLI process invocation (process start, conversion, exit included)',
    deterministic ? 'byte-identical across runs' : 'output differed across runs',
    valid ? 'structural check passed' : 'structural check failed',
  ].join('; ');

  return {
    ...base,
    ok: true,
    ms_median: Number(median(samples).toFixed(3)),
    ms_samples: samples,
    bytes,
    sha256: hashes[hashes.length - 1],
    deterministic,
    valid,
    notes,
  };
}

function environmentInfo() {
  const sw = runCapture('sw_vers');
  const swFields = {};
  for (const line of (sw.stdout ?? '').split('\n')) {
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    swFields[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
  const swName = swFields.ProductName ?? 'macOS';
  const swVersion = swFields.ProductVersion ?? '';
  const swBuild = swFields.BuildVersion ?? '';
  const kernel = versionOutput('uname', ['-r']);
  const arch = versionOutput('uname', ['-m']);
  const cpu = versionOutput('sysctl', ['-n', 'machdep.cpu.brand_string']);
  const ruby = `ruby ${versionOutput('ruby', ['-v'])}`.replace(/^ruby ruby /, 'ruby ');
  return {
    os: `${swName} ${swVersion} (${swBuild})`.trim(),
    kernel,
    arch,
    cpu,
    cpu_count: os.cpus().length,
    node: process.version,
    ruby,
    load_average_start: os.loadavg().map((value) => Number(value.toFixed(2))),
    load_average_end: [],
  };
}

function notMeasuredList() {
  const entries = [
    {
      tool: 'fig2dev',
      reason: which('fig2dev')
        ? 'installed but not covered by a case in this suite (no FIG fixture)'
        : 'not installed on the benchmark host',
    },
    {
      tool: 'vtracer',
      reason: which('vtracer')
        ? 'installed but not covered by a case in this suite'
        : 'not installed on the benchmark host',
    },
    {
      tool: 'hayro',
      reason: 'Rust library with no command-line tool to invoke',
    },
    {
      tool: 'krilla',
      reason: 'Rust library with no command-line tool to invoke',
    },
    {
      tool: 'claricle-wasm',
      reason: 'no built Node bundle available on the benchmark host',
    },
  ];
  return entries;
}

function main() {
  const workDir = mkdtempSync(join(tmpdir(), 'eikogram-bench-'));
  const environment = environmentInfo();

  const selectedCases = CASES.filter(
    (caseDef) => options.cases.length === 0 || options.cases.includes(caseDef.name),
  );
  if (options.cases.length > 0 && selectedCases.length !== options.cases.length) {
    throw new Error(
      `unknown case name(s): ${options.cases.filter((name) => !CASES.some((c) => c.name === name)).join(', ')}`,
    );
  }

  const tools = discoverTools();
  const claricleRun = runClaricle(workDir, selectedCases);
  if (claricleRun.version) tools.claricle.version = claricleRun.version;
  if (tools.claricle.version === 'unknown') {
    const gem = runCapture('gem', ['list', 'claricle', '--local']);
    const match = (gem.stdout ?? '').match(/^claricle \(([^)]+)\)/m);
    if (match) tools.claricle.version = match[1];
  }

  const rows = [];
  for (const caseDef of selectedCases) {
    for (const toolId of caseDef.tools) {
      if (toolId === 'claricle') {
        rows.push(claricleRow(caseDef, claricleRun, tools.claricle));
        continue;
      }
      const tool = tools[toolId];
      if (!tool?.available) {
        rows.push({
          name: caseDef.name,
          input: `benchmarks/fixtures/${caseDef.input}`,
          from: caseDef.from,
          to: caseDef.to,
          tool: toolId,
          tool_version: 'unknown',
          tool_kind: TOOL_META[toolId].kind,
          ok: false,
          ms_median: null,
          ms_samples: [],
          bytes: null,
          sha256: null,
          deterministic: null,
          valid: null,
          command: '',
          notes: `${toolId} is not installed on the benchmark host`,
        });
        continue;
      }
      rows.push(incumbentRow(caseDef, tool, workDir));
    }
  }

  environment.load_average_end = os.loadavg().map((value) => Number(value.toFixed(2)));

  const payload = {
    schema: 'eikogram-benchmarks/1',
    measured_on: new Date().toISOString().slice(0, 10),
    environment,
    methodology: {
      runs: RUNS,
      timeout_ms: TIMEOUT_MS,
      timing:
        'Wall-clock milliseconds around each complete tool invocation measured with performance.now(); median of the recorded runs reported. Incumbent rows include process spawn and exit. claricle rows time the Ruby library call in-process (file read, conversion, output write) with the gem loaded once, so Ruby startup and gem loading are excluded.',
      validity:
        'Each output is checked by a structural rule for its target format: PNG signature, an SVG root element with a closing tag, a PDF header and %%EOF, a PostScript/EPS header, or a DIB bitmap header.',
      determinism:
        'Every tool and case is run into separate output files; deterministic is true only when every run produces byte-identical output (equal SHA-256).',
      load:
        'The host load average at the start and end of the run is recorded in environment. A busy host inflates process wall times and adds scheduling noise; compare figures within this run and re-run on an idle host for cleaner numbers.',
      reproduce: 'node benchmarks/run.mjs',
    },
    tools: TOOL_IDS.map((id) => tools[id]).filter((tool) => tool.available),
    claricle_native_available: claricleRun.nativeAvailable ?? null,
    claricle_require_ms: claricleRun.requireMs ? Number(claricleRun.requireMs.toFixed(1)) : null,
    not_measured: notMeasuredList(),
    case_notes: Object.fromEntries(selectedCases.map((caseDef) => [caseDef.name, caseDef.note])),
    cases: rows,
  };

  mkdirSync(dirname(options.out), { recursive: true });
  writeFileSync(options.out, `${JSON.stringify(payload, null, 2)}\n`);
  const okRows = rows.filter((row) => row.ok).length;
  console.log(
    `wrote ${relative(ROOT, options.out)}: ${rows.length} rows (${okRows} ok) across ${selectedCases.length} cases; runs=${RUNS}`
  );
  if (claricleRun.error) console.error(claricleRun.error);
}

main();
