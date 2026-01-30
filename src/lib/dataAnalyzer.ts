import type { 
  ColumnInfo, 
  StatisticalSummary, 
  DataQualityIssue, 
  EDAResult 
} from '@/types/analysis';

export function analyzeData(data: Record<string, unknown>[]): EDAResult {
  if (!data || data.length === 0) {
    throw new Error('Empty dataset');
  }

  const columns = Object.keys(data[0]);
  const columnInfos: ColumnInfo[] = columns.map(col => analyzeColumn(data, col));
  const statistics: StatisticalSummary[] = columnInfos
    .filter(c => c.type === 'number')
    .map(c => calculateStatistics(data, c.name));

  const duplicateCount = findDuplicates(data);
  const totalMissing = columnInfos.reduce((acc, col) => acc + col.nullCount, 0);
  const totalCells = data.length * columns.length;

  return {
    rowCount: data.length,
    columnCount: columns.length,
    columns: columnInfos,
    statistics,
    duplicateCount,
    duplicatePercentage: (duplicateCount / data.length) * 100,
    totalMissingValues: totalMissing,
    missingPercentage: (totalMissing / totalCells) * 100,
  };
}

function analyzeColumn(data: Record<string, unknown>[], columnName: string): ColumnInfo {
  const values = data.map(row => row[columnName]);
  const nonNullValues = values.filter(v => v !== null && v !== undefined && v !== '');
  const uniqueValues = new Set(nonNullValues);

  return {
    name: columnName,
    type: inferType(nonNullValues),
    nonNullCount: nonNullValues.length,
    nullCount: values.length - nonNullValues.length,
    uniqueCount: uniqueValues.size,
    sampleValues: Array.from(uniqueValues).slice(0, 5) as (string | number | boolean | null)[],
  };
}

