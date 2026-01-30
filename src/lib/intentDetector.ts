import type { Intent, AnalysisState, DataQualityIssue, EDAResult } from '@/types/analysis';

const intentPatterns: Record<Intent, RegExp[]> = {
  severity: [
    /critical|severity|urgent|priority|how bad|serious|important/i,
    /which.*fix.*first|what.*fix.*first|priority/i,
  ],
  impact: [
    /impact|consequence|effect|what.*happen|will.*happen|prediction|forecast/i,
    /if.*not.*fix|without.*fix|ignore/i,
  ],
  fix: [
    /how.*fix|solution|recommend|suggest|what.*do|resolve|correct|handle/i,
    /impute|remove|clean|normalize/i,
  ],
  root_cause: [
    /why|cause|reason|origin|source|how.*happen/i,
    /root.*cause|explain.*issue/i,
  ],
  summary: [
    /summary|overview|summarize|tell.*about|describe|what.*know/i,
    /status|health|quality|overall/i,
  ],
  column_info: [
    /column|field|variable|attribute/i,
    /type|dtype|datatype/i,
  ],
  general: [],
};

export function detectIntent(message: string): Intent {
  for (const [intent, patterns] of Object.entries(intentPatterns)) {
    if (patterns.some(pattern => pattern.test(message))) {
      return intent as Intent;
    }
  }
  return 'general';
}

export function generateResponse(
  message: string,
  intent: Intent,
  state: AnalysisState
): string {
  if (!state.isAnalyzed || !state.eda) {
    return "I haven't analyzed any dataset yet. Please upload a CSV file first, and I'll perform a comprehensive analysis for you.";
  }

  const { eda, issues } = state;

  switch (intent) {
    case 'severity':
      return generateSeverityResponse(issues);
    case 'impact':
      return generateImpactResponse(issues);
    case 'fix':
      return generateFixResponse(issues);
    case 'root_cause':
      return generateRootCauseResponse(issues);
    case 'summary':
      return generateSummaryResponse(eda, issues);
    case 'column_info':
      return generateColumnInfoResponse(message, eda);
    default:
      return generateGeneralResponse(eda, issues);
  }
}

function generateSeverityResponse(issues: DataQualityIssue[]): string {
  const high = issues.filter(i => i.severity === 'HIGH');
  const medium = issues.filter(i => i.severity === 'MEDIUM');
  const low = issues.filter(i => i.severity === 'LOW');

  let response = `## 🚨 Severity Assessment\n\n`;
  
  if (high.length > 0) {
    response += `### Critical Issues (HIGH Priority) - ${high.length} found\n`;
    high.forEach(issue => {
      response += `- **${issue.type.replace('_', ' ')}** in ${issue.column || 'dataset'}: ${issue.count} occurrences (${issue.percentage.toFixed(1)}%)\n`;
    });
    response += `\n`;
  }

  if (medium.length > 0) {
    response += `### Moderate Issues (MEDIUM Priority) - ${medium.length} found\n`;
    medium.forEach(issue => {
      response += `- **${issue.type.replace('_', ' ')}** in ${issue.column || 'dataset'}: ${issue.count} occurrences (${issue.percentage.toFixed(1)}%)\n`;
    });
    response += `\n`;
  }

  if (low.length > 0) {
    response += `### Minor Issues (LOW Priority) - ${low.length} found\n`;
    low.forEach(issue => {
      response += `- **${issue.type.replace('_', ' ')}** in ${issue.column || 'dataset'}: ${issue.count} occurrences (${issue.percentage.toFixed(1)}%)\n`;
    });
  }

  if (high.length > 0) {
    response += `\n**Recommendation:** Address HIGH priority issues first, as they significantly impact data quality.`;
  }

  return response;
}

function generateImpactResponse(issues: DataQualityIssue[]): string {
  let response = `## 🔮 Impact Prediction\n\nIf these issues are not addressed:\n\n`;

  const uniqueImpacts = new Map<string, DataQualityIssue>();
  issues.forEach(issue => {
    if (!uniqueImpacts.has(issue.type)) {
      uniqueImpacts.set(issue.type, issue);
    }
  });

  uniqueImpacts.forEach((issue, type) => {
    const emoji = type === 'missing_values' ? '📉' : type === 'duplicates' ? '🔄' : '📊';
    response += `### ${emoji} ${type.replace('_', ' ').toUpperCase()}\n`;
    response += `${issue.impact}\n\n`;
  });

  response += `### 💡 Overall Business Impact\n`;
  response += `- **ML Models**: Reduced accuracy, biased predictions, potential overfitting\n`;
  response += `- **Analytics**: Misleading metrics, incorrect trend analysis\n`;
  response += `- **Decisions**: Poor strategic choices based on flawed data\n`;

  return response;
}

