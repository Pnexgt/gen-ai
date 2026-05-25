import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import Papa from 'papaparse';
import { useWebSocketStreaming } from '@/hooks/useWebSocketStreaming';
import { analyzeData, detectIssues } from '@/lib/dataAnalyzer';
import { autoFixData, type FixReport } from '@/lib/dataFixer';
import type { AnalysisState, ChatMessage, EDAResult, DataQualityIssue } from '@/types/analysis';
import { AgentSettings, defaultSettings } from '@/types/settings';

interface AnalysisContextType {
    state: AnalysisState;
    messages: ChatMessage[];
    uploadFile: (file: File) => Promise<void>;
    sendMessage: (content: string) => void;
    resetAnalysis: () => void;
    isBackendProcessing: boolean;
    settings: AgentSettings;
    updateSettings: (updates: Partial<AgentSettings>) => void;
    isConnected: boolean;
    error: string | null;
    fixReport: FixReport | null;
    isFixing: boolean;
    fixData: () => void;
}

const AnalysisContext = createContext<AnalysisContextType | undefined>(undefined);

const initialState: AnalysisState = {
    isUploaded: false,
    isAnalyzing: false,
    isAnalyzed: false,
    fileName: null,
    rawData: [],
    eda: null,
    issues: [],
    error: null,
};

