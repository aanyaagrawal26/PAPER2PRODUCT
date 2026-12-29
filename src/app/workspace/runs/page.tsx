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

/** Δ between reported and reproduced values, as a signed percentage-point string. */
function deltaLabel(reported: string, reproduced: string): { text: string; tone: 'green' | 'graphite' | 'vermilion' } {
  const r = parseFloat(reported);
  const p = parseFloat(reproduced);
  if (Number.isNaN(r) || Number.isNaN(p) || r === 0) return { text: '—', tone: 'graphite' };
  const rel = ((p - r) / Math.abs(r)) * 100;
  const text = `${rel >= 0 ? '+' : ''}${rel.toFixed(1)}%`;
  const abs = Math.abs(rel);
  if (abs <= 1) return { text, tone: 'green' };
  if (abs > 5) return { text, tone: 'vermilion' };
  return { text, tone: 'graphite' };
}

export default function ReproductionRunsPage() {
  const experiments = useStore((s) => s.experiments);
  const papers = useStore((s) => s.papers);

  const runs = experiments.filter(
    (e) => e.reportedMetrics.length > 0 && e.reproducedMetrics.length > 0
  );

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
            Reproduction Runs
          </h1>
          <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
            Validation history: reported results, reproduced measurements, and environments.
          </p>
          <p className="font-mono text-[10px] mt-0.5" style={{ color: 'var(--color-warm-grey)' }}>
            {runs.length} run{runs.length !== 1 ? 's' : ''} with comparable metrics
          </p>
        </motion.div>

        {runs.length === 0 ? (
          <div
            className="flex flex-col items-center gap-4 py-16 border rounded-sm"
            style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
          >
            <svg width="48" height="52" viewBox="0 0 48 52" fill="none" aria-hidden="true">
              <circle cx="24" cy="24" r="18" stroke="var(--color-warm-grey)" strokeWidth="1.5" fill="var(--color-mono-bg)" />
              <polyline points="18,16 30,24 18,32" fill="var(--color-sage)" stroke="var(--color-sage)" strokeWidth="1" strokeLinejoin="round" />
            </svg>
            <p className="font-sans text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
              No reproduction runs with metric data yet.
            </p>
            <p className="font-sans text-sm text-center max-w-sm" style={{ color: 'var(--color-graphite)' }}>
              Once an experiment records both reported and reproduced metrics, it appears here with
              its validation status.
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
          <div className="border rounded-sm overflow-x-auto" style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}>
            <table className="w-full text-sm border-collapse min-w-[820px]">
              <thead>
                <tr>
                  {['Run', 'Paper', 'Status', 'Metric', 'Reported', 'Reproduced', 'Δ', 'Environment', ''].map(
                    (h, i) => (
                      <th
                        key={`${h}-${i}`}
                        className={`font-mono text-[10px] tracking-widest uppercase px-4 py-3 border-b ${
                          h === 'Reported' || h === 'Reproduced' || h === 'Δ' ? 'text-right' : 'text-left'
                        }`}
                        style={{ color: 'var(--color-warm-grey)', borderColor: 'var(--color-sand)' }}
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {runs.flatMap((exp) => {
                  const paper = papers.find((p) => p.id === exp.paperId);
                  // Pair each reproduced metric with the matching reported one by name.
                  const rows = exp.reproducedMetrics.map((rep) => {
                    const reported =
                      exp.reportedMetrics.find((m) => m.name === rep.name) ?? exp.reportedMetrics[0];
                    return { exp, paper, rep, reported };
                  });
                  return rows.map((row, idx) => {
                    const delta = deltaLabel(row.reported.value, row.rep.value);
                    const deltaColor =
                      delta.tone === 'green'
                        ? 'var(--color-green)'
                        : delta.tone === 'vermilion'
                          ? 'var(--color-vermilion)'
                          : 'var(--color-graphite)';
                    return (
                      <motion.tr
                        key={row.rep.id}
                        custom={idx}
                        variants={fadeUp}
                        initial="hidden"
                        animate="visible"
                      >
                        <td className="font-serif text-xs px-4 py-3 border-b max-w-[220px]" style={{ color: 'var(--color-ink)', borderColor: 'var(--color-sand)' }}>
                          <span className="line-clamp-1">{idx === 0 ? row.exp.name : ''}</span>
                        </td>
                        <td className="font-sans text-xs px-4 py-3 border-b max-w-[200px]" style={{ color: 'var(--color-graphite)', borderColor: 'var(--color-sand)' }}>
                          {row.paper ? (
                            <Link
                              href={`/workspace/papers/${row.paper.id}`}
                              className="underline underline-offset-2 line-clamp-1"
                              style={{ color: 'var(--color-green)' }}
                            >
                              {row.paper.title}
                            </Link>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="px-4 py-3 border-b" style={{ borderColor: 'var(--color-sand)' }}>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <Badge variant={statusVariant(row.exp.status)}>
                              {row.exp.status.charAt(0).toUpperCase() + row.exp.status.slice(1)}
                            </Badge>
                            {row.rep.isDemo && <Badge variant="warning">Demo</Badge>}
                          </div>
                        </td>
                        <td className="font-sans text-xs px-4 py-3 border-b" style={{ color: 'var(--color-ink)', borderColor: 'var(--color-sand)' }}>
                          {row.rep.name}
                        </td>
                        <td className="font-mono text-xs text-right px-4 py-3 border-b" style={{ color: 'var(--color-ink)', borderColor: 'var(--color-sand)' }}>
                          {row.reported.value}{row.reported.unit}
                        </td>
                        <td className="font-mono text-xs text-right px-4 py-3 border-b" style={{ color: 'var(--color-green)', borderColor: 'var(--color-sand)' }}>
                          {row.rep.value}{row.rep.unit}
                        </td>
                        <td className="font-mono text-xs text-right px-4 py-3 border-b" style={{ color: deltaColor, borderColor: 'var(--color-sand)' }}>
                          {delta.text}
                        </td>
                        <td className="font-mono text-[10px] px-4 py-3 border-b max-w-[180px]" style={{ color: 'var(--color-warm-grey)', borderColor: 'var(--color-sand)' }}>
                          {row.exp.config.environment}
                        </td>
                        <td className="px-4 py-3 border-b" style={{ borderColor: 'var(--color-sand)' }}>
                          {idx === 0 && (
                            <Link
                              href={`/workspace/experiments/${row.exp.id}`}
                              className="font-sans text-xs font-medium whitespace-nowrap"
                              style={{ color: 'var(--color-green)' }}
                            >
                              View →
                            </Link>
                          )}
                        </td>
                      </motion.tr>
                    );
                  });
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Integrity note */}
        <p className="font-sans text-xs" style={{ color: 'var(--color-warm-grey)' }}>
          Values flagged <span className="font-mono">Demo</span> are illustrative sample data. They do not
          represent executed reproduction results. Δ is the relative difference between the reported
          and reproduced value.
        </p>
      </div>
    </PageTransition>
  );
}