function generateFixResponse(issues: DataQualityIssue[]): string {
  let response = `## 🛠️ Fix Recommendations\n\n`;

  const groupedByType = issues.reduce((acc, issue) => {
    if (!acc[issue.type]) acc[issue.type] = [];
    acc[issue.type].push(issue);
    return acc;
  }, {} as Record<string, DataQualityIssue[]>);

  Object.entries(groupedByType).forEach(([type, typeIssues]) => {
    response += `### ${type.replace('_', ' ').toUpperCase()}\n`;
    typeIssues.forEach(issue => {
      if (issue.column) {
        response += `**${issue.column}**: `;
      }
      response += `${issue.recommendation}\n\n`;
    });
  });

  return response;
}

function generateRootCauseResponse(issues: DataQualityIssue[]): string {
  let response = `## 🔍 Root Cause Analysis\n\n`;

  issues.forEach(issue => {
    const target = issue.column ? `"${issue.column}"` : 'the dataset';
    response += `### ${issue.type.replace('_', ' ').toUpperCase()} in ${target}\n`;
    response += `${issue.rootCause}\n\n`;
  });

  return response;
}

function generateSummaryResponse(eda: EDAResult, issues: DataQualityIssue[]): string {
  const highCount = issues.filter(i => i.severity === 'HIGH').length;
  const healthScore = Math.max(0, 100 - (highCount * 20) - (eda.missingPercentage * 2) - (eda.duplicatePercentage * 2));

  let response = `## 📊 Dataset Summary\n\n`;
  response += `| Metric | Value |\n|--------|-------|\n`;
  response += `| Rows | ${eda.rowCount.toLocaleString()} |\n`;
  response += `| Columns | ${eda.columnCount} |\n`;
  response += `| Total Cells | ${(eda.rowCount * eda.columnCount).toLocaleString()} |\n`;
  response += `| Missing Values | ${eda.totalMissingValues.toLocaleString()} (${eda.missingPercentage.toFixed(1)}%) |\n`;
  response += `| Duplicate Rows | ${eda.duplicateCount.toLocaleString()} (${eda.duplicatePercentage.toFixed(1)}%) |\n`;
  response += `| Quality Issues | ${issues.length} |\n`;
  response += `| Health Score | ${healthScore.toFixed(0)}/100 |\n\n`;

  const status = healthScore >= 80 ? '✅ Good' : healthScore >= 50 ? '⚠️ Needs Attention' : '🚨 Critical';
  response += `**Overall Status**: ${status}`;

  return response;
}

function generateColumnInfoResponse(message: string, eda: EDAResult): string {
  // Try to find specific column mentioned
  const columnMatch = eda.columns.find(col => 
    message.toLowerCase().includes(col.name.toLowerCase())
  );

  if (columnMatch) {
    let response = `## 📋 Column: ${columnMatch.name}\n\n`;
    response += `| Property | Value |\n|----------|-------|\n`;
    response += `| Data Type | ${columnMatch.type} |\n`;
    response += `| Non-Null Values | ${columnMatch.nonNullCount.toLocaleString()} |\n`;
    response += `| Missing Values | ${columnMatch.nullCount.toLocaleString()} |\n`;
    response += `| Unique Values | ${columnMatch.uniqueCount.toLocaleString()} |\n`;
    response += `| Sample Values | ${columnMatch.sampleValues.slice(0, 3).join(', ')} |\n`;
    return response;
  }

  let response = `## 📋 All Columns\n\n`;
  response += `| Column | Type | Non-Null | Missing | Unique |\n|--------|------|----------|---------|--------|\n`;
  eda.columns.forEach(col => {
    response += `| ${col.name} | ${col.type} | ${col.nonNullCount} | ${col.nullCount} | ${col.uniqueCount} |\n`;
  });
  return response;
}

function generateGeneralResponse(eda: EDAResult, issues: DataQualityIssue[]): string {
  const highPriority = issues.filter(i => i.severity === 'HIGH');
  
  let response = `I've analyzed your dataset with **${eda.rowCount.toLocaleString()} rows** and **${eda.columnCount} columns**.\n\n`;
  
  if (issues.length === 0) {
    response += `Great news! No significant data quality issues were detected. Your dataset appears to be clean and ready for analysis.`;
  } else {
    response += `I found **${issues.length} data quality issues** to address`;
    if (highPriority.length > 0) {
      response += `, including **${highPriority.length} critical** ones`;
    }
    response += `.\n\nYou can ask me about:\n`;
    response += `- "How critical are these issues?"\n`;
    response += `- "What should I fix first?"\n`;
    response += `- "What's the impact if I don't fix them?"\n`;
    response += `- "How do I fix the missing values?"\n`;
  }

  return response;
}
