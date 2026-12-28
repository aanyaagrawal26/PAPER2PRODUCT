'use client';

import Link from 'next/link';
import { useStore } from '@/store';
import { PageTransition } from '@/components/features/PageTransition';

export default function AlgorithmsPage() {
  const papers = useStore((s) => s.papers);

  const allAlgorithms = papers.flatMap((paper) =>
    paper.algorithms.map((algo) => ({ ...algo, paperTitle: paper.title }))
  );

  return (
    <PageTransition className="min-h-full">
      <div
        className="min-h-full p-6 md:p-10 flex flex-col gap-8"
        style={{ backgroundColor: 'var(--color-bg)' }}
      >
        {/* Header */}
        <div>
          <h1
            className="font-serif font-black leading-tight"
            style={{ fontSize: 'clamp(1.8rem, 4vw, 2.4rem)', color: 'var(--color-ink)' }}
          >
            Algorithms
          </h1>
          <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
            All algorithms extracted from your research papers.
          </p>
        </div>

        {allAlgorithms.length === 0 ? (
          <div
            className="flex flex-col items-center gap-4 py-20 rounded-lg border"
            style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
          >
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <rect x="2" y="2" width="44" height="44" rx="4" stroke="var(--color-warm-grey)" strokeWidth="1.5" fill="var(--color-mono-bg)" />
              <line x1="10" y1="14" x2="38" y2="14" stroke="var(--color-sand)" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="10" y1="22" x2="30" y2="22" stroke="var(--color-sand)" strokeWidth="1.2" strokeLinecap="round" />
              <line x1="10" y1="30" x2="24" y2="30" stroke="var(--color-sand)" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            <p className="font-sans text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
              No algorithms yet.
            </p>
            <p className="font-sans text-sm text-center max-w-sm" style={{ color: 'var(--color-graphite)' }}>
              Upload a research paper to extract its algorithms.
            </p>
            <Link
              href="/workspace/papers"
              className="font-sans text-sm font-medium px-4 py-2 rounded border transition-colors duration-150"
              style={{ borderColor: 'var(--color-green)', color: 'var(--color-green)' }}
            >
              Go to My Papers →
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {allAlgorithms.map((algo) => (
              <div
                key={algo.id}
                className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 rounded-lg border"
                style={{
                  borderColor: 'var(--color-sand)',
                  backgroundColor: 'var(--color-bg-secondary)',
                }}
              >
                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                  <h2
                    className="font-serif font-semibold text-base leading-snug"
                    style={{ color: 'var(--color-ink)' }}
                  >
                    {algo.name}
                  </h2>

                  <p className="font-sans text-xs" style={{ color: 'var(--color-graphite)' }}>
                    From:{' '}
                    <Link
                      href={`/workspace/papers/${algo.paperId}`}
                      className="underline underline-offset-2"
                      style={{ color: 'var(--color-green)' }}
                    >
                      {algo.paperTitle}
                    </Link>
                  </p>

                  {algo.complexity && (
                    <span
                      className="font-mono text-[10px] self-start px-2 py-0.5 rounded"
                      style={{
                        backgroundColor: 'var(--color-green-light)',
                        color: 'var(--color-green)',
                        border: '1px solid var(--color-green)',
                      }}
                    >
                      {algo.complexity}
                    </span>
                  )}
                </div>

                <Link
                  href={`/workspace/papers/${algo.paperId}`}
                  className="font-sans text-sm font-medium px-4 py-2 rounded border shrink-0 text-center transition-colors duration-150"
                  style={{ borderColor: 'var(--color-green)', color: 'var(--color-green)' }}
                >
                  View Paper →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
