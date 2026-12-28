'use client';

import Link from 'next/link';
import { useStore } from '@/store';
import { Badge } from '@/components/ui/Badge';

function statusVariant(
  status: 'pending' | 'running' | 'completed' | 'failed'
): 'default' | 'success' | 'warning' | 'error' {
  if (status === 'completed') return 'success';
  if (status === 'running') return 'warning';
  if (status === 'failed') return 'error';
  return 'default';
}

export default function ExperimentsListPage() {
  const experiments = useStore((s) => s.experiments);
  const papers = useStore((s) => s.papers);

  return (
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
          Experiments
        </h1>
        <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
          Reproducibility runs and metric comparisons.
        </p>
      </div>

      {experiments.length === 0 ? (
        <div
          className="flex flex-col items-center gap-4 py-20 rounded-lg border"
          style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
        >
          <svg width="48" height="52" viewBox="0 0 48 52" fill="none" aria-hidden="true">
            <path d="M18 2v16L6 46h36L30 18V2" stroke="var(--color-warm-grey)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="var(--color-mono-bg)" />
            <line x1="14" y1="2" x2="34" y2="2" stroke="var(--color-warm-grey)" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="22" cy="34" r="3" fill="var(--color-sage)" />
          </svg>
          <p className="font-sans text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
            No experiments yet.
          </p>
          <p className="font-sans text-sm text-center max-w-sm" style={{ color: 'var(--color-graphite)' }}>
            Run an experiment from a paper&apos;s implementation plan.
          </p>
          <Link
            href="/workspace/papers"
            className="font-sans text-sm font-medium px-4 py-2 rounded border transition-colors duration-150"
            style={{
              borderColor: 'var(--color-green)',
              color: 'var(--color-green)',
              backgroundColor: 'transparent',
            }}
          >
            Go to My Papers →
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {experiments.map((exp) => {
            const paper = papers.find((p) => p.id === exp.paperId);
            return (
              <div
                key={exp.id}
                className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 rounded-lg border transition-colors duration-150"
                style={{
                  borderColor: 'var(--color-sand)',
                  backgroundColor: 'var(--color-bg-secondary)',
                }}
              >
                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2
                      className="font-serif font-semibold text-base leading-snug"
                      style={{ color: 'var(--color-ink)' }}
                    >
                      {exp.name}
                    </h2>
                    <Badge variant={statusVariant(exp.status)}>
                      {exp.status.charAt(0).toUpperCase() + exp.status.slice(1)}
                    </Badge>
                  </div>

                  {paper && (
                    <p className="font-sans text-xs" style={{ color: 'var(--color-graphite)' }}>
                      Paper:{' '}
                      <Link
                        href={`/workspace/papers/${paper.id}`}
                        className="underline underline-offset-2"
                        style={{ color: 'var(--color-green)' }}
                      >
                        {paper.title}
                      </Link>
                    </p>
                  )}

                  <p className="font-mono text-[10px]" style={{ color: 'var(--color-warm-grey)' }}>
                    Created{' '}
                    {new Date(exp.createdAt).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>

                <Link
                  href={`/workspace/experiments/${exp.id}`}
                  className="font-sans text-sm font-medium px-4 py-2 rounded border shrink-0 text-center transition-colors duration-150"
                  style={{
                    borderColor: 'var(--color-green)',
                    color: 'var(--color-green)',
                    backgroundColor: 'transparent',
                  }}
                >
                  Open →
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
