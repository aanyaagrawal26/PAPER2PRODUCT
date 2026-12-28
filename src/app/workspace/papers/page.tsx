'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useStore } from '@/store';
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

// ─── Domain badge ─────────────────────────────────────────────────────────────

function DomainBadge({ domain }: { domain: string }) {
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-sans"
      style={{
        backgroundColor: 'var(--color-bg-secondary)',
        color: 'var(--color-graphite)',
        border: '1px solid var(--color-sand)',
      }}
    >
      {domain}
    </span>
  );
}

// ─── Empty state ─────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-6 py-20">
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect x="12" y="8" width="32" height="42" rx="2" stroke="var(--color-warm-grey)" strokeWidth="1.5" fill="var(--color-mono-bg)" />
        <rect x="18" y="8" width="32" height="42" rx="2" stroke="var(--color-warm-grey)" strokeWidth="1.5" fill="var(--color-bg-secondary)" />
        <line x1="24" y1="22" x2="42" y2="22" stroke="var(--color-sand)" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="24" y1="29" x2="42" y2="29" stroke="var(--color-sand)" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="24" y1="36" x2="34" y2="36" stroke="var(--color-sand)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <div className="text-center">
        <p className="font-sans font-medium text-sm" style={{ color: 'var(--color-ink)' }}>
          No papers uploaded yet.
        </p>
        <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
          Go back to the{' '}
          <Link href="/" className="underline underline-offset-2" style={{ color: 'var(--color-green)' }}>
            home page
          </Link>{' '}
          to upload your first research paper.
        </p>
      </div>
    </div>
  );
}

// ─── Sort controls ─────────────────────────────────────────────────────────────

type SortKey = 'uploadedAt' | 'title' | 'year';

function sortPapers(papers: ResearchPaper[], key: SortKey): ResearchPaper[] {
  return [...papers].sort((a, b) => {
    if (key === 'uploadedAt') {
      return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
    }
    if (key === 'title') {
      return a.title.localeCompare(b.title);
    }
    if (key === 'year') {
      return b.year - a.year;
    }
    return 0;
  });
}

// ─── Page ─────────────────────────────────────────────────────────────────────

import type { Variants } from 'framer-motion';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.35, ease: 'easeOut' as const },
  }),
};

export default function PapersPage() {
  const papers = useStore((s) => s.papers);
  const [sortKey, setSortKey] = useState<SortKey>('uploadedAt');

  const sorted = sortPapers(papers, sortKey);

  const sortOptions: { key: SortKey; label: string }[] = [
    { key: 'uploadedAt', label: 'Upload date' },
    { key: 'title', label: 'Title' },
    { key: 'year', label: 'Year' },
  ];

  return (
    <div
      className="min-h-full p-6 md:p-10 flex flex-col gap-8"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      {/* Header row */}
      <motion.div
        custom={0}
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="flex flex-col sm:flex-row sm:items-end gap-4 justify-between"
      >
        <div>
          <h1
            className="font-serif font-black leading-tight"
            style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.4rem)', color: 'var(--color-ink)' }}
          >
            My Papers
          </h1>
          <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
            {papers.length} paper{papers.length !== 1 ? 's' : ''} in your workspace.
          </p>
        </div>

        {papers.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="font-sans text-xs" style={{ color: 'var(--color-graphite)' }}>
              Sort by:
            </span>
            {sortOptions.map((opt) => (
              <button
                key={opt.key}
                onClick={() => setSortKey(opt.key)}
                className="font-sans text-xs px-3 py-1 rounded border transition-colors duration-150"
                style={{
                  borderColor: sortKey === opt.key ? 'var(--color-green)' : 'var(--color-sand)',
                  color: sortKey === opt.key ? 'var(--color-green)' : 'var(--color-graphite)',
                  backgroundColor: sortKey === opt.key ? 'var(--color-green-light)' : 'transparent',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </motion.div>

      {/* List */}
      {papers.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="flex flex-col">
          {sorted.map((paper, i) => (
            <motion.article
              key={paper.id}
              custom={i + 1}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="py-6 border-b flex flex-col sm:flex-row sm:items-start gap-4"
              style={{ borderColor: 'var(--color-sand)' }}
            >
              {/* Year in mono — left column */}
              <div className="shrink-0 w-16">
                <span
                  className="font-mono text-xs leading-none"
                  style={{ color: 'var(--color-warm-grey)' }}
                >
                  {paper.year}
                </span>
              </div>

              {/* Main content */}
              <div className="flex-1 min-w-0 flex flex-col gap-2">
                <Link
                  href={`/workspace/papers/${paper.id}`}
                  className="font-serif font-bold text-lg leading-snug hover:underline"
                  style={{ color: 'var(--color-ink)' }}
                >
                  {paper.title}
                </Link>

                {paper.authors.length > 0 && (
                  <p
                    className="font-sans text-xs tracking-wider"
                    style={{
                      color: 'var(--color-graphite)',
                      fontVariant: 'small-caps',
                      letterSpacing: '0.08em',
                    }}
                  >
                    {paper.authors.join(', ')}
                  </p>
                )}

                <div className="flex flex-wrap gap-2 items-center">
                  {paper.domain && <DomainBadge domain={paper.domain} />}
                  <StatusBadge status={paper.status} />
                  <span className="font-mono text-[10px]" style={{ color: 'var(--color-warm-grey)' }}>
                    {paper.algorithms.length} algo{paper.algorithms.length !== 1 ? 's' : ''}
                  </span>
                  <span className="font-mono text-[10px]" style={{ color: 'var(--color-warm-grey)' }}>
                    {paper.datasets.length} dataset{paper.datasets.length !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>

              {/* Open link */}
              <Link
                href={`/workspace/papers/${paper.id}`}
                className="font-sans text-sm font-medium shrink-0 self-center px-4 py-1.5 rounded border transition-colors duration-150"
                style={{
                  borderColor: 'var(--color-green)',
                  color: 'var(--color-green)',
                }}
              >
                Open →
              </Link>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}
