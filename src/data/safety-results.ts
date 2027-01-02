export type SafetyReport = {
  measuredOn: string;
  memoryLimitMiB: number;
  SAFETY_RESULTS: readonly SafetyResult[];
};

export type SafetyResult =
  | { name: string; harness: false; covered: false; status: 'not measured' }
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
