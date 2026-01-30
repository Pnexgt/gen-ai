import { motion } from 'framer-motion';
import { AlertTriangle, AlertCircle, Info, TrendingDown, Lightbulb, Search } from 'lucide-react';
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
  },
  MEDIUM: {
    icon: AlertCircle,
    bgClass: 'bg-severity-medium-bg',
    borderClass: 'border-severity-medium/30',
    badgeClass: 'bg-severity-medium text-white',
    textClass: 'text-severity-medium',
  },
  LOW: {
    icon: Info,
    bgClass: 'bg-severity-low-bg',
    borderClass: 'border-severity-low/30',
    badgeClass: 'bg-severity-low text-white',
    textClass: 'text-severity-low',
  },
};

export function IssueCard({ issue, index }: IssueCardProps) {
  const config = severityConfig[issue.severity];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`rounded-xl border ${config.borderClass} ${config.bgClass} overflow-hidden`}
    >
      {/* Header */}
      <div className="p-4 border-b border-border/50">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg ${config.badgeClass} flex items-center justify-center`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground capitalize">
                {issue.type.replace('_', ' ')}
              </h3>
              {issue.column && (
                <p className="text-sm text-muted-foreground">Column: {issue.column}</p>
              )}
            </div>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${config.badgeClass}`}>
            {issue.severity}
          </span>
        </div>
        
        <div className="mt-3 flex items-center gap-4 text-sm">
          <span className="text-foreground font-medium">{issue.count.toLocaleString()} occurrences</span>
          <span className={`${config.textClass} font-semibold`}>{issue.percentage.toFixed(1)}%</span>
        </div>
      </div>

      {/* Details */}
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
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Impact</p>
              <p className="text-sm text-foreground mt-0.5">{issue.impact}</p>
            </div>
          </div>

          <div className="flex gap-3">
            <Lightbulb className="w-4 h-4 text-severity-medium flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Recommendation</p>
              <p className="text-sm text-foreground mt-0.5">{issue.recommendation}</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
