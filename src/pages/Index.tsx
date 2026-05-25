import { motion, AnimatePresence } from 'framer-motion';
import { Database, MessageSquare, BarChart3, AlertTriangle, RotateCcw, Sparkles, Brain, Bot, Download } from 'lucide-react';
import { useAnalysis } from '@/hooks/useAnalysis';
import { FileUpload } from '@/components/FileUpload';
import { ChatInterface } from '@/components/ChatInterface';
import { StatsGrid } from '@/components/StatsGrid';
import { ColumnTable } from '@/components/ColumnTable';
import { IssueCard } from '@/components/IssueCard';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ConfidenceScore } from '@/components/ConfidenceScore';
import { DownloadReport } from '@/components/DownloadReport';
import { AgentReasoningPanel } from '@/components/AgentReasoningPanel';
import { AgentReasoning } from '@/components/AgentReasoning';
import Papa from 'papaparse';

const Index = () => {
  const { state, messages, uploadFile, sendMessage, resetAnalysis, isConnected } = useAnalysis();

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
    <div className="min-h-screen bg-background transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-lg">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden">
                <img src="/logo.png" alt="Agent AI Logo" className="w-full h-full object-cover" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">DataAgent AI</h1>
                <p className="text-xs text-muted-foreground">Intelligent Data Analysis</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <ThemeToggle />

              {state.isAnalyzed && (
                <>
                  {state.eda && (
                    <DownloadReport
                      eda={state.eda}
                      issues={state.issues}
                      fileName={state.fileName || 'dataset'}
                    />
                  )}

                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 text-secondary-foreground text-sm font-medium transition-colors border border-border"
                  >
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">Export CSV</span>
                  </motion.button>

                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    onClick={resetAnalysis}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-destructive/10 hover:bg-destructive/20 text-destructive text-sm font-medium transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span className="hidden sm:inline">Reset</span>
                  </motion.button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {!state.isAnalyzed ? (
          /* Upload View */
          <div className="flex flex-col lg:flex-row gap-6 min-h-[calc(100vh-120px)]">
            {/* Left Panel - Upload */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:w-1/2 flex flex-col"
            >
              <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex-1 flex flex-col">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-foreground">Upload Your Dataset</h2>
                  <p className="text-muted-foreground mt-1">
                    Drop a CSV file to start comprehensive analysis
                  </p>
                </div>

                <FileUpload
                  onUpload={uploadFile}
                  isUploading={state.isAnalyzing}
                  fileName={state.fileName}
                  error={state.error}
                />

                <div className="mt-6 grid grid-cols-2 gap-4">
                  {[
                    { icon: BarChart3, label: 'Statistical Analysis', desc: 'Summaries & distributions' },
                    { icon: AlertTriangle, label: 'Issue Detection', desc: 'Missing, duplicates, outliers' },
                    { icon: MessageSquare, label: 'AI Chat', desc: 'Ask questions about data' },
                    { icon: Brain, label: 'Root Cause', desc: 'Understand why issues occur' },
                  ].map((feature, i) => (
                    <motion.div
                      key={feature.label}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 + i * 0.1 }}
                      className="p-3 rounded-lg bg-muted/50 border border-border/50"
                    >
                      <feature.icon className="w-5 h-5 text-primary mb-2" />
                      <p className="text-sm font-medium text-foreground">{feature.label}</p>
                      <p className="text-xs text-muted-foreground">{feature.desc}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Right Panel - Chat */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:w-1/2 flex flex-col"
            >
              <div className="bg-card border border-border rounded-2xl shadow-sm flex-1 flex flex-col overflow-hidden min-h-[500px]">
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
            {/* Confidence Score & Stats */}
            <div className="grid lg:grid-cols-4 gap-4">
              {state.eda && (
                <ConfidenceScore eda={state.eda} issues={state.issues} />
              )}
              <div className="lg:col-span-3">
                <AnimatePresence>
                  {state.eda && (
                    <StatsGrid eda={state.eda} issues={state.issues} />
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Agent Reasoning Panel */}
            {state.eda && (
              <AgentReasoningPanel eda={state.eda} issues={state.issues} />
            )}

            <div className="grid lg:grid-cols-5 gap-6">
              {/* Left: Analysis Results */}
              <div className="lg:col-span-3 space-y-6">

                {/* 🧠 Agent Reasoning (Animated) */}
                <AgentReasoning />

                {/* Column Table */}
                {state.eda && (
                  <ColumnTable columns={state.eda.columns} rowCount={state.eda.rowCount} />
                )}

                {/* Issues */}
                {state.issues.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-severity-high" />
                        <h2 className="text-lg font-bold text-foreground">
                          Data Quality Issues ({state.issues.length})
                        </h2>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-severity-high" />
                          <span className="text-muted-foreground">{state.issues.filter(i => i.severity === 'HIGH').length} Critical</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-severity-medium" />
                          <span className="text-muted-foreground">{state.issues.filter(i => i.severity === 'MEDIUM').length} Moderate</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-severity-low" />
                          <span className="text-muted-foreground">{state.issues.filter(i => i.severity === 'LOW').length} Minor</span>
                        </span>
                      </div>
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
              <div className="lg:col-span-2">
                <div className="sticky top-24">
                  <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden h-[calc(100vh-140px)]">
                    <div className="px-4 py-3 border-b border-border bg-muted/30 flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-primary" />
                      <h3 className="font-semibold text-foreground">AI Assistant</h3>
                      <Sparkles className="w-3 h-3 text-accent ml-auto" />
                    </div>
                    <div className="h-[calc(100%-52px)]">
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
      </main>
    </div>
  );
};

export default Index;
