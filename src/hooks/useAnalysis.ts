import { useState, useCallback } from 'react';
import Papa from 'papaparse';
import { analyzeData, detectIssues } from '@/lib/dataAnalyzer';
import { detectIntent, generateResponse } from '@/lib/intentDetector';
import type { AnalysisState, ChatMessage } from '@/types/analysis';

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

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const data = results.data as Record<string, unknown>[];
          
          if (data.length === 0) {
            throw new Error('The CSV file is empty or has no valid data');
          }

          const eda = analyzeData(data);
          const issues = detectIssues(data, eda);

          setState(prev => ({
            ...prev,
            isAnalyzing: false,
            isAnalyzed: true,
            rawData: data,
            eda,
            issues,
          }));

          const analysisMessage: ChatMessage = {
            id: `analysis-${Date.now()}`,
            role: 'assistant',
            content: generateAnalysisComplete(file.name, eda, issues),
            timestamp: new Date(),
          };

          setMessages(prev => [...prev, analysisMessage]);
        } catch (error) {
          setState(prev => ({
            ...prev,
            isAnalyzing: false,
            error: error instanceof Error ? error.message : 'Failed to analyze data',
          }));
        }
      },
      error: (error) => {
        setState(prev => ({
          ...prev,
          isAnalyzing: false,
          error: `Failed to parse CSV: ${error.message}`,
        }));
      },
    });
  }, []);

  const sendMessage = useCallback((content: string) => {
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date(),
    };

    const intent = detectIntent(content);
    const response = generateResponse(content, intent, state);

    const assistantMessage: ChatMessage = {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      content: response,
      timestamp: new Date(),
      intent,
    };

    setMessages(prev => [...prev, userMessage, assistantMessage]);
  }, [state]);

  const resetAnalysis = useCallback(() => {
    setState(initialState);
    setMessages([
      {
        id: 'welcome-reset',
        role: 'assistant',
        content: `Session reset. Upload a new CSV file to start fresh analysis.`,
        timestamp: new Date(),
      },
    ]);
  }, []);

  return {
    state,
    messages,
    uploadFile,
    sendMessage,
    resetAnalysis,
  };
}

function generateAnalysisComplete(
  fileName: string,
  eda: ReturnType<typeof analyzeData>,
  issues: ReturnType<typeof detectIssues>
): string {
  const highCount = issues.filter(i => i.severity === 'HIGH').length;
  const mediumCount = issues.filter(i => i.severity === 'MEDIUM').length;
  const lowCount = issues.filter(i => i.severity === 'LOW').length;

  let response = `# ✅ Analysis Complete: ${fileName}\n\n`;
  response += `## 📊 Dataset Overview\n`;
  response += `| Metric | Value |\n|--------|-------|\n`;
  response += `| Rows | **${eda.rowCount.toLocaleString()}** |\n`;
  response += `| Columns | **${eda.columnCount}** |\n`;
  response += `| Missing Values | ${eda.totalMissingValues.toLocaleString()} (${eda.missingPercentage.toFixed(1)}%) |\n`;
  response += `| Duplicates | ${eda.duplicateCount.toLocaleString()} (${eda.duplicatePercentage.toFixed(1)}%) |\n\n`;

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