function inferType(values: unknown[]): ColumnInfo['type'] {
  if (values.length === 0) return 'string';

  const types = values.map(v => {
    if (typeof v === 'number' || (!isNaN(Number(v)) && v !== '')) return 'number';
    if (typeof v === 'boolean' || v === 'true' || v === 'false') return 'boolean';
    if (isValidDate(String(v))) return 'date';
    return 'string';
  });

  const typeCounts = types.reduce((acc, t) => {
    acc[t] = (acc[t] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const dominantType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0];
  if (dominantType[1] / values.length < 0.8) return 'mixed';
  return dominantType[0] as ColumnInfo['type'];
}

function isValidDate(value: string): boolean {
  const date = new Date(value);
  return !isNaN(date.getTime()) && value.match(/\d{4}[-/]\d{1,2}[-/]\d{1,2}/) !== null;
}

function calculateStatistics(data: Record<string, unknown>[], column: string): StatisticalSummary {
  const values = data
    .map(row => Number(row[column]))
    .filter(v => !isNaN(v))
    .sort((a, b) => a - b);

  const n = values.length;
  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / n;
  const median = n % 2 === 0 
    ? (values[n / 2 - 1] + values[n / 2]) / 2 
    : values[Math.floor(n / 2)];
  const variance = values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / n;
  const std = Math.sqrt(variance);
  const q1 = values[Math.floor(n * 0.25)];
  const q3 = values[Math.floor(n * 0.75)];

  return {
    column,
    min: values[0],
    max: values[n - 1],
    mean,
    median,
    std,
    q1,
    q3,
  };
}

function findDuplicates(data: Record<string, unknown>[]): number {
  const seen = new Set<string>();
  let duplicates = 0;

  for (const row of data) {
    const key = JSON.stringify(row);
    if (seen.has(key)) {
      duplicates++;
    } else {
      seen.add(key);
    }
  }

  return duplicates;
}

export function detectIssues(
  data: Record<string, unknown>[], 
  eda: EDAResult
): DataQualityIssue[] {
  const issues: DataQualityIssue[] = [];
  let issueId = 0;

  // Missing values detection
  for (const col of eda.columns) {
    if (col.nullCount > 0) {
      const percentage = (col.nullCount / eda.rowCount) * 100;
      const severity = percentage > 30 ? 'HIGH' : percentage > 10 ? 'MEDIUM' : 'LOW';
      
      issues.push({
        id: `issue-${issueId++}`,
        type: 'missing_values',
        severity,
        column: col.name,
        count: col.nullCount,
        percentage,
        description: `Column "${col.name}" has ${col.nullCount} missing values (${percentage.toFixed(1)}%)`,
        rootCause: getMissingValueRootCause(col, percentage),
        impact: getMissingValueImpact(col, percentage),
        recommendation: getMissingValueRecommendation(col, percentage),
      });
    }
  }

  // Duplicate detection
  if (eda.duplicateCount > 0) {
    const percentage = eda.duplicatePercentage;
    const severity = percentage > 20 ? 'HIGH' : percentage > 5 ? 'MEDIUM' : 'LOW';
    
    issues.push({
      id: `issue-${issueId++}`,
      type: 'duplicates',
      severity,
      count: eda.duplicateCount,
      percentage,
      description: `Dataset contains ${eda.duplicateCount} duplicate rows (${percentage.toFixed(1)}%)`,
      rootCause: 'Duplicate records typically result from data ingestion errors, merge operations without deduplication, or repeated data collection processes.',
      impact: 'Duplicates can inflate metrics, skew statistical analysis, cause double-counting in reports, and lead to overfitting in ML models.',
      recommendation: 'Remove duplicates using a deduplication strategy. Consider keeping the first occurrence, last occurrence, or aggregating based on business logic.',
    });
  }

  // Outlier detection for numerical columns
  for (const stat of eda.statistics) {
    const iqr = stat.q3 - stat.q1;
    const lowerBound = stat.q1 - 1.5 * iqr;
    const upperBound = stat.q3 + 1.5 * iqr;
    
    const outliers = data.filter(row => {
      const val = Number(row[stat.column]);
      return !isNaN(val) && (val < lowerBound || val > upperBound);
    });

    if (outliers.length > 0) {
      const percentage = (outliers.length / eda.rowCount) * 100;
      const severity = percentage > 10 ? 'HIGH' : percentage > 3 ? 'MEDIUM' : 'LOW';
      
      issues.push({
        id: `issue-${issueId++}`,
        type: 'outliers',
        severity,
        column: stat.column,
        count: outliers.length,
        percentage,
        description: `Column "${stat.column}" has ${outliers.length} outliers (${percentage.toFixed(1)}%) outside IQR bounds [${lowerBound.toFixed(2)}, ${upperBound.toFixed(2)}]`,
        rootCause: 'Outliers may indicate data entry errors, measurement errors, genuine extreme values, or different population segments in the data.',
        impact: 'Outliers can significantly skew mean calculations, increase variance, affect regression coefficients, and reduce ML model performance.',
        recommendation: getOutlierRecommendation(stat.column, percentage),
      });
    }
  }

  return issues.sort((a, b) => {
    const severityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });
}

function getMissingValueRootCause(col: ColumnInfo, percentage: number): string {
  if (percentage > 50) {
    return `High missing rate suggests this field may be optional in data collection, or there's a systematic issue with data capture for "${col.name}".`;
  }
  if (percentage > 20) {
    return `Moderate missing values in "${col.name}" could indicate intermittent data collection issues or conditional field requirements.`;
  }
  return `Low missing rate in "${col.name}" suggests occasional data entry errors or edge cases where the field wasn't applicable.`;
}

function getMissingValueImpact(col: ColumnInfo, percentage: number): string {
  if (col.type === 'number') {
    return `Missing numerical values will affect statistical calculations, reduce training data for ML models, and may introduce bias if values are not missing at random.`;
  }
  return `Missing values reduce dataset completeness, may cause errors in joins/lookups, and could lead to incorrect conclusions if analysis ignores missing data patterns.`;
}

function getMissingValueRecommendation(col: ColumnInfo, percentage: number): string {
  if (percentage > 50) {
    return `Consider dropping column "${col.name}" if not critical, or investigate data source. If keeping, use robust imputation like multiple imputation.`;
  }
  if (col.type === 'number') {
    return `For numerical column "${col.name}", consider mean/median imputation for normal/skewed distributions respectively, or use predictive imputation methods.`;
  }
  return `For categorical column "${col.name}", consider mode imputation or creating a "Missing" category. Evaluate if missingness itself is informative.`;
}

function getOutlierRecommendation(column: string, percentage: number): string {
  if (percentage > 10) {
    return `High outlier rate in "${column}" warrants investigation. Consider Winsorization (capping at percentiles), robust scaling, or separate analysis of outlier population.`;
  }
  return `Review outliers in "${column}" individually. Options: remove if data errors, cap at IQR bounds, use robust statistics, or transform data (log, sqrt).`;
}
