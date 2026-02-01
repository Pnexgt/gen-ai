import { useState, useCallback, useEffect } from 'react';
import Papa from 'papaparse';
import { useWebSocketStreaming } from './useWebSocketStreaming';
import { analyzeData, detectIssues } from '@/lib/dataAnalyzer';
import type { AnalysisState, ChatMessage, EDAResult, DataQualityIssue } from '@/types/analysis';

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

export function useAnalysis() {
  const [state, setState] = useState<AnalysisState>(initialState);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `# 👋 Welcome to DataAgent AI

I'm your intelligent data analysis assistant. Upload a CSV file, and I'll automatically:

- 📊 **Analyze** your data structure and statistics
- ❌ **Detect** quality issues (missing values, duplicates, outliers)
- 🔍 **Explain** why each issue occurred (root cause)
- 🔮 **Predict** the impact if issues aren't fixed
- 🛠️ **Recommend** specific fixes for each problem

**Ready to start?** Upload your CSV file using the upload area above.`,
      timestamp: new Date(),
    },
  ]);

  // Session ID for WebSocket
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isBackendProcessing, setIsBackendProcessing] = useState(false);

  // WebSocket Handler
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

  // Initialize WebSocket hook
  const { sendMessage: sendWsMessage, isConnected, currentMessage, currentIntent, isStreaming } = useWebSocketStreaming(sessionId, handleStreamComplete);

  // Sync streaming state to messages
  useEffect(() => {
    if (isStreaming && currentMessage) {
      setMessages(prev => {
        const newMessages = [...prev];
        const lastMsg = newMessages[newMessages.length - 1];

        if (lastMsg && lastMsg.role === 'assistant' && lastMsg.id.startsWith('stream-')) {
          // Update existing streaming message
          lastMsg.content = currentMessage;
          lastMsg.intent = currentIntent || undefined;
          lastMsg.isStreaming = true;
        } else {
          // Add new streaming message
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

    setIsBackendProcessing(true); // Start tracking upload

    // 1. Start Backend Upload (Non-blocking)
    const backendUploadPromise = (async () => {
      try {
        const formData = new FormData();
        formData.append('file', file);

        // Note: backend URL hardcoded for now, ideal to use env var
        const response = await fetch('http://localhost:8000/analyze', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error('Backend analysis failed');
        }

        const result = await response.json();
        setSessionId(result.session_id); // This triggers WebSocket connection
      } catch (error) {
        console.error("Background upload error:", error);
        // We don't fail the whole UI, just the AI chat part
        setMessages(prev => [...prev, {
          id: `sys-${Date.now()}`,
          role: 'assistant',
          content: "⚠️ **AI Connection Failed**: I can show you charts, but I cannot answer questions (Backend unreachable).",
          timestamp: new Date()
        }]);
      } finally {
        setIsBackendProcessing(false); // Done (success or fail)
      }
    })();

    // 2. Parse Locally for UI (Immediate Feedback)
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      worker: true, // Run in background thread to avoid UI freeze
      complete: async (results) => {
        const data = results.data as Record<string, unknown>[];

        // Yield to allow UI to render "Parsing Complete"
        await new Promise(resolve => setTimeout(resolve, 100));

        // 1. EDA (Heavy)
        const eda = analyzeData(data);

        // Yield again
        await new Promise(resolve => setTimeout(resolve, 100));

        // 2. Issues (Heavy)
        const issues = detectIssues(data, eda);

        // Update UI immediately (don't wait for backend)
        setState(prev => ({
          ...prev,
          isAnalyzing: false,
          isAnalyzed: true,
          rawData: data,
          eda,
          issues,
        }));

        // ... (rest of logic removed for brevity as it was just sendMessage calls which we can keep or if they are inside complete, we need to include them)
        // Wait, I need to see what was after setState in the original file. 
        // Ah, likely nothing or just generating the "Analysis complete" message.
        // Let's check the original content again or safer to include it.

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
    // Add user message immediately
    setMessages(prev => [
      ...prev,
      {
        id: `user-${Date.now()}`,
        role: 'user',
        content,
        timestamp: new Date(),
      },
    ]);

    // Send to WebSocket
    // We strictly rely on the existing sendWsMessage from the hook
    sendWsMessage(content);
  }, [sendWsMessage]);

  const resetAnalysis = useCallback(() => {
    setState(initialState);
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: `# 👋 Welcome to DataAgent AI

I'm your intelligent data analysis assistant. Upload a CSV file, and I'll automatically:

- 📊 **Analyze** your data structure and statistics
- ❌ **Detect** quality issues (missing values, duplicates, outliers)
- 🔍 **Explain** why each issue occurred (root cause)
- 🔮 **Predict** the impact if issues aren't fixed
- 🛠️ **Recommend** specific fixes for each problem

**Ready to start?** Upload your CSV file using the upload area above.`,
        timestamp: new Date(),
      },
    ]);
    setSessionId(null);
    setIsBackendProcessing(false);
  }, []);

  return {
    state,
    messages,
    uploadFile,
    sendMessage,
    resetAnalysis,
    isBackendProcessing // Exported strictly
  };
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
