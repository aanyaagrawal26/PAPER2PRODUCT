'use client';

import { useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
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

// ─── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: ResearchPaper['status'] }) {
  const styles: Record<ResearchPaper['status'], { bg: string; text: string; label: string }> = {
    ready: { bg: 'var(--color-green-light)', text: 'var(--color-green)', label: 'Ready' },
    processing: { bg: '#fef3cd', text: '#856404', label: 'Processing' },
    error: { bg: '#fde8e4', text: 'var(--color-vermilion)', label: 'Error' },
  };
  const s = styles[status];
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-medium"
      style={{ backgroundColor: s.bg, color: s.text }}
    >
      {s.label}
    </span>
  );
}

// ─── Empty state ─────────────────────────────────────────────────────────────

function EmptyState({ onUpload }: { onUpload: () => void }) {
  return (
    <div className="flex flex-col items-center gap-6 py-16">
      {/* Open book SVG */}
      <svg width="72" height="56" viewBox="0 0 72 56" fill="none" aria-hidden="true">
        <path
          d="M36 48V8C36 8 24 4 8 6v40c16-2 28 2 28 2z"
          stroke="var(--color-warm-grey)"
          strokeWidth="1.5"
          fill="var(--color-mono-bg)"
          strokeLinejoin="round"
        />
        <path
          d="M36 48V8c0 0 12-4 28-2v40c-16-2-28 2-28 2z"
          stroke="var(--color-warm-grey)"
          strokeWidth="1.5"
          fill="var(--color-mono-bg)"
          strokeLinejoin="round"
        />
        <line x1="14" y1="16" x2="30" y2="14" stroke="var(--color-sand)" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="14" y1="21" x2="30" y2="19" stroke="var(--color-sand)" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="14" y1="26" x2="30" y2="24" stroke="var(--color-sand)" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="42" y1="14" x2="58" y2="16" stroke="var(--color-sand)" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="42" y1="19" x2="58" y2="21" stroke="var(--color-sand)" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="42" y1="24" x2="58" y2="26" stroke="var(--color-sand)" strokeWidth="1.2" strokeLinecap="round" />
      </svg>

      <div className="text-center">
        <p className="font-sans font-medium text-sm" style={{ color: 'var(--color-ink)' }}>
          No papers yet.
        </p>
        <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
          Upload your first research paper to get started.
        </p>
      </div>

      <button
        onClick={onUpload}
        className="font-sans text-sm font-medium px-5 py-2 rounded transition-colors duration-150"
        style={{ backgroundColor: 'var(--color-green)', color: 'var(--color-bg)' }}
      >
        Upload New Paper
      </button>
    </div>
  );
}

// ─── Quick actions ─────────────────────────────────────────────────────────────

function QuickActions({ onUpload }: { onUpload: () => void }) {
  return (
    <div className="flex flex-wrap gap-3">
      <button
        onClick={onUpload}
        className="font-sans text-sm font-medium px-4 py-2 rounded border transition-colors duration-150"
        style={{
          borderColor: 'var(--color-green)',
          color: 'var(--color-green)',
          backgroundColor: 'transparent',
        }}
      >
        Upload New Paper
      </button>
      <Link
        href="/workspace/graph"
        className="font-sans text-sm font-medium px-4 py-2 rounded border transition-colors duration-150"
        style={{
          borderColor: 'var(--color-sand)',
          color: 'var(--color-graphite)',
          backgroundColor: 'transparent',
        }}
      >
        View Knowledge Graph
      </Link>
      <Link
        href="/workspace/reports"
        className="font-sans text-sm font-medium px-4 py-2 rounded border transition-colors duration-150"
        style={{
          borderColor: 'var(--color-sand)',
          color: 'var(--color-graphite)',
          backgroundColor: 'transparent',
        }}
      >
        Generate Report
      </Link>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

import type { Variants } from 'framer-motion';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' as const },
  }),
};

