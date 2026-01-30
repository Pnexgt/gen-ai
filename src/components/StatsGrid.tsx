import { motion } from 'framer-motion';
import { Rows3, Columns3, AlertCircle, Copy, Activity } from 'lucide-react';
import type { EDAResult, DataQualityIssue } from '@/types/analysis';

interface StatsGridProps {
  eda: EDAResult;
  issues: DataQualityIssue[];
}

export function StatsGrid({ eda, issues }: StatsGridProps) {
  const healthScore = Math.max(
    0,
    100 - 
      (issues.filter(i => i.severity === 'HIGH').length * 20) -
      (eda.missingPercentage * 2) -
      (eda.duplicatePercentage * 2)
  );

  const stats = [
    {
      label: 'Total Rows',
      value: eda.rowCount.toLocaleString(),
      icon: Rows3,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      label: 'Columns',
      value: eda.columnCount.toString(),
      icon: Columns3,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      label: 'Missing Values',
      value: `${eda.missingPercentage.toFixed(1)}%`,
      subValue: eda.totalMissingValues.toLocaleString(),
      icon: AlertCircle,
      color: eda.missingPercentage > 10 ? 'text-severity-high' : 'text-severity-low',
      bgColor: eda.missingPercentage > 10 ? 'bg-severity-high/10' : 'bg-severity-low/10',
    },
    {
      label: 'Duplicates',
      value: `${eda.duplicatePercentage.toFixed(1)}%`,
      subValue: eda.duplicateCount.toLocaleString(),
      icon: Copy,
      color: eda.duplicatePercentage > 5 ? 'text-severity-medium' : 'text-severity-low',
      bgColor: eda.duplicatePercentage > 5 ? 'bg-severity-medium/10' : 'bg-severity-low/10',
    },
    {
      label: 'Health Score',
      value: `${healthScore.toFixed(0)}/100`,
      icon: Activity,
      color: healthScore >= 80 ? 'text-severity-low' : healthScore >= 50 ? 'text-severity-medium' : 'text-severity-high',
      bgColor: healthScore >= 80 ? 'bg-severity-low/10' : healthScore >= 50 ? 'bg-severity-medium/10' : 'bg-severity-high/10',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className="bg-card border border-border rounded-xl p-4 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
              <p className={`text-lg font-bold ${stat.color}`}>{stat.value}</p>
              {stat.subValue && (
                <p className="text-xs text-muted-foreground">{stat.subValue} total</p>
              )}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
