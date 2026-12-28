'use client';

import { useStore } from '@/store';
import { PageTransition } from '@/components/features/PageTransition';

export default function MetricsComparisonPage() {
  const papers = useStore((s) => s.papers);

  // Flatten all metrics across all papers
  const rows = papers.flatMap((paper) =>
    paper.metrics.map((metric) => ({
      paperId: paper.id,
      paperTitle: paper.title,
      metricId: metric.id,
      metricName: metric.name,
      paperValue: metric.value,
      unit: metric.unit,
      reproducedValue: metric.reproducedValue ?? null,
      isDemo: metric.isDemo,
    }))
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
            Metrics Comparison
          </h1>
          <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
            Paper-reported vs. reproduced values across all papers.
          </p>
        </div>

        {rows.length === 0 ? (
          <div
            className="flex flex-col items-center gap-4 py-20 rounded-lg border"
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
              Metrics will appear here once you upload papers with reported evaluation results.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border" style={{ borderColor: 'var(--color-sand)' }}>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr style={{ backgroundColor: 'var(--color-bg-secondary)' }}>
                  <th
                    className="text-left font-mono text-[10px] tracking-widest uppercase px-4 py-3 border-b"
                    style={{ color: 'var(--color-warm-grey)', borderColor: 'var(--color-sand)' }}
                  >
                    Paper
                  </th>
                  <th
                    className="text-left font-mono text-[10px] tracking-widest uppercase px-4 py-3 border-b"
                    style={{ color: 'var(--color-warm-grey)', borderColor: 'var(--color-sand)' }}
                  >
                    Metric
                  </th>
                  <th
                    className="text-right font-mono text-[10px] tracking-widest uppercase px-4 py-3 border-b"
                    style={{ color: 'var(--color-warm-grey)', borderColor: 'var(--color-sand)' }}
                  >
                    Paper Value
                  </th>
                  <th
                    className="text-right font-mono text-[10px] tracking-widest uppercase px-4 py-3 border-b"
                    style={{ color: 'var(--color-warm-grey)', borderColor: 'var(--color-sand)' }}
                  >
                    Reproduced
                  </th>
                  <th
                    className="text-center font-mono text-[10px] tracking-widest uppercase px-4 py-3 border-b"
                    style={{ color: 'var(--color-warm-grey)', borderColor: 'var(--color-sand)' }}
                  >
                    Demo
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr
                    key={row.metricId}
                    style={{
                      backgroundColor: i % 2 === 0 ? 'var(--color-bg)' : 'var(--color-bg-secondary)',
                    }}
                  >
                    <td
                      className="font-serif text-xs px-4 py-3 border-b max-w-[200px]"
                      style={{ color: 'var(--color-ink)', borderColor: 'var(--color-sand)' }}
                    >
                      <span className="line-clamp-1">{row.paperTitle}</span>
                    </td>
                    <td
                      className="font-sans text-xs px-4 py-3 border-b"
                      style={{ color: 'var(--color-graphite)', borderColor: 'var(--color-sand)' }}
                    >
                      {row.metricName}
                    </td>
                    <td
                      className="font-mono text-xs text-right px-4 py-3 border-b"
                      style={{ color: 'var(--color-ink)', borderColor: 'var(--color-sand)' }}
                    >
                      {row.paperValue}{row.unit ? ` ${row.unit}` : ''}
                    </td>
                    <td
                      className="font-mono text-xs text-right px-4 py-3 border-b"
                      style={{
                        color: row.reproducedValue ? 'var(--color-green)' : 'var(--color-warm-grey)',
                        borderColor: 'var(--color-sand)',
                      }}
                    >
                      {row.reproducedValue ? `${row.reproducedValue}${row.unit ? ` ${row.unit}` : ''}` : '—'}
                    </td>
                    <td
                      className="text-center px-4 py-3 border-b"
                      style={{ borderColor: 'var(--color-sand)' }}
                    >
                      {row.isDemo ? (
                        <span
                          className="font-mono text-[9px] px-1.5 py-0.5 rounded"
                          style={{
                            backgroundColor: '#fef3cd',
                            color: '#856404',
                          }}
                        >
                          DEMO
                        </span>
                      ) : (
                        <span className="font-mono text-[10px]" style={{ color: 'var(--color-warm-grey)' }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Demo disclaimer */}
        {rows.some((r) => r.isDemo) && (
          <p className="font-sans text-xs" style={{ color: 'var(--color-warm-grey)' }}>
            Rows marked <span className="font-mono">DEMO</span> contain illustrative reproduced values for demonstration purposes only. They do not represent actual experimental results.
          </p>
        )}
      </div>
    </PageTransition>
  );
}
