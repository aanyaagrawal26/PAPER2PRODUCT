'use client';

import { useState, useEffect } from 'react';
import { useStore } from '@/store';
import { PageTransition } from '@/components/features/PageTransition';
import type { ResearchPaper, ImplementationPlan, Experiment, ResearchReport } from '@/types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function downloadJson(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function buildReport(
  paper: ResearchPaper,
  plans: ImplementationPlan[],
  experiments: Experiment[]
): ResearchReport {
  return {
    id: `report-${paper.id}-${Date.now()}`,
    paperId: paper.id,
    title: `Research Report: ${paper.title}`,
    generatedAt: new Date().toISOString(),
    paper,
    implementationPlan: plans.find((pl) => pl.paperId === paper.id),
    experiments: experiments.filter((e) => e.paperId === paper.id),
  };
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div
      className="flex flex-col items-center gap-4 py-20 rounded-lg border"
      style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
    >
      <svg width="48" height="52" viewBox="0 0 48 52" fill="none" aria-hidden="true">
        <rect x="4" y="2" width="30" height="40" rx="2" stroke="var(--color-warm-grey)" strokeWidth="1.5" fill="var(--color-mono-bg)" />
        <line x1="10" y1="12" x2="28" y2="12" stroke="var(--color-sand)" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="10" y1="18" x2="28" y2="18" stroke="var(--color-sand)" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="10" y1="24" x2="20" y2="24" stroke="var(--color-sand)" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="36" cy="40" r="10" fill="var(--color-green-light)" stroke="var(--color-green)" strokeWidth="1.5" />
        <line x1="32" y1="40" x2="40" y2="40" stroke="var(--color-green)" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="36" y1="36" x2="36" y2="44" stroke="var(--color-green)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <p className="font-sans text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
        No reports yet.
      </p>
      <p className="font-sans text-sm text-center max-w-sm" style={{ color: 'var(--color-graphite)' }}>
        Open a paper to generate a report.
      </p>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ReportsPage() {
  const papers = useStore((s) => s.papers);
  const experiments = useStore((s) => s.experiments);
  const plans = useStore((s) => s.implementationPlans);
  const [today, setToday] = useState('');

  useEffect(() => {
    setToday(
      new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    );
  }, []);

  // A report exists for papers that have at least one experiment
  const reportablePapers = papers.filter((p) =>
    experiments.some((e) => e.paperId === p.id)
  );

  function handleExport(paperId: string) {
    const paper = papers.find((p) => p.id === paperId);
    if (!paper) return;
    const report = buildReport(paper, plans, experiments);
    const safeName = paper.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
    downloadJson(report, `${safeName}-report.json`);
  }

  function handleGenerateAll() {
    papers.forEach((paper) => {
      const report = buildReport(paper, plans, experiments);
      const safeName = paper.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
      downloadJson(report, `${safeName}-report.json`);
    });
  }

  return (
    <PageTransition className="min-h-full">
      <div
        className="min-h-full p-6 md:p-10 flex flex-col gap-8"
        style={{ backgroundColor: 'var(--color-bg)' }}
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end gap-4 justify-between">
          <div>
            <h1
              className="font-serif font-black leading-tight"
              style={{ fontSize: 'clamp(1.8rem, 4vw, 2.4rem)', color: 'var(--color-ink)' }}
            >
              Research Reports
            </h1>
            <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
              Downloadable JSON reports for each paper with experiments.
            </p>
          </div>

          {papers.length > 0 && (
            <button
              onClick={handleGenerateAll}
              className="font-sans text-sm font-medium px-4 py-2 rounded border shrink-0 transition-colors duration-150"
              style={{
                borderColor: 'var(--color-green)',
                color: 'var(--color-green)',
                backgroundColor: 'transparent',
              }}
            >
              Generate All Reports
            </button>
          )}
        </div>

        {/* List */}
        {reportablePapers.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="flex flex-col gap-3">
            {reportablePapers.map((paper) => {
              const paperExperiments = experiments.filter((e) => e.paperId === paper.id);
              const paperPlans = plans.filter((pl) => pl.paperId === paper.id);
              const algoCount = paper.algorithms.length;

              return (
                <div
                  key={paper.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 rounded-lg border"
                  style={{
                    borderColor: 'var(--color-sand)',
                    backgroundColor: 'var(--color-bg-secondary)',
                  }}
                >
                  <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                    <h2
                      className="font-serif font-semibold text-base leading-snug"
                      style={{ color: 'var(--color-ink)' }}
                    >
                      {paper.title}
                    </h2>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-[10px]" style={{ color: 'var(--color-warm-grey)' }}>
                        Generated {today}
                      </span>
                      <span className="font-mono text-[10px]" style={{ color: 'var(--color-graphite)' }}>
                        {algoCount} algorithm{algoCount !== 1 ? 's' : ''}
                      </span>
                      <span className="font-mono text-[10px]" style={{ color: 'var(--color-graphite)' }}>
                        {paperExperiments.length} experiment{paperExperiments.length !== 1 ? 's' : ''}
                      </span>
                      {paperPlans.length > 0 && (
                        <span className="font-mono text-[10px]" style={{ color: 'var(--color-sage)' }}>
                          {paperPlans.length} plan{paperPlans.length !== 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleExport(paper.id)}
                    className="font-sans text-sm font-medium px-4 py-2 rounded border shrink-0 transition-colors duration-150"
                    style={{
                      borderColor: 'var(--color-green)',
                      color: 'var(--color-green)',
                      backgroundColor: 'transparent',
                    }}
                  >
                    Export JSON
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
