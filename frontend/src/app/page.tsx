"use client";

import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Sidebar from '@/components/Sidebar';
import ChatInterface from '@/components/ChatInterface';
import RAGVisualization from '@/components/RAGVisualization';
import { Source } from '@/utils/api';

export default function Home() {
  const [currentStep, setCurrentStep] = useState(0);
  const [sources, setSources] = useState<Source[]>([]);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [traceOpen, setTraceOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <main className="flex h-full min-h-0 bg-canvas text-ink">
        {libraryOpen && (
          <button
            type="button"
            aria-label="Close library"
            className="fixed inset-0 z-30 bg-black/55 lg:hidden"
            onClick={() => setLibraryOpen(false)}
          />
        )}
        {traceOpen && (
          <button
            type="button"
            aria-label="Close trace"
            className="fixed inset-0 z-30 bg-black/55 xl:hidden"
            onClick={() => setTraceOpen(false)}
          />
        )}

        <Sidebar open={libraryOpen} onClose={() => setLibraryOpen(false)} />

        <ChatInterface
          onProcessStepChange={setCurrentStep}
          onSourcesReceived={setSources}
          onOpenLibrary={() => {
            setTraceOpen(false);
            setLibraryOpen(true);
          }}
          onOpenTrace={() => {
            setLibraryOpen(false);
            setTraceOpen(true);
          }}
          sourceCount={sources.length}
        />

        <RAGVisualization
          open={traceOpen}
          onClose={() => setTraceOpen(false)}
          currentStep={currentStep}
          sources={sources}
        />
      </main>
    </MotionConfig>
  );
}
