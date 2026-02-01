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
  // Optimization: Single pass loop explicitly to avoid creating intermediate arrays (map/filter)
  // This reduces memory usage and GC pressure significantly for large datasets.
  const n = data.length;
  let nullCount = 0;
  let nonNullCount = 0;
  const uniqueValues = new Set<unknown>();

  // Create a sample buffer for type inference (max 1000 items)
  // This avoids checking "isDate" on 100k rows which is very slow.
  const sampleSize = Math.min(n, 1000);
  const typeCheckSample: unknown[] = [];

  // We'll iterate all for null counting and unique values (needed for stats)
  // but only collect a small sample for type inference.
  // Exception: Unique value set might blow up memory if all unique. 
  // We can limit unique value collection too? No, uniqueCount is important.
  // But we can just use Set.

  for (let i = 0; i < n; i++) {
    const val = data[i][columnName];
    if (val === null || val === undefined || val === '') {
      nullCount++;
    } else {
      nonNullCount++;
      uniqueValues.add(val);

      // Collect sample for type inference
      if (typeCheckSample.length < sampleSize) {
        typeCheckSample.push(val);
      } else if (i % Math.floor(n / sampleSize) === 0 && typeCheckSample.length < 2000) {
        // Reservoir sampling ish: grab a few more distributed ones if dataset is huge
        // to avoid bias processing only top rows.
        typeCheckSample.push(val);
      }
    }
  }

  return {
    name: columnName,
    type: inferType(typeCheckSample), // Use sample!
    nonNullCount,
    nullCount,
    uniqueCount: uniqueValues.size,
    sampleValues: Array.from(uniqueValues).slice(0, 5) as (string | number | boolean | null)[],
  };
}

function inferType(values: unknown[]): ColumnInfo['type'] {
  if (values.length === 0) return 'string';

  // Optimization: Single pass with counters, avoid .map allocation
  const counts = { number: 0, boolean: 0, date: 0, string: 0 };
  const len = values.length;

  for (let i = 0; i < len; i++) {
    const v = values[i];

    // Fast path checks
    if (typeof v === 'number') {
      counts.number++;
    } else if (typeof v === 'boolean') {
      counts.boolean++;
    } else {
      const s = String(v);
      // Check number string
      if (v !== '' && !isNaN(Number(v))) {
        counts.number++;
      } else if (s === 'true' || s === 'false') {
        counts.boolean++;
      } else if (isValidDate(s)) { // Heavy check last
        counts.date++;
      } else {
        counts.string++;
      }
    }
  }

  // Determine dominant
  const threshold = len * 0.8;
  if (counts.number >= threshold) return 'number';
  if (counts.boolean >= threshold) return 'boolean';
  if (counts.date >= threshold) return 'date';

  // If string dominates or mixed
  if (counts.string >= threshold) return 'string';

  return 'mixed';
}

function isValidDate(value: string): boolean {
  // Optimization: Regex check FIRST before Date object creation
  // Date parsing is expensive. Regex is fast.
  if (!/^\d{4}[-/]\d{1,2}[-/]\d{1,2}/.test(value)) return false;

  const date = new Date(value);
  return !isNaN(date.getTime());
}

function calculateStatistics(data: Record<string, unknown>[], column: string): StatisticalSummary {
  // Optimization: Use Float64Array to avoid Garbage Collection pressure and improve sort speed
  const n = data.length;
  const values = new Float64Array(n);
  let validCount = 0;

  for (let i = 0; i < n; i++) {
    const val = Number(data[i][column]);
    if (!isNaN(val)) {
      values[validCount++] = val;
    }
  }

  // Create a view of only the valid numbers and sort it in-place
  const validValues = values.subarray(0, validCount);
  validValues.sort(); // TypedArray sort is numeric by default and very fast

  const min = validValues[0];
  const max = validValues[validCount - 1];

  // Calculate sum for mean
  let sum = 0;
  for (let i = 0; i < validCount; i++) {
    sum += validValues[i];
  }
  const mean = sum / validCount;

  const median = validCount % 2 === 0
    ? (validValues[validCount / 2 - 1] + validValues[validCount / 2]) / 2
    : validValues[Math.floor(validCount / 2)];

  // Calculate variance (single pass)
  let varianceSum = 0;
  for (let i = 0; i < validCount; i++) {
    // Optimization: Math.pow is slightly slower than x*x
    const diff = validValues[i] - mean;
    varianceSum += diff * diff;
  }
  const variance = varianceSum / validCount;
  const std = Math.sqrt(variance);

  const q1 = validValues[Math.floor(validCount * 0.25)];
  const q3 = validValues[Math.floor(validCount * 0.75)];

  const iqr = q3 - q1;
  const lowerBound = q1 - 1.5 * iqr;
  const upperBound = q3 + 1.5 * iqr;

  // Optimized outlier counting on sorted array
  let lowOutliers = 0;
  for (let i = 0; i < validCount; i++) {
    if (validValues[i] < lowerBound) lowOutliers++;
    else break;
  }

  let highOutliers = 0;
  for (let i = validCount - 1; i >= 0; i--) {
    if (validValues[i] > upperBound) highOutliers++;
    else break;
  }

  return {
    column,
    min,
    max,
    mean,
    median,
    std,
    q1,
    q3,
    outlierCount: lowOutliers + highOutliers
  };
}

function findDuplicates(data: Record<string, unknown>[]): number {
  const seen = new Set<string>();
  let duplicates = 0;

  // Optimization: Use values joining instead of JSON.stringify
  // This is significantly faster for large objects.
  // We use a rare delimiter.
  const separator = '\0';

  for (const row of data) {
    // Only use values. Keys are assumed consistent in CSV record arrays.
    // If keys vary (rare in Papa parsed CSV), this might be slightly checking just values.
    // But for duplicate row detection, checking values is usually sufficient and 10x faster.
    const key = Object.values(row).join(separator);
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

  // Outlier detection - OPTIMIZED to use pre-calculated counts
  for (const stat of eda.statistics) {
    if (stat.outlierCount > 0) {
      const percentage = (stat.outlierCount / eda.rowCount) * 100;
      const severity = percentage > 10 ? 'HIGH' : percentage > 3 ? 'MEDIUM' : 'LOW';

      // We don't need to recalculate boundaries or filter data again!
      // This saves O(N) per column.

      issues.push({
        id: `issue-${issueId++}`,
        type: 'outliers',
        severity,
        column: stat.column,
        count: stat.outlierCount,
        percentage,
        description: `Column "${stat.column}" has ${stat.outlierCount} outliers (${percentage.toFixed(1)}%)`,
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
