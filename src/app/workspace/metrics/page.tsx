'use client';

import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RTooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import Link from 'next/link';
import { useStore } from '@/store';
import { PageTransition } from '@/components/features/PageTransition';
import type { ResearchPaper, Metric } from '@/types';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.05, duration: 0.3, ease: 'easeOut' as const },
  }),
};

interface ComparisonRow {
  metricId: string;
  name: string;
  unit: string;
  reported: string;
  reproduced: string | null;
  isDemo: boolean;
}

/** Pair paper-reported metrics with reproduced values from experiments or stored fields. */
function buildRows(paper: ResearchPaper, reproducedByName: Map<string, Metric>): ComparisonRow[] {
  return paper.metrics.map((m) => {
    const fromExperiment = reproducedByName.get(m.name);
    const reproduced = fromExperiment?.value ?? m.reproducedValue ?? null;
    const isDemo = fromExperiment ? fromExperiment.isDemo || m.isDemo : m.isDemo;
    return {
      metricId: m.id,
      name: m.name,
      unit: m.unit,
      reported: m.value,
      reproduced,
      isDemo,
    };
  });
}

export default function MetricsComparisonPage() {
  const papers = useStore((s) => s.papers);
  const experiments = useStore((s) => s.experiments);

  const papersWithMetrics = papers.filter((p) => p.metrics.length > 0);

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
            Metrics Comparison
          </h1>
          <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
            Paper-reported results next to reproduced measurements, paper by paper.
          </p>
        </motion.div>

        {/* Integrity notice */}
        <motion.div
          custom={1}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="border rounded-sm px-4 py-3"
          style={{ borderColor: '#d4b96b', backgroundColor: '#f5e9c8' }}
        >
          <p className="font-sans text-xs leading-relaxed" style={{ color: '#8a6200' }}>
            Values labelled <span className="font-mono">(paper-reported)</span> come from heuristic
            extraction of the paper text. Reproduced values come from recorded experiment runs, and any
            entry flagged <span className="font-mono">DEMO</span> is illustrative sample data — not an
            executed result.
          </p>
        </motion.div>

        {papersWithMetrics.length === 0 ? (
          <div
            className="flex flex-col items-center gap-4 py-16 border rounded-sm"
            style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
          >
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <line x1="4" y1="40" x2="44" y2="40" stroke="var(--color-warm-grey)" strokeWidth="1.5" strokeLinecap="round" />
              <polyline points="4,32 14,22 24,28 34,16 44,18" stroke="var(--color-warm-grey)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p className="font-sans text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
              No metrics yet.
            </p>
            <p className="font-sans text-sm text-center max-w-sm" style={{ color: 'var(--color-graphite)' }}>
              Metrics appear once uploaded papers contain reported evaluation results.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {papersWithMetrics.map((paper, pi) => {
              // Reproduced metrics recorded for this paper's experiments, keyed by name
              const reproducedByName = new Map<string, Metric>();
              experiments
                .filter((e) => e.paperId === paper.id)
                .forEach((e) => {
                  e.reproducedMetrics.forEach((m) => reproducedByName.set(m.name, m));
                });

              const rows = buildRows(paper, reproducedByName);

              const chartData = rows
                .filter((r) => r.reproduced !== null)
                .map((r) => ({
                  name: r.name,
                  reported: parseFloat(r.reported),
                  reproduced: parseFloat(r.reproduced ?? ''),
                }))
                .filter((d) => !Number.isNaN(d.reported) && !Number.isNaN(d.reproduced));

              return (
                <motion.section
                  key={paper.id}
                  custom={pi + 2}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  className="flex flex-col gap-4"
                >
                  {/* Paper header */}
                  <div className="flex items-baseline justify-between gap-4 border-b pb-2" style={{ borderColor: 'var(--color-sand)' }}>
                    <h2 className="font-serif font-semibold text-lg leading-snug" style={{ color: 'var(--color-ink)' }}>
                      {paper.title}
                    </h2>
                    <Link
                      href={`/workspace/papers/${paper.id}`}
                      className="font-sans text-xs font-medium shrink-0"
                      style={{ color: 'var(--color-green)' }}
                    >
                      Open paper →
                    </Link>
                  </div>

                  {/* Comparison table */}
                  <div className="border rounded-sm overflow-x-auto" style={{ borderColor: 'var(--color-sand)' }}>
                    <table className="w-full text-sm border-collapse min-w-[640px]">
                      <thead>
                        <tr style={{ backgroundColor: 'var(--color-bg-secondary)' }}>
                          {['Metric', 'Paper reports', 'Reproduced', 'Δ', 'Status'].map((h, i) => (
                            <th
                              key={h}
                              className={`font-mono text-[10px] tracking-widest uppercase px-4 py-3 border-b ${
                                i >= 1 && i <= 3 ? 'text-right' : 'text-left'
                              }`}
                              style={{ color: 'var(--color-warm-grey)', borderColor: 'var(--color-sand)' }}
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((row, i) => {
                          const rep = parseFloat(row.reported);
                          const rec = row.reproduced !== null ? parseFloat(row.reproduced) : NaN;
                          let deltaCell = <span style={{ color: 'var(--color-warm-grey)' }}>—</span>;
                          if (!Number.isNaN(rep) && !Number.isNaN(rec) && rep !== 0) {
                            const rel = ((rec - rep) / Math.abs(rep)) * 100;
                            const tone =
                              Math.abs(rel) <= 1
                                ? 'var(--color-green)'
                                : Math.abs(rel) > 5
                                  ? 'var(--color-vermilion)'
                                  : 'var(--color-graphite)';
                            deltaCell = (
                              <span style={{ color: tone }}>
                                {rel >= 0 ? '+' : ''}
                                {rel.toFixed(1)}%
                              </span>
                            );
                          }
                          return (
                            <tr
                              key={row.metricId}
                              style={{
                                backgroundColor: i % 2 === 0 ? 'var(--color-bg)' : 'var(--color-bg-secondary)',
                              }}
                            >
                              <td className="font-sans text-xs px-4 py-3 border-b" style={{ color: 'var(--color-graphite)', borderColor: 'var(--color-sand)' }}>
                                {row.name}
                              </td>
                              <td className="font-mono text-xs text-right px-4 py-3 border-b" style={{ color: 'var(--color-ink)', borderColor: 'var(--color-sand)' }}>
                                {row.reported}{row.unit && <span className="ml-0.5 text-[10px]">{row.unit}</span>}
                                <span className="block font-mono text-[8px]" style={{ color: 'var(--color-sage)' }}>
                                  (paper-reported)
                                </span>
                              </td>
                              <td className="font-mono text-xs text-right px-4 py-3 border-b" style={{ color: row.reproduced ? 'var(--color-green)' : 'var(--color-warm-grey)', borderColor: 'var(--color-sand)' }}>
                                {row.reproduced ? (
                                  <>
                                    {row.reproduced}{row.unit && <span className="ml-0.5 text-[10px]">{row.unit}</span>}
                                    {row.isDemo && (
                                      <span className="block font-mono text-[8px]" style={{ color: '#8a6200' }}>
                                        (demo data)
                                      </span>
                                    )}
                                  </>
                                ) : (
                                  'Not reproduced'
                                )}
                              </td>
                              <td className="font-mono text-xs text-right px-4 py-3 border-b" style={{ borderColor: 'var(--color-sand)' }}>
                                {deltaCell}
                              </td>
                              <td className="px-4 py-3 border-b" style={{ borderColor: 'var(--color-sand)' }}>
                                {row.reproduced ? (
                                  row.isDemo ? (
                                    <span
                                      className="font-mono text-[9px] px-1.5 py-0.5 rounded"
                                      style={{ backgroundColor: '#f5e9c8', color: '#8a6200' }}
                                    >
                                      DEMO
                                    </span>
                                  ) : (
                                    <span
                                      className="font-mono text-[9px] px-1.5 py-0.5 rounded"
                                      style={{ backgroundColor: 'var(--color-green-light)', color: 'var(--color-green)' }}
                                    >
                                      REPRODUCED
                                    </span>
                                  )
                                ) : (
                                  <span className="font-mono text-[9px]" style={{ color: 'var(--color-warm-grey)' }}>
                                    PENDING
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Chart */}
                  {chartData.length > 0 && (
                    <div
                      className="border rounded-sm p-4"
                      style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
                    >
                      <p className="font-mono text-[10px] tracking-widest uppercase mb-3" style={{ color: 'var(--color-warm-grey)' }}>
                        Reported vs reproduced
                      </p>
                      <div style={{ width: '100%', height: 240 }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={chartData} margin={{ top: 4, right: 12, bottom: 4, left: 0 }}>
                            <CartesianGrid stroke="#DDD5C8" strokeDasharray="3 3" vertical={false} />
                            <XAxis
                              dataKey="name"
                              tick={{ fill: '#5C5750', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                              stroke="#B8B2A8"
                            />
                            <YAxis
                              tick={{ fill: '#5C5750', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                              stroke="#B8B2A8"
                            />
                            <RTooltip
                              contentStyle={{
                                backgroundColor: '#EEE9DF',
                                border: '1px solid #DDD5C8',
                                borderRadius: 2,
                                fontFamily: 'JetBrains Mono, monospace',
                                fontSize: 11,
                              }}
                            />
                            <Legend
                              wrapperStyle={{
                                fontFamily: 'JetBrains Mono, monospace',
                                fontSize: 10,
                                color: '#5C5750',
                              }}
                            />
                            <Bar dataKey="reported" name="Paper reports" fill="#3D6B4F" radius={[2, 2, 0, 0]} />
                            <Bar dataKey="reproduced" name="Reproduced" fill="#8FA896" radius={[2, 2, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  )}
                </motion.section>
              );
            })}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
