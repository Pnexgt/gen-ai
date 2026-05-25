import { useState, useRef, useEffect, useCallback } from 'react';

interface UseWebSocketStreamingReturn {
    sendMessage: (message: string | object) => void;
    isConnected: boolean;
    currentMessage: string;
    currentIntent: string | null;
    isStreaming: boolean;
    error: string | null;
}

export const useWebSocketStreaming = (
    sessionId: string | null,
    onMessageComplete: (message: string, intent: string) => void
): UseWebSocketStreamingReturn => {
    const [isConnected, setIsConnected] = useState(false);
    const [currentMessage, setCurrentMessage] = useState('');
    const [currentIntent, setCurrentIntent] = useState<string | null>(null);
    const [isStreaming, setIsStreaming] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const wsRef = useRef<WebSocket | null>(null);

    // Use refs to track accumulated message state
    const messageBufferRef = useRef('');

    useEffect(() => {
        if (!sessionId) {
            setIsConnected(false);
            return;
        }

        console.log('🔌 Connecting WebSocket for session:', sessionId);
        const wsBase = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/^http/, 'ws');
        const ws = new WebSocket(`${wsBase}/chat/${sessionId}`);
        wsRef.current = ws;

        ws.onopen = () => {
            setIsConnected(true);
            setError(null);
            console.log('✅ Connected to AI');
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);

            if (data.type === 'intent') {
                setCurrentIntent(data.intent || null);
                setIsStreaming(true);
                messageBufferRef.current = '';
                setCurrentMessage('');
            } else if (data.type === 'token') {
                if (!isStreaming) setIsStreaming(true);
                messageBufferRef.current += data.content || '';
                setCurrentMessage(messageBufferRef.current);
            } else if (data.type === 'complete') {
                setIsStreaming(false);
                const finalMessage = messageBufferRef.current;
                const intent = currentIntent || 'general';

                // Reset buffer & state
                messageBufferRef.current = '';
                setCurrentMessage('');
                setCurrentIntent(null);

                if (finalMessage) {
                    onMessageComplete(finalMessage, intent);
                }
            } else if (data.type === 'error') {
                console.error('❌ AI Error:', data.content);
                setError(data.content);
                setIsStreaming(false);
            }
        };

        ws.onerror = (err) => {
            console.error('❌ Connection error:', err);
            setIsConnected(false);
            setError('Connection failed');
        };

        ws.onclose = () => {
            setIsConnected(false);
            console.log('🔌 Disconnected');
        };

        return () => {
            ws.close();
        };
    }, [sessionId, onMessageComplete]);

    const sendMessage = useCallback((message: string | object) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            const payload = typeof message === 'string' ? { message } : message;
            wsRef.current.send(JSON.stringify(payload));
        } else {
            console.warn('⚠️ Cannot send: WebSocket not open');
        }
    }, []);

    return {
        sendMessage,
        isConnected,
        currentMessage,
        currentIntent,
        isStreaming,
        error,
    };
};
