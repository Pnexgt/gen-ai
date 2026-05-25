import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Brain, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';

interface ReasoningStep {
    id: string;
    title: string;
    description: string;
    details: string;
    status: 'pending' | 'active' | 'completed';
}

const defaultSteps: ReasoningStep[] = [
    {
        id: 'structure',
        title: 'Data Structure Analysis',
        description: 'Analyzing input schema and relationships.',
        details: 'Scanning columns for data types, identifying primary keys, and mapping potential relationships between fields.',
        status: 'completed'
    },
    {
        id: 'issues',
        title: 'Issue Detection',
        description: 'Identifying anomalies and inconsistencies.',
        details: 'Running statistical checks for outliers, missing value patterns, and duplicate records across all dimensions.',
        status: 'active'
    },
    {
        id: 'root_cause',
        title: 'Root Cause Inference',
        description: 'Hypothesizing dependency failures.',
        details: 'Correlating missing fields with common data pipeline errors. Checking for version mismatches and ingestion failures.',
        status: 'pending'
    },
    {
        id: 'impact',
        title: 'Impact Assessment',
        description: 'Estimating scope and severity.',
        details: 'Calculating the percentage of affected users and potential downstream impact on analytics dashboards.',
        status: 'pending'
    },
    {
        id: 'recommendation',
        title: 'Recommendation Engine',
        description: 'Generating actionable steps.',
        details: 'Formulating specific fix strategies based on issue severity and best practices.',
        status: 'pending'
    }
];

export function AgentReasoning() {
    const [steps, setSteps] = useState<ReasoningStep[]>(defaultSteps);
    const [isComplete, setIsComplete] = useState(false);

    // Simulate the reasoning process animation
    useEffect(() => {
        let currentStepIndex = 1; // Start with 'issues' active

        const interval = setInterval(() => {
            setSteps(prev => {
                const newSteps = [...prev];

                // Complete current step
                if (currentStepIndex < newSteps.length) {
                    newSteps[currentStepIndex].status = 'completed';
                }

                // Activate next step
                if (currentStepIndex + 1 < newSteps.length) {
                    newSteps[currentStepIndex + 1].status = 'active';
                    currentStepIndex++;
                } else {
                    // Finished
                    setIsComplete(true);
                    clearInterval(interval);
                }

                return newSteps;
            });
        }, 1500); // Advance every 1.5s

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="w-full bg-slate-950 rounded-xl border border-slate-800 p-6 overflow-hidden shadow-2xl relative">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

            {/* Header */}
            <div className="flex items-center gap-3 mb-6 relative z-10">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Brain className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-xl font-bold text-white tracking-tight">AGENT REASONING PROCESS</h2>
            </div>

            {/* Steps List */}
            <div className="space-y-4 relative z-10">
                {steps.map((step, index) => (
                    <ReasoningStepCard key={step.id} step={step} isLast={index === steps.length - 1} />
                ))}
            </div>

            {/* Footer / Status Bar */}
            <div className="mt-6 relative z-10">
                <div className="h-10 bg-slate-900/50 rounded-lg border border-primary/20 flex items-center px-4 overflow-hidden relative">
                    {/* Progress Bar Background */}
                    <motion.div
                        className="absolute left-0 top-0 bottom-0 bg-primary/10"
                        initial={{ width: "20%" }}
                        animate={{ width: isComplete ? "100%" : `${((steps.filter(s => s.status === 'completed').length + 1) / steps.length) * 100}%` }}
                        transition={{ duration: 0.5 }}
                    />

                    <div className="flex items-center gap-2 text-sm font-mono w-full justify-between z-10">
                        <span className="text-primary font-bold">
                            {isComplete ? 'REASONING COMPLETE' : 'PROCESSING...'}
                        </span>
                        <span className="text-primary/80">
                            CONFIDENCE SCORE: <span className="text-primary font-bold">98%</span>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ReasoningStepCard({ step, isLast }: { step: ReasoningStep; isLast: boolean }) {
    const isActive = step.status === 'active';
    const isCompleted = step.status === 'completed';

    return (
        <motion.div
            initial={false}
            animate={{
                backgroundColor: isActive ? 'rgba(30, 41, 59, 0.8)' : 'rgba(15, 23, 42, 0.4)',
                borderColor: isActive ? 'rgb(99, 102, 241)' : 'rgba(51, 65, 85, 0.5)',
                scale: isActive ? 1.02 : 1,
            }}
            className={`border rounded-lg p-4 transition-all duration-300 relative overflow-hidden`}
        >
            {/* Glow effect for active card */}
            {isActive && (
                <motion.div
                    layoutId="activeGlow"
                    className="absolute inset-0 bg-primary/5 pointer-events-none"
                />
            )}

            <div className="flex items-start gap-4 relative z-10">
                {/* Icon */}
                <div className="flex-shrink-0 mt-1">
                    {isCompleted ? (
                        <div className="w-6 h-6 rounded-full bg-emerald-500/10 border border-emerald-500/50 flex items-center justify-center">
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                        </div>
                    ) : isActive ? (
                        <div className="w-6 h-6 rounded-full bg-primary/10 border border-primary flex items-center justify-center">
                            <Loader2 className="w-3.5 h-3.5 text-primary animate-spin" />
                        </div>
                    ) : (
                        <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700" />
                    )}
                </div>

                {/* Content */}
                <div className="flex-1">
                    <h3 className={`font-semibold text-sm ${isActive ? 'text-primary' : 'text-slate-200'}`}>
                        {step.title.toUpperCase()}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">{step.description}</p>

                    <AnimatePresence>
                        {isActive && (
                            <motion.div
                                initial={{ height: 0, opacity: 0, marginTop: 0 }}
                                animate={{ height: 'auto', opacity: 1, marginTop: 12 }}
                                exit={{ height: 0, opacity: 0, marginTop: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="bg-slate-900/50 rounded p-3 border border-slate-700/50 text-xs text-slate-300 font-mono leading-relaxed">
                                    &gt; {step.details}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </motion.div>
    );
}
