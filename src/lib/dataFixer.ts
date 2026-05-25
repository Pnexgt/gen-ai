import type { EDAResult, DataQualityIssue } from '@/types/analysis';

export interface FixReport {
  outliersFixed: { column: string; count: number }[];
  missingFixed: { column: string; count: number; method: string }[];
  duplicatesRemoved: number;
  totalRowsBefore: number;
  totalRowsAfter: number;
}

/**
 * Auto-fixes a dataset in-place:
 *  1. Removes duplicate rows
 *  2. Fills missing values (median for numbers, mode for strings)
 *  3. Winsorizes outliers (caps at IQR bounds)
 *
 * Returns the cleaned data + a report of all changes made.
 */
export function autoFixData(
  data: Record<string, unknown>[],
  eda: EDAResult,
  issues: DataQualityIssue[]
): { cleanedData: Record<string, unknown>[]; report: FixReport } {
  const report: FixReport = {
    outliersFixed: [],
    missingFixed: [],
    duplicatesRemoved: 0,
    totalRowsBefore: data.length,
    totalRowsAfter: 0,
  };

  // Work on a deep copy so we never mutate the original
  let cleaned: Record<string, unknown>[] = data.map(row => ({ ...row }));

  // ── Step 1: Remove Duplicates ───────────────────────────────────────
  const seen = new Set<string>();
  const deduped: Record<string, unknown>[] = [];
  for (const row of cleaned) {
    const key = JSON.stringify(row);
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(row);
    }
  }
  report.duplicatesRemoved = cleaned.length - deduped.length;
  cleaned = deduped;

  // ── Step 2: Fix Missing Values ──────────────────────────────────────
  for (const colInfo of eda.columns) {
    if (colInfo.nullCount === 0) continue;

    if (colInfo.type === 'number') {
      // Fill with median
      const vals = cleaned
        .map(row => Number(row[colInfo.name]))
        .filter(v => !isNaN(v))
        .sort((a, b) => a - b);
      const mid = Math.floor(vals.length / 2);
      const median =
        vals.length % 2 === 0 ? (vals[mid - 1] + vals[mid]) / 2 : vals[mid];

      let fixedCount = 0;
      for (const row of cleaned) {
        const v = row[colInfo.name];
        if (v === null || v === undefined || v === '') {
          row[colInfo.name] = parseFloat(median.toFixed(4));
          fixedCount++;
        }
      }
      if (fixedCount > 0) {
        report.missingFixed.push({ column: colInfo.name, count: fixedCount, method: 'median' });
      }
    } else {
      // Fill with mode (most common value)
      const freq: Record<string, number> = {};
      for (const row of cleaned) {
        const v = row[colInfo.name];
        if (v !== null && v !== undefined && v !== '') {
          const key = String(v);
          freq[key] = (freq[key] || 0) + 1;
        }
      }
      const mode = Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Unknown';

      let fixedCount = 0;
      for (const row of cleaned) {
        const v = row[colInfo.name];
        if (v === null || v === undefined || v === '') {
          row[colInfo.name] = mode;
          fixedCount++;
        }
      }
      if (fixedCount > 0) {
        report.missingFixed.push({ column: colInfo.name, count: fixedCount, method: 'mode' });
      }
    }
  }

  // ── Step 3: Winsorize Outliers (Cap at IQR Bounds) ─────────────────
  for (const stat of eda.statistics) {
    const iqr = stat.q3 - stat.q1;
    const lower = stat.q1 - 1.5 * iqr;
    const upper = stat.q3 + 1.5 * iqr;

    let fixedCount = 0;
    for (const row of cleaned) {
      const v = Number(row[stat.column]);
      if (!isNaN(v)) {
        if (v < lower) {
          row[stat.column] = parseFloat(lower.toFixed(4));
          fixedCount++;
        } else if (v > upper) {
          row[stat.column] = parseFloat(upper.toFixed(4));
          fixedCount++;
        }
      }
    }
    if (fixedCount > 0) {
      report.outliersFixed.push({ column: stat.column, count: fixedCount });
    }
  }

  report.totalRowsAfter = cleaned.length;
  return { cleanedData: cleaned, report };
}
