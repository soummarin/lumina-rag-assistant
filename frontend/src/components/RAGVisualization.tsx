"use client";

import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';
import { readablePassage } from '@/utils/passage';

interface RAGVisualizationProps {
  currentStep: number;
  sources: { source: string; content: string; score: number }[];
  open: boolean;
  onClose: () => void;
}

const STEPS = [
  { id: 0, label: 'Question received' },
  { id: 1, label: 'Query embedded' },
  { id: 2, label: 'Library searched' },
  { id: 3, label: 'Passages selected' },
  { id: 4, label: 'Answer written' },
];

export default function RAGVisualization({ currentStep, sources, open, onClose }: RAGVisualizationProps) {
  const resting = currentStep === 0 && sources.length === 0;

  return (
    <aside
      className={cn(
        'fixed inset-y-0 right-0 z-40 flex h-full w-[min(92vw,23rem)] shrink-0 flex-col border-l border-line bg-panel xl:static xl:z-auto',
        open ? 'flex' : 'hidden xl:flex'
      )}
    >
      <div className="flex items-start justify-between gap-4 px-5 pb-4 pt-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-faint">Retrieval</p>
          <h2 className="mt-2 font-serif text-3xl tracking-tight text-ink">Trace</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="mt-1 rounded-full px-2.5 py-1 text-xs text-muted transition-colors hover:bg-raised hover:text-ink xl:hidden"
        >
          Close
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto scroll-thin px-5 pb-8">
        <ol className="relative space-y-0">
          {STEPS.map((step, index) => {
            const isCompleted = currentStep > step.id;
            const isActive = currentStep === step.id && !resting;
            const isLast = index === STEPS.length - 1;

            return (
              <li key={step.id} className="grid grid-cols-[1.25rem_1fr] gap-3">
                <div className="flex flex-col items-center">
                  <span
                    className={cn(
                      'mt-1.5 h-1.5 w-1.5 rounded-full',
                      isActive ? 'bg-accent' : isCompleted ? 'bg-ink' : 'bg-line-strong'
                    )}
                  />
                  {!isLast && <span className={cn('mt-1 w-px flex-1', isCompleted ? 'bg-ink/40' : 'bg-line')} />}
                </div>
                <div className={cn('pb-5', isLast && 'pb-0')}>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className={cn('text-sm', isActive || isCompleted ? 'text-ink' : 'text-faint')}>
                      {step.label}
                    </p>
                    <span className="font-mono text-[10px] tabular-nums text-faint">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  {isActive && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mt-1 text-xs text-accent"
                    >
                      In progress
                    </motion.p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-8 border-t border-line pt-6">
          <div className="flex items-baseline justify-between">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-faint">Passages</h3>
            {sources.length > 0 && (
              <span className="text-xs tabular-nums text-muted">{Math.min(sources.length, 3)}</span>
            )}
          </div>

          {sources.length === 0 || currentStep < 4 ? (
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {resting
                ? 'Retrieved passages appear here after a question, with the file they came from.'
                : 'Searching the library for passages that can support an answer.'}
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {sources.slice(0, 3).map((src, index) => (
                <li key={`${src.source}-${index}`} className="rounded-2xl border border-line bg-canvas/40 px-4 py-3.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate text-sm text-ink">{src.source}</p>
                    <p className="shrink-0 font-mono text-[11px] tabular-nums text-faint" title="Retrieval distance. Lower is closer.">
                      {src.score.toFixed(2)}
                    </p>
                  </div>
                  <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-muted">{readablePassage(src.content)}</p>
                </li>
              ))}
            </ul>
          )}
          {sources.length > 0 && currentStep >= 4 && (
            <p className="mt-4 text-[11px] leading-relaxed text-faint">
              Scores are retrieval distances. A lower number means the passage sits closer to the question.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}
