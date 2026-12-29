'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useStore } from '@/store';
import { usePaperUpload } from '@/components/features/usePaperUpload';
import { PageTransition } from '@/components/features/PageTransition';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import type { ResearchPaper, Experiment } from '@/types';

// ─── Motion ──────────────────────────────────────────────────────────────────

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.05, duration: 0.35, ease: 'easeOut' as const },
  }),
};

// ─── Small shared pieces ─────────────────────────────────────────────────────

function statusVariant(
  status: ResearchPaper['status']
): 'success' | 'warning' | 'error' | 'default' {
  if (status === 'ready') return 'success';
  if (status === 'processing') return 'warning';
  if (status === 'error') return 'error';
  return 'default';
}

function experimentStatusVariant(
  status: Experiment['status']
): 'success' | 'warning' | 'error' | 'default' {
  if (status === 'completed') return 'success';
  if (status === 'running' || status === 'pending') return 'warning';
  if (status === 'failed') return 'error';
  return 'default';
}

function PanelHeading({ title, href }: { title: string; href?: string }) {
  return (
    <div className="flex items-center justify-between px-5 py-3 border-b shrink-0">
      <h2 className="font-serif font-semibold text-base" style={{ color: 'var(--color-ink)' }}>
        {title}
      </h2>
      {href && (
        <Link
          href={href}
          className="font-sans text-xs font-medium transition-colors duration-150"
          style={{ color: 'var(--color-green)' }}
        >
          View all →
        </Link>
      )}
    </div>
  );
}

const PANEL_BODY = 'px-5 py-4 flex flex-col';

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ─── Pipeline ────────────────────────────────────────────────────────────────

interface PipelineStage {
  label: string;
  done: boolean;
}

