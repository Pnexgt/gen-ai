export interface ColumnInfo {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'mixed';
  nonNullCount: number;
  nullCount: number;
  uniqueCount: number;
  sampleValues: (string | number | boolean | null)[];
}

export interface StatisticalSummary {
  column: string;
  min: number;
  max: number;
  mean: number;
  median: number;
  std: number;
  q1: number;
  q3: number;
  outlierCount: number;
}

export interface DataQualityIssue {
  id: string;
  type: 'missing_values' | 'duplicates' | 'outliers' | 'inconsistent_data' | 'invalid_format';
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  column?: string;
  count: number;
  percentage: number;
  description: string;
  rootCause: string;
  impact: string;
  recommendation: string;
  affectedRows?: number[];
}

export interface EDAResult {
  rowCount: number;
  columnCount: number;
  columns: ColumnInfo[];
  statistics: StatisticalSummary[];
  duplicateCount: number;
  duplicatePercentage: number;
  totalMissingValues: number;
  missingPercentage: number;
}

export interface AnalysisState {
  isUploaded: boolean;
  isAnalyzing: boolean;
  isAnalyzed: boolean;
  fileName: string | null;
  rawData: Record<string, unknown>[];
  eda: EDAResult | null;
  issues: DataQualityIssue[];
  error: string | null;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  intent?: string;
  isStreaming?: boolean;
}

export type Intent =
  | 'severity'
  | 'impact'
  | 'fix'
  | 'root_cause'
  | 'summary'
  | 'column_info'
  | 'general';
