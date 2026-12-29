'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useStore } from '@/store';
import { PageTransition } from '@/components/features/PageTransition';
import type {
  ResearchPaper,
  ImplementationPlan,
  Experiment,
  ResearchReport,
} from '@/types';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.04, duration: 0.3, ease: 'easeOut' as const },
  }),
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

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

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function ReportsPage() {
  const papers = useStore((s) => s.papers);
  const experiments = useStore((s) => s.experiments);
  const plans = useStore((s) => s.implementationPlans);

  const [today, setToday] = useState('');
  const [lastExported, setLastExported] = useState<string | null>(null);

  useEffect(() => {
    setToday(
      new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    );
  }, []);

  function handleExport(paperId: string) {
    const paper = papers.find((p) => p.id === paperId);
    if (!paper) return;
    const report = buildReport(paper, plans, experiments);
    const safeName = paper.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
    downloadJson(report, `${safeName}-report.json`);
    setLastExported(paper.id);
  }

  function handleGenerateAll() {
    papers.forEach((paper, i) => {
      const report = buildReport(paper, plans, experiments);
      const safeName = paper.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
      // Stagger downloads slightly so browsers don't drop concurrent saves
      window.setTimeout(() => downloadJson(report, `${safeName}-report.json`), i * 250);
    });
    setLastExported('all');
  }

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
              Research Reports
            </h1>
            <p className="font-sans text-sm mt-1" style={{ color: 'var(--color-graphite)' }}>
              Structured, exportable summaries of every paper and its reproducibility trail.
            </p>
            <p className="font-mono text-[10px] mt-0.5" style={{ color: 'var(--color-warm-grey)' }}>
              {papers.length} report{papers.length !== 1 ? 's' : ''} available · export as JSON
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
              Export All Reports
            </button>
          )}
        </motion.div>

        {lastExported && (
          <p className="font-mono text-[10px]" style={{ color: 'var(--color-green)' }}>
            ✓ Report export triggered{lastExported === 'all' ? ' for all papers' : ''}.
          </p>
        )}

        {/* Library */}
        {papers.length === 0 ? (
          <div
            className="flex flex-col items-center gap-4 py-16 border rounded-sm"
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
              Upload a paper to create its first report.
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
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
            {papers.map((paper, i) => {
              const paperExperiments = experiments.filter((e) => e.paperId === paper.id);
              const paperPlans = plans.filter((pl) => pl.paperId === paper.id);
              const plan = paperPlans[0];
              const completedSteps = plan
                ? plan.steps.filter((s) => s.completed).length
                : 0;

              return (
                <motion.article
                  key={paper.id}
                  custom={i + 1}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  className="border rounded-sm p-5 flex flex-col gap-3"
                  style={{
                    borderColor: 'var(--color-sand)',
                    backgroundColor: 'var(--color-bg-secondary)',
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-serif font-semibold text-base leading-snug line-clamp-2" style={{ color: 'var(--color-ink)' }}>
                        Research Report: {paper.title}
                      </h2>
                      <p className="font-sans text-xs truncate mt-1" style={{ color: 'var(--color-graphite)' }}>
                        Reference:{' '}
                        <Link
                          href={`/workspace/papers/${paper.id}`}
                          className="underline underline-offset-2"
                          style={{ color: 'var(--color-green)' }}
                        >
                          {paper.authors.length > 0 ? `${paper.authors[0]} et al., ${paper.year}` : paper.title}
                        </Link>
                      </p>
                    </div>
                    <span className="font-mono text-[9px] shrink-0 pt-0.5" style={{ color: 'var(--color-warm-grey)' }}>
                      Generated {today}
                    </span>
                  </div>

                  {/* Contents preview */}
                  <div
                    className="border rounded-sm px-3 py-2.5 flex flex-col gap-1"
                    style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-mono-bg)' }}
                  >
                    <p className="font-mono text-[9px] uppercase tracking-widest mb-1" style={{ color: 'var(--color-warm-grey)' }}>
                      Report contents
                    </p>
                    {[
                      'Abstract & methodology',
                      `Algorithms (${paper.algorithms.length})`,
                      `Datasets (${paper.datasets.length})`,
                      `Metrics (${paper.metrics.length})`,
                      plan
                        ? `Implementation status (${completedSteps}/${plan.steps.length} steps)`
                        : 'Implementation status (no plan yet)',
                      `Experiments (${paperExperiments.length})`,
                    ].map((line) => (
                      <p key={line} className="font-mono text-[10px]" style={{ color: 'var(--color-graphite)' }}>
                        · {line}
                      </p>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 mt-auto">
                    <button
                      onClick={() => handleExport(paper.id)}
                      className="flex-1 font-sans text-xs font-medium px-3 py-2 rounded border transition-colors duration-150"
                      style={{ borderColor: 'var(--color-green)', color: 'var(--color-green)' }}
                    >
                      Export JSON
                    </button>
                    <Link
                      href={`/workspace/papers/${paper.id}`}
                      className="flex-1 font-sans text-xs font-medium px-3 py-2 rounded border text-center transition-colors duration-150"
                      style={{ borderColor: 'var(--color-sand)', color: 'var(--color-graphite)' }}
                    >
                      View source paper
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        <p className="font-sans text-xs" style={{ color: 'var(--color-warm-grey)' }}>
          Exports contain the full paper record, its implementation plan (if any), and all recorded
          experiments — including their demo-data flags — so nothing ambiguous leaves your workspace.
        </p>
      </div>
    </PageTransition>
  );
}
