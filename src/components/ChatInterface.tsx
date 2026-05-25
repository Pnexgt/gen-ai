import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { ChatMessage } from '@/types/analysis';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  isAnalyzed: boolean;
  isConnected?: boolean;
}

const suggestedQuestions = [
  "How critical are these issues?",
  "What should I fix first?",
  "What's the impact if I don't fix them?",
  "Why are there missing values?",
  "Give me a summary",
];

export function ChatInterface({ messages, onSendMessage, isAnalyzed, isConnected }: ChatInterfaceProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Smooth scroll only when a new message is added (not on every streaming token)
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length]);

  // During streaming: scroll to bottom instantly without animation to avoid shake
  const lastMsg = messages[messages.length - 1];
  useEffect(() => {
    if (lastMsg?.isStreaming && scrollContainerRef.current) {
      const el = scrollContainerRef.current;
      el.scrollTop = el.scrollHeight;
    }
  }, [lastMsg?.content, lastMsg?.isStreaming]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleSuggestionClick = (question: string) => {
    onSendMessage(question);
  };

  return (
    <div className="flex flex-col h-full bg-card">

      {/* 1. Messages Area (Flexible) */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth"
      >
        <div className="flex flex-col justify-end min-h-0">
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 mb-4 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center flex-shrink-0 mt-1 shadow-md">
                  <Bot className="w-4 h-4 text-primary-foreground" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl px-5 py-3.5 shadow-sm leading-relaxed ${message.role === 'user'
                    ? 'gradient-primary text-primary-foreground rounded-br-none'
                    : 'bg-secondary/50 border border-border/50 text-foreground rounded-bl-none'
                  }`}
              >
                {/* Intent Badge */}
                {message.intent && message.role === 'assistant' && (
                  <div className="mb-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                    <Sparkles className="w-3 h-3 mr-1" />
                    {message.intent}
                  </div>
                )}

                {message.role === 'assistant' ? (
                  <div className="prose prose-sm max-w-none dark:prose-invert prose-headings:text-foreground prose-p:text-foreground prose-strong:text-foreground prose-li:text-foreground prose-code:text-accent-foreground prose-code:bg-accent/10 prose-code:rounded prose-code:px-1">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        table: ({ children }) => (
                          <div className="overflow-x-auto my-3 rounded-lg border border-border bg-card">
                            <table className="min-w-full text-sm border-collapse">
                              {children}
                            </table>
                          </div>
                        ),
                        th: ({ children }) => (
                          <th className="border-b border-border bg-muted/50 px-4 py-3 text-left font-semibold text-foreground">
                            {children}
                          </th>
                        ),
                        td: ({ children }) => (
                          <td className="border-b border-border px-4 py-3 text-foreground last:border-0">
                            {children}
                          </td>
                        ),
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                    {message.isStreaming && (
                      <span className="inline-block w-2 h-4 ml-1 bg-current animate-pulse" />
                    )}
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{message.content}</p>
                )}
              </div>

              {message.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0 mt-1">
                  <User className="w-4 h-4 text-secondary-foreground" />
                </div>
              )}
            </motion.div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 2. Fixed Section: Suggestions & Input */}
      <div className="border-t border-border bg-card p-4 space-y-4">

        {/* Suggestions (Always visible if analyzed) */}
        {isAnalyzed && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent" />
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Suggested Questions</span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
              {suggestedQuestions.map((question) => (
                <button
                  key={question}
                  onClick={() => handleSuggestionClick(question)}
                  className="flex-shrink-0 text-xs px-4 py-2 rounded-full bg-secondary/80 hover:bg-secondary text-secondary-foreground border border-transparent hover:border-primary/20 transition-all whitespace-nowrap"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isAnalyzed ? (isConnected ? "Ask about your data..." : "Connecting to AI...") : "Upload a CSV file to start..."}
            disabled={!isAnalyzed || !isConnected}
            className="w-full pl-5 pr-14 py-4 rounded-xl bg-secondary/30 border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-foreground placeholder:text-muted-foreground disabled:opacity-50 transition-all shadow-sm"
          />
          <motion.button
            type="submit"
            disabled={!input.trim() || !isAnalyzed || !isConnected}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="absolute right-2 top-2 p-2 rounded-lg gradient-primary text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
          >
            <Send className="w-5 h-5" />
          </motion.button>
        </form>
      </div>
    </div>
  );
}