export default function WorkspacePage() {
  const router = useRouter();
  const papers = useStore((s) => s.papers);
  const experiments = useStore((s) => s.experiments);
  const addPaper = useStore((s) => s.addPaper);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const algorithmCount = papers.reduce((acc, p) => acc + (p.algorithms?.length ?? 0), 0);
  const recentPapers = [...papers].sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
  ).slice(0, 5);

  // Hidden file input for "Upload New Paper"
  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const file = files[0];
      if (file.type !== 'application/pdf') return;

      const { text } = await parsePDF(file);
      const paperId = `paper-${Date.now()}`;
      const paper: ResearchPaper = {
        id: paperId,
        title: extractTitle(text),
        authors: extractAuthors(text),
        year: extractYear(text),
        abstract: extractAbstract(text),
        domain: 'Extracted — review for accuracy',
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
      router.push(`/workspace/papers/${paperId}`);
    },
    [addPaper, router]
  );

  const { getRootProps, getInputProps, open } = useDropzone({
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false,
    noClick: true,
    noKeyboard: true,
    onDrop: (accepted) => {
      if (accepted[0]) {
        const dt = new DataTransfer();
        dt.items.add(accepted[0]);
        handleFiles(dt.files);
      }
    },
  });

  void fileInputRef;
  void getRootProps;
  void getInputProps;

  const triggerUpload = () => open();

  const stats = [
    { number: papers.length, label: 'Research Papers' },
    { number: algorithmCount, label: 'Algorithms' },
    { number: experiments.length, label: 'Experiments Run' },
  ];

  return (
    <div
      {...getRootProps()}
      className="min-h-full p-6 md:p-10 flex flex-col gap-10"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      <input {...getInputProps()} />

      {/* Greeting */}
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible">
        <h1
          className="font-serif font-black leading-tight"
          style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', color: 'var(--color-ink)' }}
        >
          Research Workspace
        </h1>
        <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
          Your research engineering environment.
        </p>
      </motion.div>

      {/* Stats row */}
      <motion.div
        custom={1}
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="flex flex-wrap gap-6"
      >
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col gap-1 px-5 py-4 rounded-lg border"
            style={{
              borderColor: 'var(--color-sand)',
              backgroundColor: 'var(--color-bg-secondary)',
              minWidth: '120px',
            }}
          >
            <span
              className="font-mono text-2xl font-medium leading-none"
              style={{ color: 'var(--color-green)' }}
            >
              {stat.number}
            </span>
            <span
              className="font-sans text-xs tracking-wide"
              style={{ color: 'var(--color-graphite)' }}
            >
              {stat.label}
            </span>
          </div>
        ))}
      </motion.div>

      {/* Recent papers */}
      <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif font-semibold text-lg" style={{ color: 'var(--color-ink)' }}>
            Recent Papers
          </h2>
          <Link
            href="/workspace/papers"
            className="font-sans text-xs font-medium"
            style={{ color: 'var(--color-green)' }}
          >
            View all →
          </Link>
        </div>

        {papers.length === 0 ? (
          <EmptyState onUpload={triggerUpload} />
        ) : (
          <div className="flex flex-col divide-y" style={{ borderColor: 'var(--color-sand)' }}>
            {recentPapers.map((paper, i) => (
              <motion.div
                key={paper.id}
                custom={3 + i}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="flex items-center gap-4 py-3"
              >
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/workspace/papers/${paper.id}`}
                    className="font-serif font-semibold text-sm leading-snug hover:underline truncate block"
                    style={{ color: 'var(--color-ink)' }}
                  >
                    {paper.title}
                  </Link>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <span className="font-mono text-xs" style={{ color: 'var(--color-graphite)' }}>
                      {paper.year}
                    </span>
                    {paper.domain && (
                      <span
                        className="font-sans text-[10px] px-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor: 'var(--color-green-light)',
                          color: 'var(--color-green)',
                        }}
                      >
                        {paper.domain}
                      </span>
                    )}
                  </div>
                </div>
                <StatusBadge status={paper.status} />
                <Link
                  href={`/workspace/papers/${paper.id}`}
                  className="font-sans text-xs font-medium shrink-0"
                  style={{ color: 'var(--color-green)' }}
                >
                  Open →
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Quick actions */}
      {papers.length > 0 && (
        <motion.div custom={8} variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col gap-3">
          <h2 className="font-serif font-semibold text-lg" style={{ color: 'var(--color-ink)' }}>
            Quick Actions
          </h2>
          <QuickActions onUpload={triggerUpload} />
        </motion.div>
      )}
    </div>
  );
}
