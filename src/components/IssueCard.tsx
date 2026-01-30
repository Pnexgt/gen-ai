import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, AlertCircle, Info, TrendingDown, Lightbulb, Search, ChevronDown, Zap, Target } from 'lucide-react';
import type { DataQualityIssue } from '@/types/analysis';

interface IssueCardProps {
  issue: DataQualityIssue;
  index: number;
}

const severityConfig = {
  HIGH: {
    icon: AlertTriangle,
    bgClass: 'bg-severity-high-bg',
    borderClass: 'border-severity-high/30',
    badgeClass: 'bg-severity-high text-white',
    textClass: 'text-severity-high',
    priority: 1,
  },
  MEDIUM: {
    icon: AlertCircle,
    bgClass: 'bg-severity-medium-bg',
    borderClass: 'border-severity-medium/30',
    badgeClass: 'bg-severity-medium text-white',
    textClass: 'text-severity-medium',
    priority: 2,
  },
  LOW: {
    icon: Info,
    bgClass: 'bg-severity-low-bg',
    borderClass: 'border-severity-low/30',
    badgeClass: 'bg-severity-low text-white',
    textClass: 'text-severity-low',
    priority: 3,
  },
};

const getWhyMatters = (type: string, severity: string): string => {
  const mattersMap: Record<string, Record<string, string>> = {
    missing_values: {
      HIGH: "Critical for ML: Missing >30% data will severely bias model training, lead to inaccurate predictions, and compromise any statistical analysis.",
      MEDIUM: "Impacts accuracy: 10-30% missing data can introduce bias in analytics and reduce ML model reliability significantly.",
      LOW: "Minor concern: Low missing rates typically don't affect overall analysis but should be documented for data quality compliance.",
    },
    duplicates: {
      HIGH: "Business risk: High duplication causes revenue miscalculations, customer double-counting, and severely inflated metrics.",
      MEDIUM: "Analytics concern: Moderate duplicates will skew aggregations, mislead trend analysis, and affect ML model training.",
      LOW: "Quality note: Few duplicates may indicate data entry issues but won't significantly impact analysis results.",
    },
    outliers: {
      HIGH: "Statistical warning: Many outliers will dramatically skew mean/variance calculations and degrade ML model performance.",
      MEDIUM: "Consider handling: Moderate outliers may represent valuable edge cases or errors - investigation recommended.",
      LOW: "Monitor only: Few outliers are normal in most datasets - verify they're not data entry errors.",
    },
  };
  
  return mattersMap[type]?.[severity] || "This issue affects data quality and should be reviewed before analysis.";
};

export function IssueCard({ issue, index }: IssueCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const config = severityConfig[issue.severity];
  const Icon = config.icon;
  const whyMatters = getWhyMatters(issue.type, issue.severity);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`rounded-xl border ${config.borderClass} ${config.bgClass} overflow-hidden`}
    >
      {/* Header */}
      <div 
        className="p-4 border-b border-border/50 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg ${config.badgeClass} flex items-center justify-center`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-foreground capitalize">
                  {issue.type.replace('_', ' ')}
                </h3>
                <span className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                  Priority #{config.priority}
                </span>
              </div>
              {issue.column && (
                <p className="text-sm text-muted-foreground">Column: {issue.column}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${config.badgeClass}`}>
              {issue.severity}
            </span>
            <motion.div
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            </motion.div>
          </div>
        </div>
        
        <div className="mt-3 flex items-center gap-4 text-sm">
          <span className="text-foreground font-medium">{issue.count.toLocaleString()} occurrences</span>
          <span className={`${config.textClass} font-semibold`}>{issue.percentage.toFixed(1)}%</span>
        </div>
      </div>

      {/* Why This Matters - Always visible */}
      <div className="px-4 py-3 bg-gradient-to-r from-primary/5 to-accent/5 border-b border-border/50">
        <div className="flex gap-2">
          <Target className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-primary uppercase tracking-wide">Why This Matters</p>
            <p className="text-sm text-foreground mt-0.5">{whyMatters}</p>
          </div>
        </div>
      </div>

      {/* Expandable Details */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4 space-y-4 bg-card/50">
              <p className="text-sm text-foreground">{issue.description}</p>

              <div className="space-y-3">
                <div className="flex gap-3">
                  <Search className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Root Cause</p>
                    <p className="text-sm text-foreground mt-0.5">{issue.rootCause}</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <TrendingDown className="w-4 h-4 text-severity-high flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Impact Prediction</p>
                    <p className="text-sm text-foreground mt-0.5">{issue.impact}</p>
                  </div>
                </div>

                <div className="flex gap-3 p-3 rounded-lg bg-severity-low/10 border border-severity-low/20">
                  <Lightbulb className="w-4 h-4 text-severity-low flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-severity-low uppercase tracking-wide">Recommended Fix</p>
                    <p className="text-sm text-foreground mt-0.5">{issue.recommendation}</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
