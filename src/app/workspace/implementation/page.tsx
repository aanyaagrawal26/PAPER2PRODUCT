'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useStore } from '@/store';
import { PageTransition } from '@/components/features/PageTransition';
import { Progress } from '@/components/ui/Progress';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.04, duration: 0.3, ease: 'easeOut' as const },
  }),
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ImplementationListPage() {
  const plans = useStore((s) => s.implementationPlans);
  const papers = useStore((s) => s.papers);

  return (
    <PageTransition className="min-h-full">
      <div
        className="min-h-full p-6 md:p-8 flex flex-col gap-6"
        style={{ backgroundColor: 'var(--color-bg)' }}
      >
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
              Implementation Plans
            </h1>
            <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
              Engineering workflows turning extracted algorithms into code, one step at a time.
            </p>
            <p className="font-mono text-[10px] mt-0.5" style={{ color: 'var(--color-warm-grey)' }}>
              {plans.length} plan{plans.length !== 1 ? 's' : ''} ·{' '}
              {plans.reduce((acc, p) => acc + p.steps.length, 0)} steps total ·{' '}
              {plans.reduce((acc, p) => acc + p.steps.filter((s) => s.completed).length, 0)} completed
            </p>
          </div>
          <Link
            href="/workspace/papers"
            className="font-sans text-sm font-medium px-4 py-2 rounded border shrink-0 transition-colors duration-150"
            style={{ borderColor: 'var(--color-green)', color: 'var(--color-green)' }}
          >
            Generate from a paper →
          </Link>
        </motion.div>

        {plans.length === 0 ? (
          <div
            className="flex flex-col items-center gap-4 py-16 border rounded-sm"
            style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
          >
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
              Open a paper&apos;s analysis page and choose “Generate Implementation Plan”.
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
            {plans.map((plan, i) => {
              const paper = papers.find((p) => p.id === plan.paperId);
              const completedSteps = plan.steps.filter((s) => s.completed).length;
              const totalSteps = plan.steps.length;
              const progressPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
              const sortedSteps = [...plan.steps].sort((a, b) => a.order - b.order);

              return (
                <motion.article
                  key={plan.id}
                  custom={i + 1}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  className="border rounded-sm p-5 flex flex-col lg:flex-row gap-5"
                  style={{
                    borderColor: 'var(--color-sand)',
                    backgroundColor: 'var(--color-bg-secondary)',
                  }}
                >
                  {/* Plan identity + progress */}
                  <div className="flex-1 min-w-0 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="font-serif font-semibold text-base leading-snug truncate" style={{ color: 'var(--color-ink)' }}>
                          {plan.title}
                        </h2>
                        {paper && (
                          <p className="font-sans text-xs truncate mt-0.5" style={{ color: 'var(--color-graphite)' }}>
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
                        <p className="font-mono text-[10px] mt-0.5" style={{ color: 'var(--color-warm-grey)' }}>
                          Created {formatDate(plan.createdAt)}
                        </p>
                      </div>
                      <Link
                        href={`/workspace/implementation/${plan.id}`}
                        className="font-sans text-sm font-medium px-4 py-2 rounded border shrink-0 transition-colors duration-150"
                        style={{ borderColor: 'var(--color-green)', color: 'var(--color-green)' }}
                      >
                        Open Lab →
                      </Link>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex-1 max-w-md">
                        <Progress value={progressPct} label="Step completion" showPercentage />
                      </div>
                      <span className="font-mono text-xs shrink-0" style={{ color: 'var(--color-graphite)' }}>
                        {completedSteps}/{totalSteps} steps
                      </span>
                    </div>

                    {plan.dependencies.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[9px] uppercase tracking-widest mr-1" style={{ color: 'var(--color-warm-grey)' }}>
                          Dependencies
                        </span>
                        {plan.dependencies.map((dep) => (
                          <code
                            key={dep}
                            className="font-mono text-[10px] px-2 py-0.5 rounded-sm"
                            style={{
                              backgroundColor: 'var(--color-mono-bg)',
                              border: '1px solid var(--color-sand)',
                              color: 'var(--color-ink)',
                            }}
                          >
                            {dep}
                          </code>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Step preview */}
                  <div
                    className="lg:w-80 shrink-0 border rounded-sm p-3 flex flex-col gap-1.5"
                    style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-mono-bg)' }}
                  >
                    <p className="font-mono text-[9px] uppercase tracking-widest mb-1" style={{ color: 'var(--color-warm-grey)' }}>
                      Next steps
                    </p>
                    {sortedSteps.slice(0, 4).map((step) => (
                      <div key={step.id} className="flex items-start gap-2">
                        <span
                          className="font-mono text-[9px] shrink-0 pt-0.5"
                          style={{ color: step.completed ? 'var(--color-green)' : 'var(--color-warm-grey)' }}
                        >
                          {step.completed ? '✓' : '○'}
                        </span>
                        <span
                          className="font-mono text-[10px] leading-snug truncate"
                          style={{ color: step.completed ? 'var(--color-warm-grey)' : 'var(--color-ink)' }}
                        >
                          {step.title}
                        </span>
                      </div>
                    ))}
                    {sortedSteps.length > 4 && (
                      <p className="font-mono text-[9px] mt-0.5" style={{ color: 'var(--color-sage)' }}>
                        +{sortedSteps.length - 4} more steps
                      </p>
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
