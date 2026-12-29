'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useStore } from '@/store';
import { PageTransition } from '@/components/features/PageTransition';
import { Progress } from '@/components/ui/Progress';
import { generatePythonScaffold, generateTests } from '@/lib/codeGenerator';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.04, duration: 0.3, ease: 'easeOut' as const },
  }),
};

function downloadText(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function CodeTestsPage() {
  const plans = useStore((s) => s.implementationPlans);
  const papers = useStore((s) => s.papers);

  const totalSteps = plans.reduce((acc, p) => acc + p.steps.length, 0);
  const completedSteps = plans.reduce(
    (acc, p) => acc + p.steps.filter((s) => s.completed).length,
    0
  );
  const completionPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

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
            Code &amp; Tests
          </h1>
          <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
            Generated scaffolds and test stubs for every implementation plan. Download, complete the
            TODOs, and run locally.
          </p>
          <p className="font-mono text-[10px] mt-0.5" style={{ color: 'var(--color-warm-grey)' }}>
            Scaffolds are auto-generated from heuristic extraction — they are not executable until completed.
          </p>
        </motion.div>

        {plans.length === 0 ? (
          <div
            className="flex flex-col items-center gap-4 py-16 border rounded-sm"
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
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Plans list (left, wider) */}
            <motion.div
              custom={1}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="xl:col-span-2 flex flex-col gap-3"
            >
              {plans.map((plan) => {
                const paper = papers.find((p) => p.id === plan.paperId);
                const done = plan.steps.filter((s) => s.completed).length;
                const pct = plan.steps.length > 0 ? Math.round((done / plan.steps.length) * 100) : 0;
                const algorithmCount = paper ? paper.algorithms.length : 0;

                return (
                  <article
                    key={plan.id}
                    className="border rounded-sm p-5 flex flex-col gap-3"
                    style={{
                      borderColor: 'var(--color-sand)',
                      backgroundColor: 'var(--color-bg-secondary)',
                    }}
                  >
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
                      </div>
                      <Link
                        href={`/workspace/implementation/${plan.id}`}
                        className="font-sans text-xs font-medium px-3 py-1.5 rounded border shrink-0 transition-colors duration-150"
                        style={{ borderColor: 'var(--color-green)', color: 'var(--color-green)' }}
                      >
                        Open Lab →
                      </Link>
                    </div>

                    <Progress value={pct} label="Step completion" showPercentage />

                    {/* File explorer strip */}
                    <div
                      className="flex items-center gap-2 border rounded-sm px-3 py-2"
                      style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-mono-bg)' }}
                    >
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M1.5 3.5h4l1.5 2h7.5v7h-13z" stroke="var(--color-graphite)" strokeWidth="1.2" />
                      </svg>
                      <code className="font-mono text-[10px] truncate" style={{ color: 'var(--color-ink)' }}>
                        scaffold_{plan.paperId}.py
                      </code>
                      <span className="font-mono text-[9px] ml-auto shrink-0" style={{ color: 'var(--color-warm-grey)' }}>
                        {algorithmCount} stub method{algorithmCount !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </article>
                );
              })}
            </motion.div>

            {/* Right column: stats, generated files, test status */}
            <motion.div
              custom={2}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="flex flex-col gap-4"
            >
              {/* Quick stats */}
              <section
                className="border rounded-sm flex flex-col"
                style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
              >
                <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--color-sand)' }}>
                  <h2 className="font-serif font-semibold text-sm" style={{ color: 'var(--color-ink)' }}>
                    Engineering Stats
                  </h2>
                </div>
                <div className="p-4 flex flex-col gap-3">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="font-mono text-lg" style={{ color: 'var(--color-green)' }}>{plans.length}</p>
                      <p className="font-sans text-[9px] uppercase tracking-wide" style={{ color: 'var(--color-graphite)' }}>Plans</p>
                    </div>
                    <div>
                      <p className="font-mono text-lg" style={{ color: 'var(--color-green)' }}>{totalSteps}</p>
                      <p className="font-sans text-[9px] uppercase tracking-wide" style={{ color: 'var(--color-graphite)' }}>Steps</p>
                    </div>
                    <div>
                      <p className="font-mono text-lg" style={{ color: 'var(--color-green)' }}>{completedSteps}</p>
                      <p className="font-sans text-[9px] uppercase tracking-wide" style={{ color: 'var(--color-graphite)' }}>Done</p>
                    </div>
                  </div>
                  <Progress value={completionPct} label="Overall completion" showPercentage />
                </div>
              </section>

              {/* Generated files */}
              <section
                className="border rounded-sm flex flex-col"
                style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
              >
                <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--color-sand)' }}>
                  <h2 className="font-serif font-semibold text-sm" style={{ color: 'var(--color-ink)' }}>
                    Generated Files
                  </h2>
                </div>
                <div className="p-4 flex flex-col gap-3">
                  {plans.flatMap((plan) => {
                    const paper = papers.find((p) => p.id === plan.paperId);
                    if (!paper) return [];
                    return (
                      <div key={plan.id} className="flex flex-col gap-1.5 pb-3 border-b last:border-b-0 last:pb-0" style={{ borderColor: 'var(--color-sand)' }}>
                        <p className="font-sans text-[11px] leading-snug line-clamp-1" style={{ color: 'var(--color-graphite)' }}>
                          {paper.title}
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              downloadText(generatePythonScaffold(paper), `scaffold_${paper.id}.py`)
                            }
                            className="flex-1 font-mono text-[10px] px-2 py-1.5 rounded-sm border transition-colors duration-150"
                            style={{ borderColor: 'var(--color-sand)', color: 'var(--color-green)', backgroundColor: 'var(--color-bg)' }}
                          >
                            ↓ scaffold.py
                          </button>
                          <button
                            onClick={() => downloadText(generateTests(paper), `tests_${paper.id}.py`)}
                            className="flex-1 font-mono text-[10px] px-2 py-1.5 rounded-sm border transition-colors duration-150"
                            style={{ borderColor: 'var(--color-sand)', color: 'var(--color-green)', backgroundColor: 'var(--color-bg)' }}
                          >
                            ↓ tests.py
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Test status */}
              <section
                className="border rounded-sm flex flex-col"
                style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
              >
                <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--color-sand)' }}>
                  <h2 className="font-serif font-semibold text-sm" style={{ color: 'var(--color-ink)' }}>
                    Test Status
                  </h2>
                </div>
                <div className="p-4 flex flex-col gap-2.5">
                  {plans.map((plan) => {
                    const paper = papers.find((p) => p.id === plan.paperId);
                    const stubCount = paper
                      ? paper.algorithms.length + paper.metrics.length
                      : 0;
                    return (
                      <div key={plan.id} className="flex items-center justify-between gap-3">
                        <span className="font-sans text-[11px] truncate" style={{ color: 'var(--color-graphite)' }}>
                          {plan.title.replace('Implementation Plan: ', '')}
                        </span>
                        <span className="font-mono text-[10px] shrink-0" style={{ color: '#8a6200' }}>
                          {stubCount} stubs · not executed
                        </span>
                      </div>
                    );
                  })}
                  <p className="font-sans text-[10px] leading-relaxed pt-2 border-t" style={{ borderColor: 'var(--color-sand)', color: 'var(--color-warm-grey)' }}>
                    Tests are pytest stubs that skip until implemented. Download and run them locally —
                    this workspace does not execute Python.
                  </p>
                </div>
              </section>
            </motion.div>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
