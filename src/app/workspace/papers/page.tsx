'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useStore } from '@/store';
import { usePaperUpload } from '@/components/features/usePaperUpload';
import { PageTransition } from '@/components/features/PageTransition';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import type { ResearchPaper } from '@/types';

// ─── Motion ──────────────────────────────────────────────────────────────────

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.04, duration: 0.3, ease: 'easeOut' as const },
  }),
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function statusVariant(
  status: ResearchPaper['status']
): 'success' | 'warning' | 'error' | 'default' {
  if (status === 'ready') return 'success';
  if (status === 'processing') return 'warning';
  if (status === 'error') return 'error';
  return 'default';
}

type SortKey = 'uploadedAt' | 'title' | 'year';
type StatusFilter = 'all' | 'ready' | 'processing' | 'error';

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function PapersPage() {
  const papers = useStore((s) => s.papers);
  const plans = useStore((s) => s.implementationPlans);
  const { getRootProps, getInputProps, open, busy, error } = usePaperUpload({ redirectToPaper: true });

  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('uploadedAt');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const filtered = papers
    .filter((p) => {
      const q = query.toLowerCase();
      const matchesQuery =
        q === '' ||
        p.title.toLowerCase().includes(q) ||
        p.authors.some((a) => a.toLowerCase().includes(q));
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      return matchesQuery && matchesStatus;
    })
    .sort((a, b) => {
      if (sortKey === 'uploadedAt') {
        return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
      }
      if (sortKey === 'title') return a.title.localeCompare(b.title);
      return b.year - a.year;
    });

  const sortOptions: { key: SortKey; label: string }[] = [
    { key: 'uploadedAt', label: 'Date added' },
    { key: 'title', label: 'Title' },
    { key: 'year', label: 'Year' },
  ];

  const statusOptions: { key: StatusFilter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'ready', label: 'Ready' },
    { key: 'processing', label: 'Processing' },
    { key: 'error', label: 'Error' },
  ];

  return (
    <PageTransition className="min-h-full">
      <div
        {...getRootProps()}
        className="min-h-full p-6 md:p-8 flex flex-col gap-6"
        style={{ backgroundColor: 'var(--color-bg)' }}
      >
        <input {...getInputProps()} />

        {/* Header */}
        <motion.div
          custom={0}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="flex flex-col md:flex-row md:items-end gap-4 justify-between"
        >
          <div>
            <h1
              className="font-serif font-black leading-tight"
              style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', color: 'var(--color-ink)' }}
            >
              My Papers
            </h1>
            <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
              Your research paper collection — every entry is parsed and extracted locally.
            </p>
            <p className="font-mono text-[10px] mt-0.5" style={{ color: 'var(--color-warm-grey)' }}>
              {papers.length} paper{papers.length !== 1 ? 's' : ''} ·{' '}
              {papers.reduce((acc, p) => acc + p.algorithms.length, 0)} algorithms ·{' '}
              {papers.reduce((acc, p) => acc + p.datasets.length, 0)} datasets
            </p>
          </div>

          <button
            onClick={open}
            disabled={busy}
            className="font-sans text-sm font-medium px-4 py-2 rounded border shrink-0 transition-colors duration-150 disabled:opacity-60"
            style={{
              borderColor: 'var(--color-green)',
              backgroundColor: 'var(--color-green)',
              color: 'var(--color-bg)',
            }}
          >
            {busy ? 'Parsing PDF…' : 'Upload Paper'}
          </button>
        </motion.div>

        {error && (
          <p className="font-sans text-xs" style={{ color: 'var(--color-vermilion)' }}>
            {error}
          </p>
        )}

        {/* Toolbar */}
        <motion.div
          custom={1}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="flex flex-col lg:flex-row lg:items-center gap-3 px-4 py-3 border rounded-sm"
          style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
        >
          <input
            type="text"
            placeholder="Search by title or author…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="font-sans text-xs px-3 py-1.5 rounded border outline-none w-full lg:w-72"
            style={{
              borderColor: 'var(--color-sand)',
              backgroundColor: 'var(--color-bg)',
              color: 'var(--color-ink)',
            }}
          />
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-mono text-[10px] uppercase tracking-widest mr-1" style={{ color: 'var(--color-warm-grey)' }}>
              Status
            </span>
            {statusOptions.map((opt) => (
              <button
                key={opt.key}
                onClick={() => setStatusFilter(opt.key)}
                className="font-mono text-[10px] px-2.5 py-1 rounded border transition-colors duration-150"
                style={{
                  borderColor: statusFilter === opt.key ? 'var(--color-green)' : 'var(--color-sand)',
                  color: statusFilter === opt.key ? 'var(--color-green)' : 'var(--color-graphite)',
                  backgroundColor: statusFilter === opt.key ? 'var(--color-green-light)' : 'transparent',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 flex-wrap lg:ml-auto">
            <span className="font-mono text-[10px] uppercase tracking-widest mr-1" style={{ color: 'var(--color-warm-grey)' }}>
              Sort
            </span>
            {sortOptions.map((opt) => (
              <button
                key={opt.key}
                onClick={() => setSortKey(opt.key)}
                className="font-mono text-[10px] px-2.5 py-1 rounded border transition-colors duration-150"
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
        </motion.div>

        {/* Library */}
        {papers.length === 0 ? (
          <div
            className="flex flex-col items-center gap-5 py-16 border rounded-sm"
            style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
          >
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
                Drop a PDF anywhere on this page, or use the button above.
              </p>
            </div>
            <button
              onClick={open}
              className="font-sans text-sm font-medium px-5 py-2 rounded border transition-colors duration-150"
              style={{ borderColor: 'var(--color-green)', color: 'var(--color-green)' }}
            >
              Upload your first paper
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="flex flex-col items-center gap-3 py-12 border rounded-sm"
            style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
          >
            <p className="font-sans text-sm" style={{ color: 'var(--color-graphite)' }}>
              No papers match this search or filter.
            </p>
            <button
              onClick={() => {
                setQuery('');
                setStatusFilter('all');
              }}
              className="font-sans text-xs font-medium underline underline-offset-2"
              style={{ color: 'var(--color-green)' }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="border rounded-sm" style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}>
            {filtered.map((paper, i) => {
              const hasPlan = plans.some((pl) => pl.paperId === paper.id);
              return (
                <motion.article
                  key={paper.id}
                  custom={i + 2}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  className="flex flex-col lg:flex-row lg:items-center gap-4 px-5 py-4 border-b last:border-b-0"
                  style={{ borderColor: 'var(--color-sand)' }}
                >
                  {/* Identity */}
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <span className="font-mono text-xs w-12 shrink-0 pt-1" style={{ color: 'var(--color-warm-grey)' }}>
                      {paper.year}
                    </span>
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <Link
                        href={`/workspace/papers/${paper.id}`}
                        className="font-serif font-semibold text-base leading-snug hover:underline line-clamp-2"
                        style={{ color: 'var(--color-ink)' }}
                      >
                        {paper.title}
                      </Link>
                      {paper.authors.length > 0 && (
                        <p
                          className="font-sans text-xs truncate"
                          style={{ color: 'var(--color-graphite)', fontVariant: 'small-caps', letterSpacing: '0.06em' }}
                        >
                          {paper.authors.join(', ')}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 mt-0.5">
                        <span className="font-mono text-[9px]" style={{ color: 'var(--color-warm-grey)' }}>
                          Uploaded {formatDate(paper.uploadedAt)}
                        </span>
                        <span className="font-mono text-[9px]" style={{ color: 'var(--color-graphite)' }}>
                          {paper.algorithms.length} algorithms
                        </span>
                        <span className="font-mono text-[9px]" style={{ color: 'var(--color-graphite)' }}>
                          {paper.datasets.length} datasets
                        </span>
                        <span className="font-mono text-[9px]" style={{ color: 'var(--color-graphite)' }}>
                          {paper.metrics.length} metrics
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Metadata column */}
                  <div className="flex flex-wrap items-center gap-2 lg:w-64 shrink-0">
                    {paper.domain && <Badge variant="info">{paper.domain}</Badge>}
                    <Badge variant={statusVariant(paper.status)}>
                      {paper.status.charAt(0).toUpperCase() + paper.status.slice(1)}
                    </Badge>
                    {hasPlan && <Badge variant="default">Plan exists</Badge>}
                  </div>

                  {/* Processing progress or actions */}
                  <div className="flex items-center gap-4 shrink-0">
                    {paper.status === 'processing' ? (
                      <div className="w-32">
                        <Progress value={45} label="Extracting" showPercentage={false} />
                      </div>
                    ) : (
                      <Link
                        href={`/workspace/papers/${paper.id}`}
                        className="font-sans text-xs font-medium px-3 py-1.5 rounded border transition-colors duration-150"
                        style={{ borderColor: 'var(--color-green)', color: 'var(--color-green)' }}
                      >
                        Open →
                      </Link>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
