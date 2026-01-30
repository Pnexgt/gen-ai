import { motion } from 'framer-motion';
import { ShieldCheck, AlertTriangle, Info } from 'lucide-react';
import type { EDAResult, DataQualityIssue } from '@/types/analysis';

interface ConfidenceScoreProps {
  eda: EDAResult;
  issues: DataQualityIssue[];
}

export function calculateConfidence(eda: EDAResult, issues: DataQualityIssue[]): number {
  let score = 1.0;
  
  // Penalize for missing values (up to 30% reduction)
  score -= Math.min(eda.missingPercentage / 100, 0.3);
  
  // Penalize for duplicates (up to 20% reduction)
  score -= Math.min(eda.duplicatePercentage / 100, 0.2);
  
  // Penalize for high severity issues (5% each, max 25%)
  const highIssues = issues.filter(i => i.severity === 'HIGH').length;
  score -= Math.min(highIssues * 0.05, 0.25);
  
  // Penalize for medium severity issues (2% each, max 10%)
  const mediumIssues = issues.filter(i => i.severity === 'MEDIUM').length;
  score -= Math.min(mediumIssues * 0.02, 0.1);
  
  // Bonus for large datasets (more reliable analysis)
  if (eda.rowCount >= 1000) score += 0.05;
  if (eda.rowCount >= 10000) score += 0.05;
  
  return Math.max(0, Math.min(1, score));
}

export function ConfidenceScore({ eda, issues }: ConfidenceScoreProps) {
  const confidence = calculateConfidence(eda, issues);
  const percentage = Math.round(confidence * 100);
  
  const getConfig = () => {
    if (confidence >= 0.8) {
      return {
        icon: ShieldCheck,
        label: 'High Confidence',
        color: 'text-severity-low',
        bgColor: 'bg-severity-low',
        description: 'Analysis is highly reliable',
      };
    }
    if (confidence >= 0.5) {
      return {
        icon: AlertTriangle,
        label: 'Moderate Confidence',
        color: 'text-severity-medium',
        bgColor: 'bg-severity-medium',
        description: 'Some data quality concerns',
      };
    }
    return {
      icon: Info,
      label: 'Low Confidence',
      color: 'text-severity-high',
      bgColor: 'bg-severity-high',
      description: 'Significant data issues detected',
    };
  };

  const config = getConfig();
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-card border border-border rounded-xl p-4 shadow-sm"
    >
      <div className="flex items-center gap-4">
        <div className="relative">
          <svg className="w-16 h-16 transform -rotate-90">
            <circle
              cx="32"
              cy="32"
              r="28"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              className="text-muted"
            />
            <motion.circle
              cx="32"
              cy="32"
              r="28"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
              className={config.color}
              initial={{ strokeDasharray: '0 176' }}
              animate={{ strokeDasharray: `${confidence * 176} 176` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`text-lg font-bold ${config.color}`}>{percentage}%</span>
          </div>
        </div>
        
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <Icon className={`w-5 h-5 ${config.color}`} />
            <h3 className="font-semibold text-foreground">{config.label}</h3>
          </div>
          <p className="text-sm text-muted-foreground mt-1">{config.description}</p>
          <p className="text-xs text-muted-foreground mt-2">
            Based on: data completeness, uniqueness, and issue severity
          </p>
        </div>
      </div>
    </motion.div>
  );
}
