import receipt from '../../public/examples/figure-pipeline/receipt.json';

/** Publisher verdicts are checked against the format-specific contract in the spec. */
export interface FigureConformance {
  status: string;
  profile?: string;
  validator_version?: string;
  findings_count?: number;
  reason?: string;
}

export interface FigureOutput {
  path: string;
  format: string;
  sha256: string;
  conformance: FigureConformance;
}

export interface FigureReceipt {
  input: string;
  outputs: FigureOutput[];
}

/** Receipt paths are relative to this public example directory. */
export const FIGURE_PIPELINE_BASE = '/examples/figure-pipeline/';
export const FIGURE_PIPELINE_RECEIPT: FigureReceipt = receipt;
