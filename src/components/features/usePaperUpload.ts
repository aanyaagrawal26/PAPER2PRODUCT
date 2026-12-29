'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDropzone } from 'react-dropzone';
import { useStore } from '@/store';
import { parsePDF } from '@/lib/pdfParser';
import {
  extractTitle,
  extractAuthors,
  extractAbstract,
  extractAlgorithms,
  extractDatasets,
  extractMetrics,
  extractYear,
} from '@/lib/extractionHeuristics';
import type { ResearchPaper } from '@/types';

interface UsePaperUploadOptions {
  /** Navigate to the new paper's analysis page after a successful upload. */
  redirectToPaper?: boolean;
}

/**
 * Shared upload pipeline: react-dropzone wiring + client-side PDF.js parsing +
 * heuristic extraction + store insertion. Used by the landing page shell,
 * the workspace overview and the papers library so every upload entry point
 * behaves identically.
 */
export function usePaperUpload({ redirectToPaper = true }: UsePaperUploadOptions = {}) {
  const router = useRouter();
  const addPaper = useStore((s) => s.addPaper);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = useCallback(
    async (files: File[]) => {
      const file = files[0];
      if (!file) return;
      if (file.type !== 'application/pdf') {
        setError('Only PDF files are supported.');
        return;
      }

      setBusy(true);
      setError(null);
      try {
        const { text } = await parsePDF(file);
        const paperId = `paper-${Date.now()}`;
        const paper: ResearchPaper = {
          id: paperId,
          title: extractTitle(text),
          authors: extractAuthors(text),
          year: extractYear(text),
          abstract: extractAbstract(text),
          domain: 'Computer Science',
          problemStatement: '',
          methodology: '',
          contributions: [],
          limitations: [],
          algorithms: extractAlgorithms(text, paperId),
          datasets: extractDatasets(text, paperId),
          metrics: extractMetrics(text, paperId),
          rawText: text.slice(0, 20000),
          fileName: file.name,
          uploadedAt: new Date().toISOString(),
          status: 'ready',
        };
        addPaper(paper);
        if (redirectToPaper) router.push(`/workspace/papers/${paperId}`);
      } catch (err) {
        setError(
          err instanceof Error
            ? `Could not parse this PDF: ${err.message}`
            : 'Could not parse this PDF.'
        );
      } finally {
        setBusy(false);
      }
    },
    [addPaper, redirectToPaper, router]
  );

  const { getRootProps, getInputProps, open } = useDropzone({
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false,
    noClick: true,
    noKeyboard: true,
    onDrop: (accepted) => handleFiles(accepted),
  });

  return { getRootProps, getInputProps, open, busy, error };
}
