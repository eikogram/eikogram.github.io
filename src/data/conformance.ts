/**
 * Recorded conformance evidence used by the benchmarks and compare pages.
 *
 * `conformance.json` is the single source of truth for the veraPDF parity
 * evidence recorded from the eikogram-pdf-ruby 0.8.19 release. The harness
 * was run in that repository; this site publishes the recorded result and
 * never labels it as a live measurement (`measured_live` is false). The
 * module only derives view descriptors (labels, counts, pointers) from the
 * file.
 */

import conformance from './conformance.json';

export type ConformanceStatus = 'recorded';

export interface ConformanceRecordedFrom {
  repository: string;
  package: string;
  version: string;
  pull_request: string;
  harness: string;
  harness_url: string;
  reproduce: string;
}

export interface VerapdfParity {
  validator: string;
  validator_version: string;
  verdicts_agree: number;
  verdicts_total: number;
  flavours: string[];
  flavour_labels: Record<string, string>;
  fixtures: number;
  fixtures_corpus: number;
  fixtures_generated: number;
}

export interface EmbeddedProfileFamily {
  key: string;
  label: string;
  profiles: string[];
}

export interface ConformanceFile {
  schema: string;
  status: ConformanceStatus;
  measured_live: boolean;
  note: string;
  recorded_from: ConformanceRecordedFrom;
  verapdf_parity: VerapdfParity;
  embedded_profiles: EmbeddedProfileFamily[];
  boundary: string;
}

export const CONFORMANCE = conformance as ConformanceFile;

/** The label the pages display beside the recorded evidence. */
export const CONFORMANCE_STATUS_LABEL = 'Recorded evidence — not a live measurement';

/** The parity result as "180/180". */
export const parityAgreeText = (): string =>
  `${CONFORMANCE.verapdf_parity.verdicts_agree}/${CONFORMANCE.verapdf_parity.verdicts_total}`;

/** True when every recorded verdict agrees with veraPDF. */
export const parityAllAgree = (): boolean =>
  CONFORMANCE.verapdf_parity.verdicts_total > 0 &&
  CONFORMANCE.verapdf_parity.verdicts_agree === CONFORMANCE.verapdf_parity.verdicts_total;

/** The veraPDF flavours covered by the parity harness, in recorded order. */
export const parityFlavours = (): string[] => CONFORMANCE.verapdf_parity.flavours;

/** Human-readable label for one veraPDF flavour. */
export const flavourLabel = (id: string): string =>
  CONFORMANCE.verapdf_parity.flavour_labels[id] ?? id;

/** The embedded PDF profile families recorded for eikogram-pdf 0.8.19. */
export const embeddedProfiles = (): EmbeddedProfileFamily[] =>
  CONFORMANCE.embedded_profiles;

/** Number of embedded PDF profile entries across the recorded families. */
export const embeddedProfileCount = (): number =>
  CONFORMANCE.embedded_profiles.reduce((total, family) => total + family.profiles.length, 0);

/** Owner/name of the source repository the evidence is recorded from. */
export const conformanceSourceRepo = (): string =>
  CONFORMANCE.recorded_from.repository.replace(/^https:\/\/github\.com\//, '');
