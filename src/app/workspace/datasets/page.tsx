'use client';

import Link from 'next/link';
import { useStore } from '@/store';
import { PageTransition } from '@/components/features/PageTransition';

export default function DatasetsPage() {
  const papers = useStore((s) => s.papers);

  const allDatasets = papers.flatMap((paper) =>
    paper.datasets.map((ds) => ({ ...ds, paperTitle: paper.title }))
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
            Datasets
          </h1>
          <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
            All datasets referenced in your research papers.
          </p>
        </div>

        {allDatasets.length === 0 ? (
          <div
            className="flex flex-col items-center gap-4 py-20 rounded-lg border"
            style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
          >
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <ellipse cx="24" cy="12" rx="16" ry="6" stroke="var(--color-warm-grey)" strokeWidth="1.5" fill="var(--color-mono-bg)" />
              <path d="M8 12v12c0 3.3 7.2 6 16 6s16-2.7 16-6V12" stroke="var(--color-warm-grey)" strokeWidth="1.5" />
              <path d="M8 24v12c0 3.3 7.2 6 16 6s16-2.7 16-6V24" stroke="var(--color-warm-grey)" strokeWidth="1.5" />
            </svg>
            <p className="font-sans text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
              No datasets yet.
            </p>
            <p className="font-sans text-sm text-center max-w-sm" style={{ color: 'var(--color-graphite)' }}>
              Upload a research paper to discover the datasets it references.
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
            {allDatasets.map((ds) => (
              <div
                key={ds.id}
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
                    {ds.name}
                  </h2>

                  {ds.description && (
                    <p
                      className="font-sans text-xs leading-relaxed line-clamp-2"
                      style={{ color: 'var(--color-graphite)' }}
                    >
                      {ds.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    {ds.size && (
                      <span className="font-mono text-[10px]" style={{ color: 'var(--color-warm-grey)' }}>
                        {ds.size}
                      </span>
                    )}
                    <span className="font-sans text-xs" style={{ color: 'var(--color-graphite)' }}>
                      From:{' '}
                      <Link
                        href={`/workspace/papers/${ds.paperId}`}
                        className="underline underline-offset-2"
                        style={{ color: 'var(--color-green)' }}
                      >
                        {ds.paperTitle}
                      </Link>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
