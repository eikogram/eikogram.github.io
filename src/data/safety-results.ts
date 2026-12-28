// The date and memory limit apply to the measured parsers in this batch.
export const measuredOn: string | null = null;
export const memoryLimitMiB: number | null = null;

export type SafetyResult =
  // null means harness availability is unverified. Only a confirmed absence is false.
  | { name: string; harness: boolean | null; covered: false; status: 'not measured' }
  | {
      name: string;
      harness: true;
      covered: true;
      status: 'measured';
      executions: number;
      panics: number;
      peakRssMiB: number;
      durationSeconds: number;
      tool: string;
      toolVersion: string;
      commit: string;
    };

export const SAFETY_RESULTS: readonly SafetyResult[] = [
  { name: 'emf-rs', harness: true, covered: false, status: 'not measured' },
  // Harness availability comes from the PDF and CGM parser reviews. Neither supplies run figures.
  { name: 'pdf-rs', harness: true, covered: false, status: 'not measured' },
  { name: 'cgm-rs', harness: true, covered: false, status: 'not measured' },
  { name: 'eikogram-postscript', harness: true, covered: false, status: 'not measured' },
  { name: 'eikogram-postsvg', harness: true, covered: false, status: 'not measured' },
  { name: 'eikogram-svg-conform', harness: true, covered: false, status: 'not measured' },
  { name: 'eikopixel-png', harness: true, covered: false, status: 'not measured' },
];
