'use client';

import Link from 'next/link';
import { useStore } from '@/store';
import { Badge } from '@/components/ui/Badge';
import { PageTransition } from '@/components/features/PageTransition';

function statusVariant(
  status: 'pending' | 'running' | 'completed' | 'failed'
): 'default' | 'success' | 'warning' | 'error' {
  if (status === 'completed') return 'success';
  if (status === 'running') return 'warning';
  if (status === 'failed') return 'error';
  return 'default';
}

export default function ReproductionRunsPage() {
  const experiments = useStore((s) => s.experiments);
  const papers = useStore((s) => s.papers);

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
            Reproduction Runs
          </h1>
          <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
            All experiment runs and their reproduction status.
          </p>
        </div>

        {experiments.length === 0 ? (
          <div
            className="flex flex-col items-center gap-4 py-20 rounded-lg border"
            style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
          >
            <svg width="48" height="52" viewBox="0 0 48 52" fill="none" aria-hidden="true">
              <circle cx="24" cy="24" r="18" stroke="var(--color-warm-grey)" strokeWidth="1.5" fill="var(--color-mono-bg)" />
              <polyline points="18,16 30,24 18,32" fill="var(--color-sage)" stroke="var(--color-sage)" strokeWidth="1" strokeLinejoin="round" />
            </svg>
            <p className="font-sans text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
              No reproduction runs yet.
            </p>
            <p className="font-sans text-sm text-center max-w-sm" style={{ color: 'var(--color-graphite)' }}>
              Experiments will appear here once you run them from an implementation plan.
            </p>
            <Link
              href="/workspace/experiments"
              className="font-sans text-sm font-medium px-4 py-2 rounded border transition-colors duration-150"
              style={{ borderColor: 'var(--color-green)', color: 'var(--color-green)' }}
            >
              Go to Experiments →
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {experiments.map((exp) => {
              const paper = papers.find((p) => p.id === exp.paperId);
              return (
                <div
                  key={exp.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 rounded-lg border"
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

                    <div className="flex flex-wrap items-center gap-4">
                      <span className="font-mono text-[10px]" style={{ color: 'var(--color-warm-grey)' }}>
                        seed={exp.config.seed}
                      </span>
                      <span className="font-mono text-[10px]" style={{ color: 'var(--color-warm-grey)' }}>
                        {exp.config.environment}
                      </span>
                      <span className="font-mono text-[10px]" style={{ color: 'var(--color-warm-grey)' }}>
                        {new Date(exp.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/workspace/experiments/${exp.id}`}
                    className="font-sans text-sm font-medium px-4 py-2 rounded border shrink-0 text-center transition-colors duration-150"
                    style={{ borderColor: 'var(--color-green)', color: 'var(--color-green)' }}
                  >
                    View Run →
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
