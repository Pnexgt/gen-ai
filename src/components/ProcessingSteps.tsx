import { motion } from 'framer-motion';
import { Check, Loader2, FileText, BarChart2, AlertTriangle, Brain, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';

interface AssessmentStepProps {
    label: string;
    icon: React.ElementType;
    status: 'waiting' | 'processing' | 'completed';
    index: number;
}

const steps = [
    { label: 'Parsing CSV structure', icon: FileText },
    { label: 'Analyzing data types', icon: BarChart2 },
    { label: 'Detecting quality issues', icon: AlertTriangle },
    { label: 'Generating insights', icon: Brain },
    { label: 'Preparing recommendations', icon: Sparkles },
];

function Step({ label, icon: Icon, status, index }: AssessmentStepProps) {
    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${status === 'processing'
                    ? 'bg-primary/10 border-primary/20 text-foreground'
                    : status === 'completed'
                        ? 'bg-secondary/50 border-border/50 text-muted-foreground'
                        : 'bg-transparent border-transparent text-muted-foreground/50'
                }`}
        >
            <div className={`relative flex items-center justify-center w-10 h-10 rounded-full border ${status === 'processing'
                    ? 'bg-primary border-primary text-primary-foreground'
                    : status === 'completed'
                        ? 'bg-green-500/20 border-green-500/50 text-green-500'
                        : 'bg-secondary border-border text-muted-foreground'
                }`}>
                {status === 'processing' && <Loader2 className="w-5 h-5 animate-spin" />}
                {status === 'completed' && <Check className="w-5 h-5" />}
                {status === 'waiting' && <Icon className="w-5 h-5" />}
            </div>

            <div className="flex-1">
                <h3 className={`font-medium ${status === 'processing' ? 'text-primary' : ''}`}>
                    {label}
                </h3>
            </div>

            {status === 'processing' && (
                <span className="text-xs font-medium text-primary animate-pulse">Processing...</span>
            )}
        </motion.div>
    );
}

interface ProcessingOverlayProps {
    isAnalyzing: boolean;
    fileName: string | null;
}

export function ProcessingSteps({ isAnalyzing, fileName }: ProcessingOverlayProps) {
    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        if (isAnalyzing) {
            setCurrentStep(0);
            const interval = setInterval(() => {
                setCurrentStep(prev => {
                    if (prev < steps.length - 1) return prev + 1;
                    return prev;
                });
            }, 1500); // Advance step every 1.5s (simulated progress)
            return () => clearInterval(interval);
        }
    }, [isAnalyzing]);

    if (!isAnalyzing) return null;

    return (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl p-6 overflow-hidden"
            >
                <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center">
                        <Loader2 className="w-6 h-6 text-primary-foreground animate-spin" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-foreground">Analyzing Dataset</h2>
                        <p className="text-sm text-muted-foreground">{fileName || 'unknown.csv'}</p>
                    </div>
                </div>

                <div className="space-y-2">
                    {steps.map((step, index) => (
                        <Step
                            key={step.label}
                            index={index}
                            icon={step.icon}
                            label={step.label}
                            status={
                                index < currentStep ? 'completed' :
                                    index === currentStep ? 'processing' : 'waiting'
                            }
                        />
                    ))}
                </div>
            </motion.div>
        </div>
    );
}
