'use client';

import Link from 'next/link';
import { useStore } from '@/store';
import { Progress } from '@/components/ui/Progress';
import { PageTransition } from '@/components/features/PageTransition';

export default function CodeTestsPage() {
  const plans = useStore((s) => s.implementationPlans);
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
            Code &amp; Tests
          </h1>
          <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
            Generated implementation plans, scaffolds, and test suites.
          </p>
        </div>

        {plans.length === 0 ? (
          <div
            className="flex flex-col items-center gap-4 py-20 rounded-lg border"
            style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
          >
            <svg width="48" height="52" viewBox="0 0 48 52" fill="none" aria-hidden="true">
              <polyline points="12,16 4,24 12,32" stroke="var(--color-warm-grey)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <polyline points="36,16 44,24 36,32" stroke="var(--color-warm-grey)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="27" y1="10" x2="21" y2="38" stroke="var(--color-warm-grey)" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <p className="font-sans text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
              No code generated yet.
            </p>
            <p className="font-sans text-sm text-center max-w-sm" style={{ color: 'var(--color-graphite)' }}>
              Open a paper and generate an implementation plan to see code here.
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
            {plans.map((plan) => {
              const paper = papers.find((p) => p.id === plan.paperId);
              const completedSteps = plan.steps.filter((s) => s.completed).length;
              const totalSteps = plan.steps.length;
              const progressPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

              return (
                <div
                  key={plan.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 rounded-lg border"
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
                    style={{ borderColor: 'var(--color-green)', color: 'var(--color-green)' }}
                  >
                    Open Lab →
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
