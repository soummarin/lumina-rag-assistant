"use client";

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api, Source } from '@/utils/api';
import { cn } from '@/utils/cn';
import { readablePassage } from '@/utils/passage';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: Source[];
}

interface ChatInterfaceProps {
  onProcessStepChange: (step: number) => void;
  onSourcesReceived: (sources: Source[]) => void;
  onOpenLibrary: () => void;
  onOpenTrace: () => void;
  sourceCount: number;
}

const SUGGESTIONS = [
  'What is supervised learning?',
  'Explain neural networks in simple terms.',
  'What are the main types of machine learning?',
  'How does deep learning work?',
];

function formatDistance(score: number) {
  return score.toFixed(2);
}

export default function ChatInterface({
  onProcessStepChange,
  onSourcesReceived,
  onOpenLibrary,
  onOpenTrace,
  sourceCount,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const idRef = useRef(0);

  const nextId = () => {
    idRef.current += 1;
    return `msg-${idRef.current}`;
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    const field = textareaRef.current;
    if (!field) return;
    field.style.height = '0px';
    field.style.height = `${Math.min(field.scrollHeight, 160)}px`;
  }, [input]);

  const handleSend = async (text: string) => {
    const question = text.trim();
    if (!question || isLoading) return;

    const userMessage: Message = {
      id: nextId(),
      role: 'user',
      content: question,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    onProcessStepChange(1);
    onSourcesReceived([]);

    try {
      let step = 1;
      const stepInterval = setInterval(() => {
        if (step < 4) {
          step += 1;
          onProcessStepChange(step);
        }
      }, 800);

      const response = await api.chat(question);
      clearInterval(stepInterval);
      onProcessStepChange(4);
      onSourcesReceived(response.sources);

      window.setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: 'assistant',
            content: response.answer,
            sources: response.sources,
          },
        ]);
        setIsLoading(false);
        onProcessStepChange(5);
      }, 600);
    } catch (error) {
      console.error('Failed to get answer:', error);
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          role: 'assistant',
          content: 'The question could not be answered. Confirm that documents are indexed, then try again.',
        },
      ]);
      setIsLoading(false);
      onProcessStepChange(0);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleSend(input);
  };

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-canvas">
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-4 xl:hidden">
        <button
          type="button"
          onClick={onOpenLibrary}
          className="rounded-full border border-line px-3 py-1.5 text-xs text-muted transition-colors hover:border-line-strong hover:text-ink lg:hidden"
        >
          Library
        </button>
        <p className="font-serif text-lg text-ink lg:hidden">Lumina</p>
        <button
          type="button"
          onClick={onOpenTrace}
          className="ml-auto inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs text-muted transition-colors hover:border-line-strong hover:text-ink"
        >
          Trace
          {sourceCount > 0 && (
            <span className="tabular-nums text-accent">{sourceCount}</span>
          )}
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto scroll-thin">
        {messages.length === 0 ? (
          <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col justify-center px-6 py-16">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-faint">Lumina</p>
            <h2 className="mt-4 max-w-md font-serif text-5xl leading-[1.05] tracking-tight text-ink sm:text-6xl">
              Ask the <span className="italic text-accent">library.</span>
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">
              Questions are answered from the documents you have indexed. Each reply keeps the passages it used.
            </p>
            <ul className="mt-10 border-t border-line">
              {SUGGESTIONS.map((suggestion) => (
                <li key={suggestion} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => void handleSend(suggestion)}
                    className="group flex w-full items-baseline justify-between gap-6 py-4 text-left"
                  >
                    <span className="text-[15px] text-ink/85 transition-colors group-hover:text-ink">
                      {suggestion}
                    </span>
                    <span className="font-serif text-lg text-faint transition-colors group-hover:text-accent" aria-hidden>
                      →
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-2xl space-y-10 px-6 py-10">
            <AnimatePresence initial={false}>
              {messages.map((message) => (
                <motion.article
                  key={message.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, ease: 'easeOut' }}
                  className={cn(message.role === 'user' ? 'ml-auto max-w-[34rem]' : 'max-w-[40rem]')}
                >
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-faint">
                    {message.role === 'user' ? 'You' : 'Lumina'}
                  </p>
                  {message.role === 'user' ? (
                    <p className="mt-2 rounded-2xl rounded-tr-md bg-raised px-4 py-3 text-[15px] leading-relaxed text-ink">
                      {message.content}
                    </p>
                  ) : (
                    <div className="mt-3">
                      <p className="whitespace-pre-wrap text-[16px] leading-7 text-ink/95">{message.content}</p>
                      {message.sources && message.sources.length > 0 && (
                        <div className="mt-5 border-t border-line pt-4">
                          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-faint">Sources</p>
                          <ul className="mt-3 space-y-3">
                            {message.sources.map((source, index) => (
                              <li key={`${source.source}-${index}`} className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                                <span className="font-mono text-[11px] tabular-nums text-accent">
                                  {String(index + 1).padStart(2, '0')}
                                </span>
                                <div className="min-w-0">
                                  <div className="flex items-baseline justify-between gap-3">
                                    <p className="truncate text-sm text-ink">{source.source}</p>
                                    <p className="shrink-0 font-mono text-[11px] tabular-nums text-faint" title="Retrieval distance. Lower is closer.">
                                      {formatDistance(source.score)}
                                    </p>
                                  </div>
                                  <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-muted">{readablePassage(source.content)}</p>
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </motion.article>
              ))}
            </AnimatePresence>

            {isLoading && (
              <div className="max-w-[40rem]" role="status" aria-live="polite">
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-faint">Lumina</p>
                <p className="mt-3 text-[15px] text-muted">Reading the indexed passages</p>
                <span className="mt-4 block h-px w-24 overflow-hidden bg-line">
                  <span className="block h-px w-1/2 animate-pulse bg-accent" />
                </span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="shrink-0 px-4 pb-5 pt-2 sm:px-6">
        <form onSubmit={handleSubmit} className="mx-auto w-full max-w-2xl">
          <div className="flex items-end gap-2 rounded-2xl border border-line bg-panel px-3 py-2 transition-colors focus-within:border-line-strong">
            <label htmlFor="question" className="sr-only">
              Ask a question about your documents
            </label>
            <textarea
              id="question"
              ref={textareaRef}
              rows={1}
              value={input}
              disabled={isLoading}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend(input);
                }
              }}
              placeholder="Ask about your documents"
              className="max-h-40 min-h-11 flex-1 resize-none bg-transparent py-2.5 text-[15px] leading-6 text-ink outline-none placeholder:text-faint disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="mb-1 shrink-0 rounded-full bg-ink px-3.5 py-2 text-xs font-medium text-canvas transition-opacity disabled:cursor-not-allowed disabled:opacity-30"
            >
              Send
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between px-1 text-[11px] text-faint">
            <span>Answers stay tied to the library.</span>
            <span className="hidden sm:inline">Enter to send</span>
          </div>
        </form>
      </div>
    </section>
  );
}
