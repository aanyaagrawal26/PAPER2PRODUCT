'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useStore } from '@/store';
import { PageTransition } from '@/components/features/PageTransition';
import { Badge } from '@/components/ui/Badge';
import type { Algorithm, ResearchPaper } from '@/types';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.04, duration: 0.3, ease: 'easeOut' as const },
  }),
};

interface AlgorithmEntry extends Algorithm {
  paperTitle: string;
}

export default function AlgorithmsPage() {
  const papers = useStore((s) => s.papers);
  const plans = useStore((s) => s.implementationPlans);

  const [query, setQuery] = useState('');

  const entries: AlgorithmEntry[] = papers.flatMap((paper: ResearchPaper) =>
    paper.algorithms.map((algo) => ({ ...algo, paperTitle: paper.title }))
  );

  const filtered = entries.filter((e) => {
    const q = query.toLowerCase();
    return q === '' || e.name.toLowerCase().includes(q) || e.paperTitle.toLowerCase().includes(q);
  });

  // Group by originating paper
  const groups = filtered.reduce<Record<string, AlgorithmEntry[]>>((acc, entry) => {
    acc[entry.paperTitle] = acc[entry.paperTitle] ?? [];
    acc[entry.paperTitle].push(entry);
    return acc;
  }, {});

  const planPaperIds = new Set(plans.map((pl) => pl.paperId));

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
            Algorithms
          </h1>
          <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
            Every algorithm extracted from your research papers, with complexity and implementation status.
          </p>
          <p className="font-mono text-[10px] mt-0.5" style={{ color: 'var(--color-warm-grey)' }}>
            Extraction is heuristic — review each entry against the source paper.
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
            placeholder="Search algorithms or papers…"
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
              <rect x="2" y="2" width="44" height="44" rx="4" stroke="var(--color-warm-grey)" strokeWidth="1.5" fill="var(--color-mono-bg)" />
              <line x1="10" y1="14" x2="38" y2="14" stroke="var(--color-sand)" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="10" y1="22" x2="30" y2="22" stroke="var(--color-sand)" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="10" y1="30" x2="24" y2="30" stroke="var(--color-sand)" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            <p className="font-sans text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
              {entries.length === 0 ? 'No algorithms yet.' : 'No algorithms match this search.'}
            </p>
            <p className="font-sans text-sm text-center max-w-sm" style={{ color: 'var(--color-graphite)' }}>
              {entries.length === 0
                ? 'Upload a research paper to extract its algorithms.'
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
          <div className="flex flex-col gap-8">
            {Object.entries(groups).map(([paperTitle, algos], gi) => (
              <section key={paperTitle} className="flex flex-col gap-3">
                <div className="flex items-center gap-3 border-b pb-2" style={{ borderColor: 'var(--color-sand)' }}>
                  <span className="font-mono text-[10px] tracking-widest uppercase" style={{ color: 'var(--color-warm-grey)' }}>
                    Source paper
                  </span>
                  <span className="font-serif font-semibold text-sm truncate" style={{ color: 'var(--color-ink)' }}>
                    {paperTitle}
                  </span>
                  <span className="font-mono text-[10px] ml-auto shrink-0" style={{ color: 'var(--color-graphite)' }}>
                    {algos.length} algorithm{algos.length !== 1 ? 's' : ''}
                  </span>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                  {algos.map((algo, i) => {
                    const hasPlan = planPaperIds.has(algo.paperId);
                    return (
                      <motion.article
                        key={algo.id}
                        custom={gi * 2 + i + 2}
                        variants={fadeUp}
                        initial="hidden"
                        animate="visible"
                        className="border rounded-sm p-4 flex flex-col gap-2.5"
                        style={{
                          borderColor: 'var(--color-sand)',
                          backgroundColor: 'var(--color-bg-secondary)',
                        }}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <h2 className="font-serif font-semibold text-base leading-snug" style={{ color: 'var(--color-ink)' }}>
                            {algo.name}
                          </h2>
                          {algo.complexity && <Badge variant="success">{algo.complexity}</Badge>}
                        </div>

                        {algo.description && (
                          <p className="font-sans text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--color-graphite)' }}>
                            {algo.description}
                          </p>
                        )}

                        {algo.pseudocode.length > 0 && (
                          <pre
                            className="font-mono text-[10px] leading-relaxed p-2.5 rounded-sm overflow-x-auto"
                            style={{
                              backgroundColor: 'var(--color-mono-bg)',
                              border: '1px solid var(--color-sand)',
                              color: 'var(--color-graphite)',
                            }}
                          >
                            {algo.pseudocode.slice(0, 2).join('\n')}
                            {algo.pseudocode.length > 2 ? '\n…' : ''}
                          </pre>
                        )}

                        <div className="flex items-center justify-between gap-3 mt-auto pt-1">
                          <Badge variant={hasPlan ? 'success' : 'default'}>
                            {hasPlan ? 'Plan exists' : 'No plan yet'}
                          </Badge>
                          <div className="flex items-center gap-3">
                            <Link
                              href={`/workspace/papers/${algo.paperId}`}
                              className="font-sans text-xs underline underline-offset-2"
                              style={{ color: 'var(--color-green)' }}
                            >
                              Paper
                            </Link>
                            <Link
                              href={hasPlan ? '/workspace/implementation' : `/workspace/papers/${algo.paperId}`}
                              className="font-sans text-xs font-medium"
                              style={{ color: 'var(--color-green)' }}
                            >
                              {hasPlan ? 'Open plan →' : 'Implement →'}
                            </Link>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
