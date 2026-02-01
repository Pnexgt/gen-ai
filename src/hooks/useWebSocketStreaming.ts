import { useState, useRef, useEffect, useCallback } from 'react';

interface UseWebSocketStreamingReturn {
    sendMessage: (message: string) => void;
    isConnected: boolean;
    currentMessage: string;
    currentIntent: string | null;
    isStreaming: boolean;
}

export const useWebSocketStreaming = (
    sessionId: string | null,
    onMessageComplete: (message: string, intent: string) => void
): UseWebSocketStreamingReturn => {
    const [isConnected, setIsConnected] = useState(false);
    const [currentMessage, setCurrentMessage] = useState('');
    const [currentIntent, setCurrentIntent] = useState<string | null>(null);
    const [isStreaming, setIsStreaming] = useState(false);
    const wsRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        if (!sessionId) return;

        // Connect to WebSocket
        const ws = new WebSocket(`ws://localhost:8000/chat/${sessionId}`);
        wsRef.current = ws;

        ws.onopen = () => {
            setIsConnected(true);
            console.log('WebSocket connected to session:', sessionId);
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);

            if (data.type === 'intent') {
                setCurrentIntent(data.intent || null);
                setIsStreaming(true);
                setCurrentMessage('');
            } else if (data.type === 'token') {
                setCurrentMessage((prev) => prev + (data.content || ''));
            } else if (data.type === 'complete') {
                setIsStreaming(false);
                const finalMessage = currentMessage;
                const intent = currentIntent;

                // Reset for next message
                setCurrentMessage('');
                setCurrentIntent(null);

                if (finalMessage && intent) {
                    onMessageComplete(finalMessage, intent);
                }
            } else if (data.type === 'error') {
                console.error('WebSocket error:', data.content);
                setIsStreaming(false);
            }
        };

        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
            setIsConnected(false);
        };

        ws.onclose = () => {
            setIsConnected(false);
            console.log('WebSocket disconnected');
        };

        return () => {
            ws.close();
        };
    }, [sessionId, currentMessage, currentIntent, onMessageComplete]);

    const sendMessage = useCallback((message: string) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ message }));
        }
    }, []);

    return {
        sendMessage,
        isConnected,
        currentMessage,
        currentIntent,
        isStreaming
    };
};