export function AnalysisProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<AnalysisState>(initialState);
    const [fixReport, setFixReport] = useState<FixReport | null>(null);
    const [isFixing, setIsFixing] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: 'welcome',
            role: 'assistant',
            content: `# 👋 Welcome to DataAgent AI\n\nI'm your intelligent data analysis assistant. Upload a CSV file, and I'll automatically:\n\n- 📊 **Analyze** your data structure and statistics\n- ❌ **Detect** quality issues (missing values, duplicates, outliers)\n- 🔍 **Explain** why each issue occurred (root cause)\n- 🔮 **Predict** the impact if issues aren't fixed\n- 🛠️ **Recommend** specific fixes for each problem\n\n**Ready to start?** Upload your CSV file using the upload area above.`,
            timestamp: new Date(),
        },
    ]);

    const [sessionId, setSessionId] = useState<string | null>(null);
    const [isBackendProcessing, setIsBackendProcessing] = useState(false);
    const [settings, setSettings] = useState<AgentSettings>(defaultSettings);

    const handleStreamComplete = useCallback((message: string, intent: string) => {
        setMessages(prev => {
            const newMessages = [...prev];
            const lastMessage = newMessages[newMessages.length - 1];
            if (lastMessage && lastMessage.role === 'assistant' && lastMessage.id.startsWith('stream-')) {
                lastMessage.content = message;
                lastMessage.intent = intent;
                lastMessage.isStreaming = false;
            }
            return newMessages;
        });
    }, []);

    const { sendMessage: sendWsMessage, isConnected, currentMessage, currentIntent, isStreaming, error: wsError } = useWebSocketStreaming(sessionId, handleStreamComplete);

    // Check for WebSocket errors
    useEffect(() => {
        if (wsError) {
            setMessages(prev => [...prev, {
                id: `err-${Date.now()}`,
                role: 'assistant',
                content: `⚠️ **Connection Error**: ${wsError}`,
                timestamp: new Date()
            }]);
            setSessionId(null); // Clear invalid session
        }
    }, [wsError]);

    useEffect(() => {
        if (isStreaming && currentMessage) {
            setMessages(prev => {
                const newMessages = [...prev];
                const lastMsg = newMessages[newMessages.length - 1];

                if (lastMsg && lastMsg.role === 'assistant' && lastMsg.id.startsWith('stream-')) {
                    lastMsg.content = currentMessage;
                    lastMsg.intent = currentIntent || undefined;
                    lastMsg.isStreaming = true;
                } else {
                    newMessages.push({
                        id: `stream-${Date.now()}`,
                        role: 'assistant',
                        content: currentMessage,
                        timestamp: new Date(),
                        intent: currentIntent || undefined,
                        isStreaming: true
                    });
                }
                return newMessages;
            });
        }
    }, [currentMessage, currentIntent, isStreaming]);

    const uploadFile = useCallback(async (file: File) => {
        if (!file.name.endsWith('.csv')) {
            setState(prev => ({ ...prev, error: 'Please upload a valid CSV file' }));
            return;
        }

        setState(prev => ({
            ...prev,
            isUploaded: true,
            isAnalyzing: true,
            fileName: file.name,
            error: null,
        }));

        setMessages(prev => [
            ...prev,
            {
                id: `upload-${Date.now()}`,
                role: 'assistant',
                content: `📁 Uploading **${file.name}**... Analyzing your data now.`,
                timestamp: new Date(),
            },
        ]);

        setIsBackendProcessing(true);

        const backendUploadPromise = (async () => {
            try {
                const formData = new FormData();
                formData.append('file', file);
                const response = await fetch(`${import.meta.env.VITE_API_URL}/analyze`, {
                    method: 'POST',
                    body: formData,
                });

                if (!response.ok) throw new Error('Backend analysis failed');

                const result = await response.json();
                console.log('✅ Backend session created:', result.session_id);
                setSessionId(result.session_id);
            } catch (error) {
                console.error("Background upload error:", error);
                setMessages(prev => [...prev, {
                    id: `sys-${Date.now()}`,
                    role: 'assistant',
                    content: "⚠️ **AI Connection Failed**: I can show you charts, but I cannot answer questions (Backend unreachable).",
                    timestamp: new Date()
                }]);
            } finally {
                setIsBackendProcessing(false);
            }
        })();

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            worker: true,
            complete: async (results) => {
                const data = results.data as Record<string, unknown>[];
                await new Promise(resolve => setTimeout(resolve, 100));
                const eda = analyzeData(data);
                await new Promise(resolve => setTimeout(resolve, 100));
                const issues = detectIssues(data, eda);

                setState(prev => ({
                    ...prev,
                    isAnalyzing: false,
                    isAnalyzed: true,
                    rawData: data,
                    eda,
                    issues,
                }));

                const analysisMessage = generateAnalysisComplete(file.name, eda, issues);
                setMessages(prev => [
                    ...prev,
                    {
                        id: `analysis-${Date.now()}`,
                        role: 'assistant',
                        content: analysisMessage,
                        timestamp: new Date(),
                    },
                ]);
            },
            error: (error) => {
                setState(prev => ({ ...prev, isAnalyzing: false, error: `Error parsing CSV: ${error.message}` }));
            }
        });
    }, []);

    const sendMessage = useCallback((content: string) => {
        console.log('📤 Sending message. Session ID:', sessionId);
        if (!sessionId) {
            console.error('❌ Cannot send message: sessionId is null!');
            return;
        }
        if (!state.isAnalyzed) return;
        setMessages(prev => [
            ...prev,
            {
                id: `user-${Date.now()}`,
                role: 'user',
                content,
                timestamp: new Date(),
            },
        ]);
        if (!isConnected) {
            setMessages(prev => [
                ...prev,
                {
                    id: `sys-${Date.now()}`,
                    role: 'assistant',
                    content: "⚠️ **Not Connected**: Please upload a dataset to start a new session.",
                    timestamp: new Date(),
                },
            ]);
            return;
        }
        sendWsMessage(content);
    }, [sendWsMessage, sessionId, state.isAnalyzed, isConnected]);

    const resetAnalysis = useCallback(() => {
        setState(initialState);
        setFixReport(null);
        setMessages([{
            id: 'welcome',
            role: 'assistant',
            content: `# 👋 Welcome to DataAgent AI\n\nI'm your intelligent data analysis assistant. Upload a CSV file, and I'll automatically:\n\n- 📊 **Analyze** your data structure and statistics\n- ❌ **Detect** quality issues (missing values, duplicates, outliers)\n- 🔍 **Explain** why each issue occurred (root cause)\n- 🔮 **Predict** the impact if issues aren't fixed\n- 🛠️ **Recommend** specific fixes for each problem\n\n**Ready to start?** Upload your CSV file using the upload area above.`,
            timestamp: new Date(),
        }]);
        setSessionId(null);
        setIsBackendProcessing(false);
    }, []);

    const fixData = useCallback(() => {
        if (!state.rawData.length || !state.eda) return;
        setIsFixing(true);

        setTimeout(() => {
            const { cleanedData, report } = autoFixData(state.rawData, state.eda!, state.issues);
            const newEda = analyzeData(cleanedData);
            const newIssues = detectIssues(cleanedData, newEda);

            setState(prev => ({
                ...prev,
                rawData: cleanedData,
                eda: newEda,
                issues: newIssues,
            }));
            setFixReport(report);
            setIsFixing(false);

            const fixSummary = buildFixSummaryMessage(report);
            setMessages(prev => [...prev, {
                id: `fix-${Date.now()}`,
                role: 'assistant',
                content: fixSummary,
                timestamp: new Date(),
            }]);
        }, 50);
    }, [state.rawData, state.eda, state.issues]);

    const updateSettings = useCallback((updates: Partial<AgentSettings>) => {
        setSettings(prev => {
            const newSettings = { ...prev, ...updates };
            if (isConnected) {
                sendWsMessage({ type: 'settings', settings: newSettings });
            }
            return newSettings;
        });
    }, [isConnected, sendWsMessage]);

    return (
        <AnalysisContext.Provider value={{
            state,
            messages,
            uploadFile,
            sendMessage,
            resetAnalysis,
            isBackendProcessing,
            settings,
            updateSettings,
            isConnected,
            error: wsError,
            fixReport,
            isFixing,
            fixData,
        }}>
            {children}
        </AnalysisContext.Provider>
    );
}

