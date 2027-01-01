/**
 * The per-format/profile conformance status matrix.
 *
 * `conformance-matrix.json` is the single source of truth for the matrix
 * rendered on `/measurements/` and summarised on `/trust/`, and it is served
 * statically at `/conformance-matrix.json`. It records one row per
 * (format, profile or lens): the engine that ships the profile (Ruby, Rust,
 * both or none), the requirement scope with the published counts where they
 * exist, the parity evidence (the recorded veraPDF 1.30.2 180/180 harness,
 * `self-reported` lens counts, or `none`), the status and the evidence links,
 * including the formats for which the hub has no conform lens.
 *
 * Every count and profile id in the file is verified against the published
 * measurements (`measurements.json`) and recorded conformance evidence
 * (`conformance.json`); this module only derives the views the pages and
 * tests render.
 */

import matrix from './conformance-matrix.json';
import type { FormatSlug } from './formats';

export type EngineAvailability = 'ruby' | 'rust' | 'both' | 'none';
export type ConformanceStatus = 'shipped' | 'partial' | 'planned' | 'no-lens';
export type FormatKind = 'vector' | 'raster' | 'matrix';

export interface ConformanceEvidenceLink {
  label: string;
  url: string;
}

export interface ConformanceMatrixRow {
  format: FormatSlug;
  /** Profile id as the lens names it; null for a format with no conform lens. */
  profile: string | null;
  /** Alternate profile argument names the lens accepts. */
  aliases: string[];
  /** Human-readable profile or lens label. */
  label: string;
  engine: EngineAvailability;
  status: ConformanceStatus;
  /** Requirement / rule scope summary. */
  scope: string;
  /** Declared requirement rules, where a published count exists. */
  rules: number | null;
  /** Declared rules backed by a shipped check (Ruby measured profiles). */
  registered: number | null;
  /** Parity evidence: the recorded veraPDF figure, `self-reported`, or `none`. */
  parity: string;
  /** veraPDF flavour of a parity row, else null. */
  parity_flavour: string | null;
  parity_detail: string | null;
  evidence: ConformanceEvidenceLink[];
  notes: string[];
}

export interface ConformanceFormatEntry {
  format: FormatSlug;
  name: string;
  long_name: string;
  kind: FormatKind;
  /** Whether the format has a conform lens in any engine. */
  lens: boolean;
  engine: EngineAvailability;
  status: ConformanceStatus;
  summary: string;
  notes: string[];
}

export interface ConformanceMatrixFile {
  schema: string;
  note: string;
  hub: {
    repository: string;
    version: string;
    conform_entry: string;
  };
  definitions: Record<string, string>;
  formats: ConformanceFormatEntry[];
  rows: ConformanceMatrixRow[];
}

export const CONFORMANCE_MATRIX = matrix as ConformanceMatrixFile;

export const CONFORMANCE_MATRIX_SCHEMA = 'eikogram-conformance-matrix/1';

export const ENGINE_ORDER: EngineAvailability[] = ['ruby', 'rust', 'both', 'none'];

export const STATUS_ORDER: ConformanceStatus[] = ['shipped', 'partial', 'planned', 'no-lens'];

export const ENGINE_LABELS: Record<EngineAvailability, string> = {
  ruby: 'Ruby',
  rust: 'Rust',
  both: 'Ruby + Rust',
  none: 'None',
};

export const STATUS_LABELS: Record<ConformanceStatus, string> = {
  shipped: 'Shipped',
  partial: 'Partial',
  planned: 'Planned',
  'no-lens': 'No lens',
};

/** Every format entry of the matrix, in hub format order. */
export const conformanceMatrixFormats = (): ConformanceFormatEntry[] =>
  CONFORMANCE_MATRIX.formats;

/** Every row of the matrix, grouped by format in hub format order. */
export const conformanceMatrixRows = (): ConformanceMatrixRow[] => CONFORMANCE_MATRIX.rows;

/** The format entry for one hub format. */
export const conformanceFormatEntry = (
  format: FormatSlug,
): ConformanceFormatEntry | undefined =>
  CONFORMANCE_MATRIX.formats.find((entry) => entry.format === format);

/** The rows of one format, in matrix order. */
export const conformanceRowsForFormat = (format: FormatSlug): ConformanceMatrixRow[] =>
  CONFORMANCE_MATRIX.rows.filter((row) => row.format === format);

/** One (format, profile) row, if the matrix lists it. */
export const conformanceMatrixRow = (
  format: FormatSlug,
  profile: string,
): ConformanceMatrixRow | undefined =>
  CONFORMANCE_MATRIX.rows.find((row) => row.format === format && row.profile === profile);

/** True when the row carries the recorded veraPDF parity figure. */
export const isVeraPdfParityRow = (row: ConformanceMatrixRow): boolean =>
  row.parity.startsWith('veraPDF');

/** The rows covered by the recorded veraPDF parity harness. */
export const veraPdfParityRows = (): ConformanceMatrixRow[] =>
  CONFORMANCE_MATRIX.rows.filter(isVeraPdfParityRow);

/** The formats with no conform lens (rows with engine `none`). */
export const noLensFormats = (): ConformanceFormatEntry[] =>
  CONFORMANCE_MATRIX.formats.filter((entry) => !entry.lens);

export interface MatrixStats {
  formats: number;
  lensFormats: number;
  noLensFormats: number;
  rows: number;
  profiles: number;
  ruby: number;
  rust: number;
  both: number;
  none: number;
  shipped: number;
  partial: number;
  planned: number;
  noLens: number;
  verapdfParity: number;
}

/** Counts derived from the matrix rows and format entries. */
export const conformanceMatrixStats = (): MatrixStats => {
  const rows = CONFORMANCE_MATRIX.rows;
  const formats = CONFORMANCE_MATRIX.formats;
  const countEngine = (engine: EngineAvailability): number =>
    rows.filter((row) => row.engine === engine).length;
  const countStatus = (status: ConformanceStatus): number =>
    rows.filter((row) => row.status === status).length;
  const lensFormats = formats.filter((entry) => entry.lens).length;
  return {
    formats: formats.length,
    lensFormats,
    noLensFormats: formats.length - lensFormats,
    rows: rows.length,
    profiles: rows.filter((row) => row.profile !== null).length,
    ruby: countEngine('ruby'),
    rust: countEngine('rust'),
    both: countEngine('both'),
    none: countEngine('none'),
    shipped: countStatus('shipped'),
    partial: countStatus('partial'),
    planned: countStatus('planned'),
    noLens: countStatus('no-lens'),
    verapdfParity: rows.filter(isVeraPdfParityRow).length,
  };
};
