import { motion, AnimatePresence } from 'framer-motion';
import { Database, MessageSquare, BarChart3, AlertTriangle, RotateCcw, Download, Wand2, CheckCircle2 } from 'lucide-react';
import { useAnalysis } from '@/hooks/useAnalysis';
import { FileUpload } from '@/components/FileUpload';
import { ChatInterface } from '@/components/ChatInterface';
import { StatsGrid } from '@/components/StatsGrid';
import { ColumnTable } from '@/components/ColumnTable';
import { IssueCard } from '@/components/IssueCard';
import { AgentReasoning } from '@/components/AgentReasoning';
import Papa from 'papaparse';

export const AnalysisPage = () => {
    const { state, messages, uploadFile, sendMessage, resetAnalysis, isConnected, fixData, isFixing, fixReport } = useAnalysis();

    const handleDownload = () => {
        const csv = Papa.unparse(state.rawData);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', 'analyzed_data.csv');
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    return (
        <div className="space-y-6">
            {/* Command Bar Header */}
            <div className="flex items-center justify-between p-6 rounded-2xl bg-card/40 backdrop-blur-xl border border-white/10 shadow-glow mb-8 sticky top-0 z-30">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-xl">
                        <BarChart3 className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
                            Data Analysis
                        </h1>
                        <div className="flex items-center gap-2 mt-1">
                            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-rose-500'}`} />
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                {state.isAnalyzed ? 'Analysis Complete' : 'Waiting for Data'}
                            </span>
                        </div>
                    </div>
                </div>

                {state.isAnalyzed && (
                    <div className="flex items-center gap-3">
                        {/* Auto-Fix Button */}
                        <motion.button
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            whileHover={{ scale: isFixing ? 1 : 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={fixData}
                            disabled={isFixing || state.issues.length === 0}
                            className="group relative flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium shadow-lg transition-all overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{
                                background: fixReport
                                    ? 'linear-gradient(135deg, #10b981, #059669)'
                                    : 'linear-gradient(135deg, #f59e0b, #d97706)',
                            }}
                        >
                            <span className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                            {isFixing ? (
                                <><motion.span
                                    animate={{ rotate: 360 }}
                                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                                    className="relative z-10"
                                ><Wand2 className="w-4 h-4" /></motion.span>
                                <span className="relative z-10 text-white">Fixing...</span></>
                            ) : fixReport ? (
                                <><CheckCircle2 className="w-4 h-4 relative z-10 text-white" />
                                <span className="relative z-10 text-white">Fixed ✓</span></>
                            ) : (
                                <><Wand2 className="w-4 h-4 relative z-10 text-white" />
                                <span className="relative z-10 text-white">Auto-Fix Data</span>
                                {state.issues.length > 0 && (
                                    <span className="relative z-10 ml-1 bg-white/30 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                                        {state.issues.length}
                                    </span>
                                )}</>
                            )}
                        </motion.button>

                        {/* Export CSV Button */}
                        <motion.button
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleDownload}
                            className="group relative flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-br from-primary to-blue-600 text-white font-medium shadow-lg hover:shadow-primary/25 transition-all overflow-hidden"
                        >
                            <span className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                            <Download className="w-4 h-4 relative z-10" />
                            <span className="relative z-10">Export CSV</span>
                        </motion.button>

                        <div className="h-8 w-px bg-border/50 mx-2" />

                        <motion.button
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            whileHover={{ scale: 1.05, backgroundColor: "rgba(239, 68, 68, 0.15)" }}
                            whileTap={{ scale: 0.95 }}
                            onClick={resetAnalysis}
                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-muted-foreground hover:text-destructive transition-colors"
                        >
                            <RotateCcw className="w-4 h-4" />
                            <span>New Analysis</span>
                        </motion.button>
                    </div>
                )}
            </div>

            {!state.isAnalyzed ? (
                /* Upload View */
                <div className="grid lg:grid-cols-2 gap-8">
                    {/* Left Panel - Upload */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col h-full"
                    >
                        <div className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-8 shadow-sm flex-1 flex flex-col">
                            <div className="mb-8">
                                <h2 className="text-2xl font-bold">Start Analysis</h2>
                                <p className="text-muted-foreground mt-2">
                                    Upload your dataset to begin. We support CSV files up to 50MB.
                                </p>
                            </div>

                            <FileUpload
                                onUpload={uploadFile}
                                isUploading={state.isAnalyzing}
                                fileName={state.fileName}
                                error={state.error}
                            />

                            <div className="mt-8 grid grid-cols-2 gap-4">
                                {[
                                    { icon: BarChart3, label: 'Statistical Analysis', desc: 'Distributions & Correlations' },
                                    { icon: AlertTriangle, label: 'Quality Check', desc: 'Find errors & outliers' },
                                    { icon: MessageSquare, label: 'AI Insights', desc: 'Ask natural language questions' },
                                    { icon: Database, label: 'Data Cleaning', desc: 'Automated suggestions' },
                                ].map((feature, i) => (
                                    <motion.div
                                        key={feature.label}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.2 + i * 0.1 }}
                                        className="p-4 rounded-xl bg-muted/30 border border-border/40 hover:bg-muted/50 transition-colors"
                                    >
                                        <feature.icon className="w-5 h-5 text-primary mb-2" />
                                        <p className="text-sm font-semibold">{feature.label}</p>
                                        <p className="text-xs text-muted-foreground mt-1">{feature.desc}</p>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </motion.div>

                    {/* Right Panel - Chat Preview */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="h-[600px] lg:h-auto"
                    >
                        <div className="bg-card border border-border rounded-2xl shadow-sm h-full flex flex-col overflow-hidden">
                            <ChatInterface
                                messages={messages}
                                onSendMessage={sendMessage}
                                isAnalyzed={state.isAnalyzed}
                                isConnected={isConnected}
                            />
                        </div>
                    </motion.div>
                </div>
            ) : (
                /* Analysis View */
                <div className="space-y-6">
                    {/* Stats */}
                    <AnimatePresence>
                        {state.eda && (
                            <StatsGrid eda={state.eda} issues={state.issues} />
                        )}
                    </AnimatePresence>

                    <div className="grid xl:grid-cols-12 gap-6">
                        {/* Left: Analysis Results */}
                        <div className="xl:col-span-7 space-y-6">

                            {/* 🧠 Agent Reasoning (Animated) */}
                            <AgentReasoning />

                            {/* Column Table */}
                            {state.eda && (
                                <ColumnTable columns={state.eda.columns} rowCount={state.eda.rowCount} />
                            )}

                            {/* Issues */}
                            {state.issues.length > 0 && (
                                <div>
                                    <div className="flex items-center gap-2 mb-4">
                                        <AlertTriangle className="w-5 h-5 text-destructive" />
                                        <h2 className="text-lg font-bold">
                                            Data Quality Issues ({state.issues.length})
                                        </h2>
                                    </div>
                                    <div className="grid gap-4">
                                        {state.issues.map((issue, index) => (
                                            <IssueCard key={issue.id} issue={issue} index={index} />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Right: Chat */}
                        <div className="xl:col-span-5">
                            <div className="sticky top-24">
                                <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden h-[calc(100vh-140px)] flex flex-col">
                                    <div className="px-4 py-3 border-b border-border bg-muted/30 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <MessageSquare className="w-4 h-4 text-primary" />
                                            <h3 className="font-semibold">AI Assistant</h3>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                                            <span className="text-xs text-muted-foreground">{isConnected ? 'Online' : 'Offline'}</span>
                                        </div>
                                    </div>
                                    <div className="flex-1 overflow-hidden relative">
                                        <ChatInterface
                                            messages={messages}
                                            onSendMessage={sendMessage}
                                            isAnalyzed={state.isAnalyzed}
                                            isConnected={isConnected}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
