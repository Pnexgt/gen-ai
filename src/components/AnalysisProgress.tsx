import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Loader2, FileSearch, BarChart3, AlertTriangle, Brain, Sparkles } from 'lucide-react';

interface AnalysisProgressProps {
  isAnalyzing: boolean;
  fileName: string | null;
}

const analysisSteps = [
  { id: 'parse', label: 'Parsing CSV structure', icon: FileSearch },
  { id: 'analyze', label: 'Analyzing data types', icon: BarChart3 },
  { id: 'detect', label: 'Detecting quality issues', icon: AlertTriangle },
  { id: 'reason', label: 'Generating root causes', icon: Brain },
  { id: 'complete', label: 'Preparing recommendations', icon: Sparkles },
];

export function AnalysisProgress({ isAnalyzing, fileName }: AnalysisProgressProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  useEffect(() => {
    if (!isAnalyzing) {
      setCurrentStep(0);
      setCompletedSteps([]);
      return;
    }

    const stepDuration = 600;
    const intervals: NodeJS.Timeout[] = [];

    analysisSteps.forEach((_, index) => {
      const timeout = setTimeout(() => {
        setCurrentStep(index);
        if (index > 0) {
          setCompletedSteps(prev => [...prev, index - 1]);
        }
      }, index * stepDuration);
      intervals.push(timeout);
    });

    return () => intervals.forEach(clearTimeout);
  }, [isAnalyzing]);

  if (!isAnalyzing) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-card border border-border rounded-xl p-6 shadow-lg"
    >
      <div className="flex items-center gap-3 mb-6">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center"
        >
          <Loader2 className="w-5 h-5 text-primary-foreground" />
        </motion.div>
        <div>
          <h3 className="font-semibold text-foreground">Analyzing Dataset</h3>
          <p className="text-sm text-muted-foreground">{fileName}</p>
        </div>
      </div>

      <div className="space-y-3">
        <AnimatePresence mode="wait">
          {analysisSteps.map((step, index) => {
            const isCompleted = completedSteps.includes(index);
            const isCurrent = currentStep === index;
            const isPending = index > currentStep;
            const Icon = step.icon;

            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  isCurrent ? 'bg-primary/10 border border-primary/30' :
                  isCompleted ? 'bg-severity-low/10' : 'bg-muted/30'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  isCompleted ? 'bg-severity-low text-white' :
                  isCurrent ? 'bg-primary text-primary-foreground' :
                  'bg-muted text-muted-foreground'
                }`}>
                  {isCompleted ? (
                    <Check className="w-4 h-4" />
                  ) : isCurrent ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    >
                      <Loader2 className="w-4 h-4" />
                    </motion.div>
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                </div>
                <span className={`text-sm font-medium ${
                  isPending ? 'text-muted-foreground' : 'text-foreground'
                }`}>
                  {step.label}
                </span>
                {isCurrent && (
                  <motion.div
                    className="ml-auto"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    <span className="text-xs text-primary font-medium">Processing...</span>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
