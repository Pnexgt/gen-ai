import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, ChevronDown, ChevronUp, Cpu, Database, AlertTriangle, Lightbulb, TrendingDown } from 'lucide-react';
import type { EDAResult, DataQualityIssue } from '@/types/analysis';

interface AgentReasoningPanelProps {
  eda: EDAResult;
  issues: DataQualityIssue[];
}

export function AgentReasoningPanel({ eda, issues }: AgentReasoningPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const reasoningSteps = [
    {
      icon: Database,
      title: 'Data Structure Analysis',
      description: `Analyzed ${eda.columnCount} columns across ${eda.rowCount.toLocaleString()} rows. Identified ${eda.columns.filter(c => c.type === 'number').length} numerical, ${eda.columns.filter(c => c.type === 'string').length} categorical, and ${eda.columns.filter(c => c.type === 'date').length} date columns.`,
    },
    {
      icon: AlertTriangle,
      title: 'Issue Detection',
      description: `Scanned for data quality issues using statistical methods. Found ${issues.length} issues: ${issues.filter(i => i.type === 'missing_values').length} missing value patterns, ${issues.filter(i => i.type === 'duplicates').length > 0 ? 'duplicate records' : 'no duplicates'}, and ${issues.filter(i => i.type === 'outliers').length} columns with outliers.`,
    },
    {
      icon: Brain,
      title: 'Root Cause Inference',
      description: `Applied causal reasoning to determine likely origins of each issue. Considered factors like data collection patterns, ingestion processes, and column relationships.`,
    },
    {
      icon: TrendingDown,
      title: 'Impact Assessment',
      description: `Evaluated potential consequences for ML models, analytics, and business decisions. Severity assigned based on: percentage affected, column importance, and downstream effects.`,
    },
    {
      icon: Lightbulb,
      title: 'Recommendation Engine',
      description: `Generated fix strategies based on data type, severity, and best practices. Prioritized recommendations by impact and implementation complexity.`,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-xl overflow-hidden shadow-sm"
    >
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 flex items-center justify-between bg-gradient-to-r from-primary/5 to-accent/5 hover:from-primary/10 hover:to-accent/10 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-foreground">Agent Reasoning Process</h3>
            <p className="text-xs text-muted-foreground">How the AI analyzed your dataset</p>
          </div>
        </div>
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-5 h-5 text-muted-foreground" />
        </motion.div>
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="p-4 space-y-4 border-t border-border">
              {reasoningSteps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <motion.div
                    key={step.title}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex gap-3"
                  >
                    <div className="relative">
                      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                        <Icon className="w-4 h-4 text-primary" />
                      </div>
                      {index < reasoningSteps.length - 1 && (
                        <div className="absolute top-8 left-1/2 w-0.5 h-6 bg-border -translate-x-1/2" />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <h4 className="text-sm font-medium text-foreground">{step.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                    </div>
                  </motion.div>
                );
              })}

              <div className="pt-2 border-t border-border">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>All analysis performed locally • No data sent to external servers</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
