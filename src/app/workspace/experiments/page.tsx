'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useStore } from '@/store';
import { PageTransition } from '@/components/features/PageTransition';
import { Badge } from '@/components/ui/Badge';
import type { Experiment } from '@/types';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.04, duration: 0.3, ease: 'easeOut' as const },
  }),
};

function statusVariant(
  status: Experiment['status']
): 'default' | 'success' | 'warning' | 'error' {
  if (status === 'completed') return 'success';
  if (status === 'running' || status === 'pending') return 'warning';
  if (status === 'failed') return 'error';
  return 'default';
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ExperimentsListPage() {
  const experiments = useStore((s) => s.experiments);
  const papers = useStore((s) => s.papers);

  const completedCount = experiments.filter((e) => e.status === 'completed').length;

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
            Experiments
          </h1>
          <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
            Reproducibility runs comparing your implementations against paper-reported results.
          </p>
          <p className="font-mono text-[10px] mt-0.5" style={{ color: 'var(--color-warm-grey)' }}>
            {experiments.length} experiment{experiments.length !== 1 ? 's' : ''} ·{' '}
            {completedCount} completed ·{' '}
            {experiments.filter((e) => e.reproducedMetrics.some((m) => m.isDemo)).length} with demo values
          </p>
        </motion.div>

        {experiments.length === 0 ? (
          <div
            className="flex flex-col items-center gap-4 py-16 border rounded-sm"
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
              Generate an implementation plan from a paper, then log a reproduction run with your
              measured metrics.
            </p>
            <Link
              href="/workspace/implementation"
              className="font-sans text-sm font-medium px-4 py-2 rounded border transition-colors duration-150"
              style={{ borderColor: 'var(--color-green)', color: 'var(--color-green)' }}
            >
              Go to Implementation Plans →
            </Link>
          </div>
        ) : (
          <div className="border rounded-sm" style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}>
            {experiments.map((exp, i) => {
              const paper = papers.find((p) => p.id === exp.paperId);
              const hasDemo = exp.reproducedMetrics.some((m) => m.isDemo);
              return (
                <motion.article
                  key={exp.id}
                  custom={i + 1}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  className="flex flex-col lg:flex-row lg:items-center gap-4 px-5 py-4 border-b last:border-b-0"
                  style={{ borderColor: 'var(--color-sand)' }}
                >
                  {/* Identity */}
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-serif font-semibold text-base leading-snug truncate" style={{ color: 'var(--color-ink)' }}>
                        {exp.name}
                      </h2>
                      <Badge variant={statusVariant(exp.status)}>
                        {exp.status.charAt(0).toUpperCase() + exp.status.slice(1)}
                      </Badge>
                      {hasDemo && <Badge variant="warning">Demo data</Badge>}
                    </div>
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
                    <p className="font-mono text-[9px]" style={{ color: 'var(--color-warm-grey)' }}>
                      Created {formatDate(exp.createdAt)} · seed={exp.config.seed} ·{' '}
                      {exp.config.datasetVersion} · {exp.config.environment}
                    </p>
                  </div>

                  {/* Metric summary */}
                  <div className="flex items-center gap-6 shrink-0">
                    {exp.reportedMetrics.slice(0, 2).map((m) => (
                      <div key={m.id} className="flex flex-col gap-0.5">
                        <span className="font-mono text-[9px] uppercase tracking-widest" style={{ color: 'var(--color-warm-grey)' }}>
                          {m.name}
                        </span>
                        <span className="font-mono text-base" style={{ color: 'var(--color-green)' }}>
                          {m.value}
                          <span className="text-[10px] font-normal">{m.unit}</span>
                        </span>
                        <span className="font-mono text-[8px]" style={{ color: 'var(--color-sage)' }}>
                          paper-reported
                        </span>
                      </div>
                    ))}
                    <Link
                      href={`/workspace/experiments/${exp.id}`}
                      className="font-sans text-sm font-medium px-4 py-2 rounded border transition-colors duration-150"
                      style={{ borderColor: 'var(--color-green)', color: 'var(--color-green)' }}
                    >
                      Open Studio →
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