function buildFixSummaryMessage(report: FixReport): string {
    let msg = `# 🔧 Auto-Fix Complete\n\n`;
    msg += `| Metric | Value |\n|---|---|\n`;
    msg += `| Rows Before | **${report.totalRowsBefore}** |\n`;
    msg += `| Rows After | **${report.totalRowsAfter}** |\n`;
    if (report.duplicatesRemoved > 0)
        msg += `| Duplicates Removed | **${report.duplicatesRemoved}** |\n`;

    if (report.missingFixed.length > 0) {
        msg += `\n## ✅ Missing Values Fixed\n`;
        for (const f of report.missingFixed)
            msg += `- **${f.column}**: ${f.count} values filled with *${f.method}*\n`;
    }
    if (report.outliersFixed.length > 0) {
        msg += `\n## ✅ Outliers Capped (Winsorization)\n`;
        for (const f of report.outliersFixed)
            msg += `- **${f.column}**: ${f.count} outliers capped at IQR bounds\n`;
    }
    msg += `\n> 💡 Click **Export CSV** to download the cleaned dataset.`;
    return msg;
}

export function useAnalysisContext() {
    const context = useContext(AnalysisContext);
    if (context === undefined) {
        throw new Error('useAnalysisContext must be used within an AnalysisProvider');
    }
    return context;
}

function generateAnalysisComplete(
    fileName: string,
    eda: EDAResult,
    issues: DataQualityIssue[]
): string {
    const highCount = issues.filter(i => i.severity === 'HIGH').length;
    const mediumCount = issues.filter(i => i.severity === 'MEDIUM').length;
    const lowCount = issues.filter(i => i.severity === 'LOW').length;

    let response = `# ✅ Analysis Complete: ${fileName}\n\n`;
    response += `## 📊 Dataset Overview\n\n`;
    response += `| Metric | Value |\n|---|---|\n`;
    response += `| **Rows** | ${eda.rowCount.toLocaleString()} |\n`;
    response += `| **Columns** | ${eda.columnCount} |\n`;
    response += `| **Missing** | ${eda.totalMissingValues.toLocaleString()} (${eda.missingPercentage.toFixed(1)}%) |\n`;
    response += `| **Duplicates** | ${eda.duplicateCount.toLocaleString()} (${eda.duplicatePercentage.toFixed(1)}%) |\n\n`;

    if (issues.length > 0) {
        response += `## ⚠️ Quality Issues Found: ${issues.length}\n`;
        if (highCount > 0) response += `- 🔴 **${highCount}** Critical\n`;
        if (mediumCount > 0) response += `- 🟡 **${mediumCount}** Moderate\n`;
        if (lowCount > 0) response += `- 🟢 **${lowCount}** Minor\n`;
        response += `\n**Ask me:**\n`;
        response += `- "What should I fix first?"\n`;
        response += `- "Why are there missing values?"\n`;
        response += `- "What's the impact of these issues?"\n`;
    } else {
        response += `## ✨ Great News!\nNo significant data quality issues detected. Your data looks clean!`;
    }

    return response;
}
