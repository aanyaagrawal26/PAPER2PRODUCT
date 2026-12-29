'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useStore } from '@/store';
import { PageTransition } from '@/components/features/PageTransition';
import { Badge } from '@/components/ui/Badge';
import type { Dataset, ResearchPaper } from '@/types';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.04, duration: 0.3, ease: 'easeOut' as const },
  }),
};

interface DatasetEntry extends Dataset {
  paperTitle: string;
}

/**
 * Lightweight heuristic that infers a task family from a dataset name.
 * Clearly labelled "Inferred" in the UI — it is a pattern match, not analysis.
 */
function inferTask(name: string): string | null {
  const n = name.toLowerCase();
  if (/imagenet|cifar|mnist|coco detection|voc/.test(n)) return 'Vision / Classification';
  if (/coco|voc|openimages/.test(n)) return 'Vision / Detection';
  if (/squad|glue|wmt|wiki|c4|bookcorpus|text/.test(n)) return 'NLP';
  if (/librispeech|audio|speech/.test(n)) return 'Speech';
  if (/movielens|netflix|amazon reviews/.test(n)) return 'Recommender';
  return null;
}

export default function DatasetsPage() {
  const papers = useStore((s) => s.papers);
  const [query, setQuery] = useState('');

  const entries: DatasetEntry[] = papers.flatMap((paper: ResearchPaper) =>
    paper.datasets.map((ds) => ({ ...ds, paperTitle: paper.title }))
  );

  const filtered = entries.filter((e) => {
    const q = query.toLowerCase();
    return q === '' || e.name.toLowerCase().includes(q) || e.paperTitle.toLowerCase().includes(q);
  });

  return (
    <PageTransition className="min-h-full">
      <div
        className="min-h-full p-6 md:p-8 flex flex-col gap-6"
        style={{ backgroundColor: 'var(--color-bg)' }}
      >
        {/* Header */}
        <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible">
          <h1
            className="font-serif font-black leading-tight"
            style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', color: 'var(--color-ink)' }}
          >
            Datasets
          </h1>
          <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
            Datasets referenced across your research papers, with sources and inferred task families.
          </p>
          <p className="font-mono text-[10px] mt-0.5" style={{ color: 'var(--color-warm-grey)' }}>
            Task labels marked "Inferred" are name-based heuristics, not analysis results.
          </p>
        </motion.div>

        {/* Toolbar */}
        <motion.div
          custom={1}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="flex items-center gap-3 px-4 py-3 border rounded-sm"
          style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
        >
          <input
            type="text"
            placeholder="Search datasets or papers…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="font-sans text-xs px-3 py-1.5 rounded border outline-none w-full lg:w-80"
            style={{
              borderColor: 'var(--color-sand)',
              backgroundColor: 'var(--color-bg)',
              color: 'var(--color-ink)',
            }}
          />
          <Badge variant="default">{filtered.length} of {entries.length}</Badge>
        </motion.div>

        {filtered.length === 0 ? (
          <div
            className="flex flex-col items-center gap-4 py-16 border rounded-sm"
            style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
          >
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <ellipse cx="24" cy="12" rx="16" ry="6" stroke="var(--color-warm-grey)" strokeWidth="1.5" fill="var(--color-mono-bg)" />
              <path d="M8 12v12c0 3.3 7.2 6 16 6s16-2.7 16-6V12" stroke="var(--color-warm-grey)" strokeWidth="1.5" />
              <path d="M8 24v12c0 3.3 7.2 6 16 6s16-2.7 16-6V24" stroke="var(--color-warm-grey)" strokeWidth="1.5" />
            </svg>
            <p className="font-sans text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
              {entries.length === 0 ? 'No datasets yet.' : 'No datasets match this search.'}
            </p>
            <p className="font-sans text-sm text-center max-w-sm" style={{ color: 'var(--color-graphite)' }}>
              {entries.length === 0
                ? 'Upload a research paper to discover the datasets it references.'
                : 'Try a different search term.'}
            </p>
            {entries.length === 0 && (
              <Link
                href="/workspace/papers"
                className="font-sans text-sm font-medium px-4 py-2 rounded border transition-colors duration-150"
                style={{ borderColor: 'var(--color-green)', color: 'var(--color-green)' }}
              >
                Go to My Papers →
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
            {filtered.map((ds, i) => {
              const task = inferTask(ds.name);
              return (
                <motion.article
                  key={ds.id}
                  custom={i + 2}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  className="border rounded-sm p-4 flex flex-col gap-2"
                  style={{
                    borderColor: 'var(--color-sand)',
                    backgroundColor: 'var(--color-bg-secondary)',
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-serif font-semibold text-base leading-snug" style={{ color: 'var(--color-ink)' }}>
                      {ds.name}
                    </h2>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {ds.size && (
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded-sm" style={{ backgroundColor: 'var(--color-mono-bg)', color: 'var(--color-graphite)', border: '1px solid var(--color-sand)' }}>
                          {ds.size}
                        </span>
                      )}
                      {task && (
                        <span className="font-mono text-[9px]" style={{ color: 'var(--color-sage)' }}>
                          {task} · Inferred
                        </span>
                      )}
                    </div>
                  </div>

                  {ds.description && (
                    <p className="font-sans text-xs leading-relaxed line-clamp-3" style={{ color: 'var(--color-graphite)' }}>
                      {ds.description}
                    </p>
                  )}

                  <div className="mt-auto pt-1 flex items-center justify-between gap-3">
                    <p className="font-sans text-xs truncate" style={{ color: 'var(--color-graphite)' }}>
                      From{' '}
                      <Link
                        href={`/workspace/papers/${ds.paperId}`}
                        className="underline underline-offset-2"
                        style={{ color: 'var(--color-green)' }}
                      >
                        {ds.paperTitle}
                      </Link>
                    </p>
                    <Link
                      href="/workspace/metrics"
                      className="font-sans text-xs font-medium shrink-0"
                      style={{ color: 'var(--color-green)' }}
                    >
                      Related metrics →
                    </Link>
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
