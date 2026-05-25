export type AgentRole = 'Data Quality Analyst' | 'ML Analyst' | 'BI Analyst' | 'General Data Assistant';
export type ResponseStyle = 'Concise' | 'Balanced' | 'Detailed';
export type ModelProvider = 'OpenAI' | 'Ollama' | 'Anthropic';
export type SeverityLevel = 'Minor' | 'Moderate' | 'Critical';

export interface AgentSettings {
    // 1. Identity & Behavior
    name: string;
    role: AgentRole;
    responseStyle: ResponseStyle;
    reasoningMode: 'deterministic_first' | 'ai_first';

    // 2. Model Configuration
    provider: ModelProvider;
    model: string;
    baseUrl: string;
    apiKey?: string; // Optional/Masked

    // 3. Data Analysis Capabilities
    detectMissingValues: boolean;
    detectDuplicates: boolean;
    detectOutliers: boolean;
    generateStatistics: boolean;
    computeHealthScore: boolean;

    // Thresholds
    missingValueSeverity: {
        minor: number;
        moderate: number;
        critical: number;
    };
    outlierSeverity: {
        moderate: number;
        critical: number;
    };

    // 4. AI Reasoning Controls
    temperature: number;
    maxTokens: number;
    enableStreaming: boolean;
    validationGuardrails: boolean;

    // 5. Performance & Reliability
    requestTimeout: number; // Seconds
    retryAttempts: number;
    fallbackToDeterministic: boolean;

    // 6. Persistence
    rememberSession: boolean;
}

export const defaultSettings: AgentSettings = {
    name: "DataAgent AI",
    role: "Data Quality Analyst",
    responseStyle: "Balanced",
    reasoningMode: "deterministic_first",

    provider: "Ollama",
    model: "gemma3:1b",
    baseUrl: "http://localhost:11434/v1",

    detectMissingValues: true,
    detectDuplicates: true,
    detectOutliers: true,
    generateStatistics: true,
    computeHealthScore: true,

    missingValueSeverity: { minor: 5, moderate: 15, critical: 30 },
    outlierSeverity: { moderate: 5, critical: 10 },

    temperature: 0.4,
    maxTokens: 1000,
    enableStreaming: true,
    validationGuardrails: true,

    requestTimeout: 30,
    retryAttempts: 2,
    fallbackToDeterministic: true,

    rememberSession: true
};
