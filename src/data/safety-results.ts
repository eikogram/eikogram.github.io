// The date and memory limit apply to the measured parsers in this batch.
export const measuredOn: string | null = null;
export const memoryLimitMiB: number | null = null;

export type SafetyResult =
  | { name: string; covered: false; status: 'not measured' }
  | {
      name: string;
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
  { name: 'emf-rs', covered: false, status: 'not measured' },
  { name: 'pdf-rs', covered: false, status: 'not measured' },
  { name: 'cgm-rs', covered: false, status: 'not measured' },
  { name: 'eikogram-postscript', covered: false, status: 'not measured' },
  { name: 'eikogram-postsvg', covered: false, status: 'not measured' },
  { name: 'eikogram-svg-conform', covered: false, status: 'not measured' },
  { name: 'eikopixel-png', covered: false, status: 'not measured' },
];