function ResearchPipeline({ stages }: { stages: PipelineStage[] }) {
  return (
    <div className="flex items-start gap-0 overflow-x-auto pb-1">
      {stages.map((stage, i) => (
        <div key={stage.label} className="flex items-center flex-1 min-w-[110px]">
          <div className="flex flex-col items-center gap-1.5 shrink-0">
            <span
              className="w-3 h-3 rounded-full border-2"
              style={{
                borderColor: stage.done ? 'var(--color-green)' : 'var(--color-warm-grey)',
                backgroundColor: stage.done ? 'var(--color-green)' : 'transparent',
              }}
              aria-label={stage.done ? 'Stage complete' : 'Stage pending'}
            />
            <span
              className="font-mono text-[9px] tracking-wide uppercase text-center leading-tight"
              style={{ color: stage.done ? 'var(--color-graphite)' : 'var(--color-warm-grey)' }}
            >
              {stage.label}
            </span>
          </div>
          {i < stages.length - 1 && (
            <span
              className="flex-1 h-px mx-2 -translate-y-2"
              style={{ backgroundColor: stage.done ? 'var(--color-green)' : 'var(--color-sand)' }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Activity ────────────────────────────────────────────────────────────────

interface ActivityEvent {
  id: string;
  label: string;
  detail: string;
  at: string;
  tone: 'green' | 'graphite' | 'vermilion';
}

function ActivityTimeline({ events }: { events: ActivityEvent[] }) {
  if (events.length === 0) {
    return (
      <p className="font-sans text-xs py-2" style={{ color: 'var(--color-graphite)' }}>
        No activity recorded yet. Uploaded papers and generated plans will appear here.
      </p>
    );
  }
  return (
    <ol className="flex flex-col">
      {events.map((ev) => (
        <li
          key={ev.id}
          className="flex items-start gap-3 py-2.5 border-b last:border-b-0"
          style={{ borderColor: 'var(--color-sand)' }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0 mt-1.5"
            style={{
              backgroundColor:
                ev.tone === 'green'
                  ? 'var(--color-green)'
                  : ev.tone === 'vermilion'
                    ? 'var(--color-vermilion)'
                    : 'var(--color-warm-grey)',
            }}
          />
          <div className="flex-1 min-w-0">
            <p className="font-sans text-xs leading-snug" style={{ color: 'var(--color-ink)' }}>
              {ev.label}
              <span className="block truncate font-sans text-[11px]" style={{ color: 'var(--color-graphite)' }}>
                {ev.detail}
              </span>
            </p>
          </div>
          <span className="font-mono text-[9px] shrink-0 pt-0.5" style={{ color: 'var(--color-warm-grey)' }}>
            {formatDate(ev.at)}
          </span>
        </li>
      ))}
    </ol>
  );
}

// ─── Quick actions ───────────────────────────────────────────────────────────

interface QuickAction {
  label: string;
  href: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  { label: 'Upload research paper', href: '/workspace/papers' },
  { label: 'Explore knowledge graph', href: '/workspace/graph' },
  { label: 'Browse implementation plans', href: '/workspace/implementation' },
  { label: 'Review experiments', href: '/workspace/experiments' },
  { label: 'Export research reports', href: '/workspace/reports' },
];

// ─── Page ────────────────────────────────────────────────────────────────────

export default function WorkspaceOverviewPage() {
  const papers = useStore((s) => s.papers);
  const plans = useStore((s) => s.implementationPlans);
  const experiments = useStore((s) => s.experiments);

  const { getRootProps, getInputProps, open, busy, error } = usePaperUpload();

  // ── Derived statistics (all real store data) ─────────────────────────────
  const algorithmCount = papers.reduce((acc, p) => acc + p.algorithms.length, 0);
  const datasetCount = papers.reduce((acc, p) => acc + p.datasets.length, 0);
  const metricCount = papers.reduce((acc, p) => acc + p.metrics.length, 0);
  const completedExperiments = experiments.filter((e) => e.status === 'completed').length;
  const planStepsTotal = plans.reduce((acc, p) => acc + p.steps.length, 0);
  const planStepsDone = plans.reduce(
    (acc, p) => acc + p.steps.filter((s) => s.completed).length,
    0
  );

  const stats: { number: number; label: string }[] = [
    { number: papers.length, label: 'Research papers' },
    { number: algorithmCount, label: 'Algorithms extracted' },
    { number: datasetCount, label: 'Datasets identified' },
    { number: experiments.length, label: 'Experiments' },
    { number: completedExperiments, label: 'Reproductions completed' },
  ];

  const recentPapers = [...papers]
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())
    .slice(0, 5);

  const recentAlgorithms = papers
    .flatMap((p) => p.algorithms.map((a) => ({ algo: a, paperTitle: p.title, paperId: p.id })))
    .slice(-4)
    .reverse();

  const recentDatasets = papers
    .flatMap((p) => p.datasets.map((d) => ({ ds: d, paperTitle: p.title, paperId: p.id })))
    .slice(-4)
    .reverse();

  const latestExperiment =
    experiments.length > 0
      ? [...experiments].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )[0]
      : null;

  // ── Activity timeline from real events only ─────────────────────────────
  const activity: ActivityEvent[] = [
    ...papers.map((p) => ({
      id: `paper-${p.id}`,
      label: 'Paper uploaded',
      detail: p.title,
      at: p.uploadedAt,
      tone: 'green' as const,
    })),
    ...plans.map((pl) => ({
      id: `plan-${pl.id}`,
      label: 'Implementation plan created',
      detail: pl.title,
      at: pl.createdAt,
      tone: 'graphite' as const,
    })),
    ...experiments.map((ex) => ({
      id: `exp-${ex.id}`,
      label: 'Experiment executed',
      detail: ex.name,
      at: ex.createdAt,
      tone: 'vermilion' as const,
    })),
  ]
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 7);

  // ── Pipeline stages derived from actual data presence ────────────────────
  const pipelineStages: PipelineStage[] = [
    { label: 'Paper uploaded', done: papers.length > 0 },
    { label: 'Text extracted', done: papers.some((p) => p.rawText.length > 0) },
    { label: 'Algorithms identified', done: algorithmCount > 0 },
    { label: 'Implementation', done: plans.length > 0 },
    { label: 'Experiment', done: experiments.length > 0 },
    { label: 'Reproduction', done: completedExperiments > 0 },
  ];

  return (
    <PageTransition className="min-h-full">
      <div
        {...getRootProps()}
        className="min-h-full p-6 md:p-8 flex flex-col gap-6"
        style={{ backgroundColor: 'var(--color-bg)' }}
      >
        <input {...getInputProps()} />

        {/* ── Header band ──────────────────────────────────────────────────── */}
        <motion.div
          custom={0}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="flex flex-col md:flex-row md:items-end gap-4 justify-between"
        >
          <div className="flex flex-col gap-1">
            <h1
              className="font-serif font-black leading-tight"
              style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.6rem)', color: 'var(--color-ink)' }}
            >
              Research Workspace
            </h1>
            <p className="font-sans text-sm" style={{ color: 'var(--color-graphite)' }}>
              Your research engineering environment — papers, algorithms, implementations and
              reproducibility in one place.
            </p>
            <p className="font-mono text-[10px] mt-1" style={{ color: 'var(--color-warm-grey)' }}>
              {papers.length} papers · {plans.length} plans · {experiments.length} experiments ·{' '}
              {metricCount} metrics tracked
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="inline-flex items-center gap-2 font-mono text-[10px]" style={{ color: 'var(--color-green)' }}>
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: 'var(--color-green)' }}
              />
              Environment active
            </span>
            <button
              onClick={open}
              disabled={busy}
              className="font-sans text-sm font-medium px-4 py-2 rounded border transition-colors duration-150 disabled:opacity-60"
              style={{
                borderColor: 'var(--color-green)',
                backgroundColor: 'var(--color-green)',
                color: 'var(--color-bg)',
              }}
            >
              {busy ? 'Parsing PDF…' : 'Upload Paper'}
            </button>
          </div>
        </motion.div>

        {error && (
          <p className="font-sans text-xs" style={{ color: 'var(--color-vermilion)' }}>
            {error}
          </p>
        )}

        {/* ── Statistics strip ──────────────────────────────────────────────── */}
        <motion.div
          custom={1}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border rounded-sm"
          style={{
            borderColor: 'var(--color-sand)',
            backgroundColor: 'var(--color-bg-secondary)',
          }}
        >
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className={`px-5 py-4 flex flex-col gap-1 ${
                i !== stats.length - 1 ? 'lg:border-r' : ''
              } ${i % 2 === 0 ? 'sm:border-r lg:border-r' : ''} border-b sm:border-b-0`}
              style={{ borderColor: 'var(--color-sand)' }}
            >
              <span
                className="font-mono text-2xl font-medium leading-none"
                style={{ color: 'var(--color-green)' }}
              >
                {stat.number}
              </span>
              <span
                className="font-sans text-[10px] tracking-widest uppercase"
                style={{ color: 'var(--color-graphite)' }}
              >
                {stat.label}
              </span>
            </div>
          ))}
        </motion.div>

        {/* ── Main content area ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column (2/3) */}
          <motion.div
            custom={2}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="lg:col-span-2 flex flex-col gap-6"
          >
            {/* Recent papers */}
            <section
              className="border rounded-sm flex flex-col"
              style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
            >
              <PanelHeading title="Recent Research Papers" href="/workspace/papers" />
              <div className={PANEL_BODY}>
                {recentPapers.length === 0 ? (
                  <div className="flex flex-col items-center gap-3 py-8">
                    <p className="font-sans text-sm" style={{ color: 'var(--color-graphite)' }}>
                      No papers uploaded yet.
                    </p>
                    <button
                      onClick={open}
                      className="font-sans text-sm font-medium px-4 py-2 rounded border transition-colors duration-150"
                      style={{ borderColor: 'var(--color-green)', color: 'var(--color-green)' }}
                    >
                      Upload your first paper
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col divide-y" style={{ borderColor: 'var(--color-sand)' }}>
                    {recentPapers.map((paper) => (
                      <div
                        key={paper.id}
                        className="flex items-center gap-4 py-3 first:pt-0 last:pb-0"
                      >
                        <span className="font-mono text-xs w-12 shrink-0" style={{ color: 'var(--color-warm-grey)' }}>
                          {paper.year}
                        </span>
                        <div className="flex-1 min-w-0 flex flex-col gap-1">
                          <Link
                            href={`/workspace/papers/${paper.id}`}
                            className="font-serif font-semibold text-sm leading-snug hover:underline truncate"
                            style={{ color: 'var(--color-ink)' }}
                          >
                            {paper.title}
                          </Link>
                          <div className="flex items-center gap-2 flex-wrap">
                            {paper.authors.length > 0 && (
                              <span className="font-mono text-[10px] truncate max-w-[240px]" style={{ color: 'var(--color-graphite)' }}>
                                {paper.authors.join(', ')}
                              </span>
                            )}
                            {paper.domain && (
                              <span
                                className="font-sans text-[9px] px-1.5 py-0.5 rounded"
                                style={{ backgroundColor: 'var(--color-green-light)', color: 'var(--color-green)' }}
                              >
                                {paper.domain}
                              </span>
                            )}
                            <span className="font-mono text-[9px]" style={{ color: 'var(--color-warm-grey)' }}>
                              {paper.algorithms.length} algo · {paper.datasets.length} data
                            </span>
                          </div>
                        </div>
                        <div className="shrink-0 hidden sm:flex flex-col items-end gap-1">
                          <Badge variant={statusVariant(paper.status)}>
                            {paper.status.charAt(0).toUpperCase() + paper.status.slice(1)}
                          </Badge>
                          <span className="font-mono text-[9px]" style={{ color: 'var(--color-warm-grey)' }}>
                            {formatDate(paper.uploadedAt)}
                          </span>
                        </div>
                        <Link
                          href={`/workspace/papers/${paper.id}`}
                          className="font-sans text-xs font-medium shrink-0"
                          style={{ color: 'var(--color-green)' }}
                        >
                          Open →
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Research pipeline */}
            <section
              className="border rounded-sm flex flex-col"
              style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
            >
              <PanelHeading title="Research Pipeline" />
              <div className={PANEL_BODY}>
                <p className="font-sans text-xs mb-4" style={{ color: 'var(--color-graphite)' }}>
                  Stages light up as real data for each stage exists in your workspace.
                </p>
                <ResearchPipeline stages={pipelineStages} />
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-5 pt-4 border-t" style={{ borderColor: 'var(--color-sand)' }}>
                  <div className="flex flex-col gap-1">
                    <span className="font-mono text-lg" style={{ color: 'var(--color-ink)' }}>
                      {plans.length}
                    </span>
                    <span className="font-sans text-[10px] tracking-wide uppercase" style={{ color: 'var(--color-graphite)' }}>
                      Implementation plans
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-mono text-lg" style={{ color: 'var(--color-ink)' }}>
                      {planStepsDone}/{planStepsTotal}
                    </span>
                    <span className="font-sans text-[10px] tracking-wide uppercase" style={{ color: 'var(--color-graphite)' }}>
                      Plan steps completed
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 col-span-2 sm:col-span-1">
                    <span className="font-mono text-lg" style={{ color: 'var(--color-ink)' }}>
                      {metricCount}
                    </span>
                    <span className="font-sans text-[10px] tracking-wide uppercase" style={{ color: 'var(--color-graphite)' }}>
                      Metrics tracked
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </motion.div>

          {/* Right column (1/3) */}
          <motion.div
            custom={3}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-6"
          >
            {/* Activity timeline */}
            <section
              className="border rounded-sm flex flex-col"
              style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
            >
              <PanelHeading title="Research Activity" />
              <div className={PANEL_BODY}>
                <ActivityTimeline events={activity} />
              </div>
            </section>

            {/* Quick actions */}
            <section
              className="border rounded-sm flex flex-col"
              style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
            >
              <PanelHeading title="Quick Actions" />
              <nav className={PANEL_BODY} aria-label="Quick actions">
                <ul className="flex flex-col">
                  {QUICK_ACTIONS.map((action) => (
                    <li key={action.href}>
                      <Link
                        href={action.href}
                        className="flex items-center justify-between py-2.5 border-b last:border-b-0 transition-colors duration-150 group"
                        style={{ borderColor: 'var(--color-sand)' }}
                      >
                        <span className="font-sans text-xs" style={{ color: 'var(--color-ink)' }}>
                          {action.label}
                        </span>
                        <span
                          className="font-mono text-xs transition-transform duration-150 group-hover:translate-x-0.5"
                          style={{ color: 'var(--color-green)' }}
                        >
                          →
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={open}
                  disabled={busy}
                  className="mt-4 font-sans text-xs font-medium px-3 py-2 rounded border transition-colors duration-150 disabled:opacity-60 w-full"
                  style={{ borderColor: 'var(--color-green)', color: 'var(--color-green)' }}
                >
                  {busy ? 'Parsing…' : 'Upload from this device'}
                </button>
              </nav>
            </section>
          </motion.div>
        </div>

        {/* ── Lower section ────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Algorithms */}
          <motion.section
            custom={4}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="border rounded-sm flex flex-col"
            style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
          >
            <PanelHeading title="Identified Algorithms" href="/workspace/algorithms" />
            <div className={PANEL_BODY}>
              {recentAlgorithms.length === 0 ? (
                <p className="font-sans text-xs py-2" style={{ color: 'var(--color-graphite)' }}>
                  No algorithms extracted yet. Upload a paper to run heuristic extraction.
                </p>
              ) : (
                <ul className="flex flex-col divide-y" style={{ borderColor: 'var(--color-sand)' }}>
                  {recentAlgorithms.map(({ algo, paperTitle }) => (
                    <li key={algo.id} className="py-2.5 first:pt-0 last:pb-0">
                      <p className="font-sans font-medium text-xs leading-snug" style={{ color: 'var(--color-ink)' }}>
                        {algo.name}
                      </p>
                      {algo.complexity && (
                        <p className="font-mono text-[10px] mt-0.5" style={{ color: 'var(--color-green)' }}>
                          {algo.complexity}
                        </p>
                      )}
                      <p className="font-mono text-[9px] mt-0.5 truncate" style={{ color: 'var(--color-warm-grey)' }}>
                        {paperTitle}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.section>

          {/* Datasets */}
          <motion.section
            custom={5}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="border rounded-sm flex flex-col"
            style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
          >
            <PanelHeading title="Dataset Collection" href="/workspace/datasets" />
            <div className={PANEL_BODY}>
              {recentDatasets.length === 0 ? (
                <p className="font-sans text-xs py-2" style={{ color: 'var(--color-graphite)' }}>
                  No datasets referenced yet.
                </p>
              ) : (
                <ul className="flex flex-col divide-y" style={{ borderColor: 'var(--color-sand)' }}>
                  {recentDatasets.map(({ ds, paperTitle }) => (
                    <li key={ds.id} className="py-2.5 first:pt-0 last:pb-0">
                      <p className="font-sans font-medium text-xs leading-snug" style={{ color: 'var(--color-ink)' }}>
                        {ds.name}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        {ds.size && (
                          <span className="font-mono text-[10px]" style={{ color: 'var(--color-graphite)' }}>
                            {ds.size}
                          </span>
                        )}
                        <span className="font-mono text-[9px] truncate" style={{ color: 'var(--color-warm-grey)' }}>
                          {paperTitle}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.section>

          {/* Latest experiment */}
          <motion.section
            custom={6}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="border rounded-sm flex flex-col"
            style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
          >
            <PanelHeading title="Latest Experiment" href="/workspace/experiments" />
            <div className={PANEL_BODY}>
              {!latestExperiment ? (
                <div className="flex flex-col gap-3 py-2">
                  <p className="font-sans text-xs" style={{ color: 'var(--color-graphite)' }}>
                    No experiments recorded yet. Generate an implementation plan, then log a
                    reproduction run to compare against the paper&apos;s reported metrics.
                  </p>
                  <Link
                    href="/workspace/implementation"
                    className="font-sans text-xs font-medium underline underline-offset-2"
                    style={{ color: 'var(--color-green)' }}
                  >
                    Go to implementation plans →
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-sans font-medium text-xs leading-snug" style={{ color: 'var(--color-ink)' }}>
                      {latestExperiment.name}
                    </p>
                    <Badge variant={experimentStatusVariant(latestExperiment.status)}>
                      {latestExperiment.status.charAt(0).toUpperCase() + latestExperiment.status.slice(1)}
                    </Badge>
                  </div>
                  <p className="font-mono text-[9px]" style={{ color: 'var(--color-warm-grey)' }}>
                    seed={latestExperiment.config.seed} · {latestExperiment.config.datasetVersion}
                  </p>
                  {latestExperiment.reportedMetrics.slice(0, 2).map((m) => (
                    <div key={m.id} className="flex items-baseline justify-between">
                      <span className="font-sans text-[11px]" style={{ color: 'var(--color-graphite)' }}>
                        {m.name}
                      </span>
                      <span className="font-mono text-[11px]" style={{ color: 'var(--color-ink)' }}>
                        {m.value}{m.unit}
                        {m.isDemo && (
                          <span className="font-mono text-[8px] ml-1" style={{ color: '#8a6200' }}>
                            (demo)
                          </span>
                        )}
                      </span>
                    </div>
                  ))}
                  {latestExperiment.status === 'completed' && (
                    <div className="pt-2 border-t" style={{ borderColor: 'var(--color-sand)' }}>
                      <Progress
                        value={100}
                        label="Reproduction progress"
                        showPercentage
                      />
                    </div>
                  )}
                  <Link
                    href={`/workspace/experiments/${latestExperiment.id}`}
                    className="font-sans text-xs font-medium underline underline-offset-2"
                    style={{ color: 'var(--color-green)' }}
                  >
                    Open studio →
                  </Link>
                </div>
              )}
            </div>
          </motion.section>
        </div>
      </div>
    </PageTransition>
  );
}
