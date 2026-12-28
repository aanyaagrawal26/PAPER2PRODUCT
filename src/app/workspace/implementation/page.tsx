'use client';

import Link from 'next/link';
import { useStore } from '@/store';
import { Progress } from '@/components/ui/Progress';

export default function ImplementationListPage() {
  const plans = useStore((s) => s.implementationPlans);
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
          Implementation Plans
        </h1>
        <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
          Engineering plans generated from your research papers.
        </p>
      </div>

      {plans.length === 0 ? (
        <div
          className="flex flex-col items-center gap-4 py-20 rounded-lg border"
          style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
        >
          {/* Code-file SVG */}
          <svg width="48" height="56" viewBox="0 0 48 56" fill="none" aria-hidden="true">
            <rect x="2" y="2" width="30" height="38" rx="2" stroke="var(--color-warm-grey)" strokeWidth="1.5" fill="var(--color-mono-bg)" />
            <path d="M24 2v10h10" stroke="var(--color-warm-grey)" strokeWidth="1.5" strokeLinejoin="round" />
            <line x1="8" y1="18" x2="22" y2="18" stroke="var(--color-sand)" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="8" y1="23" x2="20" y2="23" stroke="var(--color-sand)" strokeWidth="1.2" strokeLinecap="round" />
            <polyline points="36,34 40,40 36,46" stroke="var(--color-green)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="42" y1="40" x2="46" y2="40" stroke="var(--color-green)" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <p className="font-sans text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
            No implementation plans yet.
          </p>
          <p className="font-sans text-sm text-center max-w-sm" style={{ color: 'var(--color-graphite)' }}>
            Open a paper and generate one.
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
          {plans.map((plan) => {
            const paper = papers.find((p) => p.id === plan.paperId);
            const completedSteps = plan.steps.filter((s) => s.completed).length;
            const totalSteps = plan.steps.length;
            const progressPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

            return (
              <div
                key={plan.id}
                className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 rounded-lg border transition-colors duration-150"
                style={{
                  borderColor: 'var(--color-sand)',
                  backgroundColor: 'var(--color-bg-secondary)',
                }}
              >
                <div className="flex-1 min-w-0 flex flex-col gap-2">
                  <h2
                    className="font-serif font-semibold text-base leading-snug truncate"
                    style={{ color: 'var(--color-ink)' }}
                  >
                    {plan.title}
                  </h2>

                  {paper && (
                    <p className="font-sans text-xs truncate" style={{ color: 'var(--color-graphite)' }}>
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
                    Created {new Date(plan.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>

                  <div className="flex items-center gap-3">
                    <div className="flex-1 max-w-xs">
                      <Progress value={progressPct} />
                    </div>
                    <span className="font-mono text-xs shrink-0" style={{ color: 'var(--color-graphite)' }}>
                      {completedSteps}/{totalSteps} steps
                    </span>
                  </div>
                </div>

                <Link
                  href={`/workspace/implementation/${plan.id}`}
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
