"use client";

import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { api, Document } from '@/utils/api';
import { cn } from '@/utils/cn';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  onDocumentUploaded?: () => void;
}

function fileKind(name: string) {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  if (ext === 'pdf') return 'PDF';
  if (ext === 'md') return 'MD';
  if (ext === 'txt') return 'TXT';
  return 'FILE';
}

function uploadError(error: unknown) {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === 'string' && detail.trim()) return detail;
  }
  return 'This file could not be indexed. Use a PDF, Markdown, or plain text file.';
}

export default function Sidebar({ open, onClose, onDocumentUploaded }: SidebarProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [uploadMessage, setUploadMessage] = useState('');
  const [pendingName, setPendingName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchDocuments = async () => {
    try {
      const data = await api.getDocuments();
      setDocuments(data.documents);
      setLoadError('');
    } catch {
      setLoadError('The library could not be loaded. Check that the assistant is running.');
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      setPendingName(file.name);
      setUploadMessage('');
      await api.uploadDocument(file);
      await fetchDocuments();
      onDocumentUploaded?.();
    } catch (error) {
      setUploadMessage(uploadError(error));
    } finally {
      setIsUploading(false);
      setPendingName('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-40 flex h-full w-[min(88vw,20.5rem)] shrink-0 flex-col border-r border-line bg-panel lg:static lg:z-auto',
        open ? 'flex' : 'hidden lg:flex'
      )}
    >
      <div className="flex items-start justify-between gap-4 px-5 pb-5 pt-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-faint">Document assistant</p>
          <h1 className="mt-2 font-serif text-[2rem] leading-none tracking-tight text-ink">Lumina</h1>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="mt-1 rounded-full px-2.5 py-1 text-xs text-muted transition-colors hover:bg-raised hover:text-ink lg:hidden"
        >
          Close
        </button>
      </div>

      <div className="px-5">
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,.md"
          className="sr-only"
          id="document-upload"
          onChange={handleFileChange}
          disabled={isUploading}
        />
        <label
          htmlFor="document-upload"
          className={cn(
            'flex cursor-pointer flex-col gap-1 rounded-2xl border border-dashed border-line-strong px-4 py-4 transition-colors',
            isUploading
              ? 'pointer-events-none cursor-progress border-accent/50 bg-accent/5'
              : 'hover:border-accent/50 hover:bg-raised/70'
          )}
        >
          <span className="text-sm font-medium text-ink">
            {isUploading ? 'Indexing document' : 'Add a document'}
          </span>
          <span className="text-xs leading-relaxed text-muted">
            {isUploading ? pendingName : 'PDF, Markdown, or text. It is added to the searchable library.'}
          </span>
          {isUploading && (
            <span className="mt-3 block h-px overflow-hidden bg-line">
              <span className="block h-px w-1/2 animate-pulse bg-accent" />
            </span>
          )}
        </label>
        {uploadMessage && (
          <p role="alert" className="mt-3 text-xs leading-relaxed text-danger">
            {uploadMessage}
          </p>
        )}
      </div>

      <div className="mt-6 flex items-baseline justify-between px-5 pb-2">
        <h2 className="text-[11px] font-medium uppercase tracking-[0.18em] text-faint">Library</h2>
        <span className="text-xs tabular-nums text-muted">{documents.length}</span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto scroll-thin px-3 pb-4">
        {loadError ? (
          <div className="mx-2 rounded-2xl border border-line px-4 py-5">
            <p className="text-sm leading-relaxed text-muted">{loadError}</p>
            <button
              type="button"
              onClick={fetchDocuments}
              className="mt-3 text-sm text-accent underline-offset-4 hover:underline"
            >
              Try again
            </button>
          </div>
        ) : documents.length === 0 ? (
          <div className="mx-2 rounded-2xl border border-line px-4 py-6">
            <p className="font-serif text-xl text-ink">Nothing indexed yet</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Add a file to give Lumina something to read. Questions are answered only from this library.
            </p>
          </div>
        ) : (
          <ul className="space-y-0.5">
            {documents.map((doc) => (
              <li key={doc.id}>
                <div className="flex items-center gap-3 rounded-xl px-2 py-2.5" title={doc.name}>
                  <span className="w-9 shrink-0 font-mono text-[10px] tracking-wider text-faint">
                    {fileKind(doc.name)}
                  </span>
                  <span className="truncate text-sm text-ink/90">{doc.name}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-line px-5 py-4">
        <p className="text-xs leading-relaxed text-faint">
          {documents.length === 0
            ? 'Waiting for a document.'
            : `${documents.length} file${documents.length === 1 ? '' : 's'} in the index.`}
        </p>
      </div>
    </aside>
  );
}
