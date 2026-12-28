'use client';

import { use, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useStore } from '@/store';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { PageTransition } from '@/components/features/PageTransition';
import type { ResearchPaper, ImplementationPlan, ResearchReport } from '@/types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function statusVariant(status: ResearchPaper['status']): 'success' | 'warning' | 'error' | 'default' {
  if (status === 'ready') return 'success';
  if (status === 'processing') return 'warning';
  if (status === 'error') return 'error';
  return 'default';
}

function downloadJson(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Reading progress bar ─────────────────────────────────────────────────────

function ReadingProgress({ scrollRef }: { scrollRef: React.RefObject<HTMLDivElement | null> }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handler = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      const max = scrollHeight - clientHeight;
      setProgress(max > 0 ? Math.round((scrollTop / max) * 100) : 0);
    };
    el.addEventListener('scroll', handler, { passive: true });
    return () => el.removeEventListener('scroll', handler);
  }, [scrollRef]);

  return (
    <div className="w-full h-0.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-sand)' }}>
      <div
        className="h-full rounded-full transition-all duration-150"
        style={{ width: `${progress}%`, backgroundColor: 'var(--color-green)' }}
      />
    </div>
  );
}

// ─── Section navigation ───────────────────────────────────────────────────────

const SECTIONS = [
  { id: 'abstract', label: 'Abstract' },
  { id: 'methodology', label: 'Methodology' },
  { id: 'contributions', label: 'Contributions' },
  { id: 'limitations', label: 'Limitations' },
];

function SectionNav({ activeSection }: { activeSection: string }) {
  return (
    <nav className="flex flex-col gap-0.5" aria-label="Section navigation">
      {SECTIONS.map((s) => {
        const isActive = activeSection === s.id;
        return (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="flex items-center gap-2 py-1.5 pl-3 text-xs font-sans transition-colors duration-150"
            style={{
              borderLeft: `2px solid ${isActive ? 'var(--color-green)' : 'var(--color-sand)'}`,
              color: isActive ? 'var(--color-green)' : 'var(--color-graphite)',
              fontWeight: isActive ? 500 : 400,
            }}
          >
            {s.label}
          </a>
        );
      })}
    </nav>
  );
}

// ─── Algorithm card ───────────────────────────────────────────────────────────

function AlgorithmCard({ algo }: { algo: ResearchPaper['algorithms'][number] }) {
  const firstStep = algo.pseudocode[0] ?? '';
  return (
    <Link
      href={`/workspace/implementation/${algo.id}`}
      className="block p-3 rounded border transition-colors duration-150 group"
      style={{
        borderColor: 'var(--color-sand)',
        backgroundColor: 'var(--color-mono-bg)',
      }}
    >
      <p
        className="font-sans font-medium text-xs leading-snug group-hover:underline"
        style={{ color: 'var(--color-ink)' }}
      >
        {algo.name}
      </p>
      {algo.complexity && (
        <p className="font-mono text-[10px] mt-0.5" style={{ color: 'var(--color-sage)' }}>
          {algo.complexity}
        </p>
      )}
      {firstStep && (
        <p
          className="font-mono text-[10px] mt-1.5 truncate"
          style={{ color: 'var(--color-graphite)' }}
          title={firstStep}
        >
          {firstStep}
        </p>
      )}
    </Link>
  );
}

// ─── Dataset card ─────────────────────────────────────────────────────────────

function DatasetCard({ ds }: { ds: ResearchPaper['datasets'][number] }) {
  return (
    <div
      className="p-3 rounded border"
      style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-mono-bg)' }}
    >
      <p className="font-sans font-medium text-xs" style={{ color: 'var(--color-ink)' }}>
        {ds.name}
      </p>
      <p className="font-mono text-[10px] mt-0.5" style={{ color: 'var(--color-graphite)' }}>
        {ds.size}
      </p>
    </div>
  );
}

// ─── Metric item ──────────────────────────────────────────────────────────────

function MetricItem({ metric }: { metric: ResearchPaper['metrics'][number] }) {
  return (
    <div className="flex items-baseline justify-between gap-2 py-1.5 border-b" style={{ borderColor: 'var(--color-sand)' }}>
      <span className="font-sans text-xs" style={{ color: 'var(--color-graphite)' }}>
        {metric.name}
      </span>
      <span className="font-mono text-xs" style={{ color: 'var(--color-ink)' }}>
        {metric.value}
        {metric.unit && <span className="ml-0.5">{metric.unit}</span>}
        <span className="ml-1 font-mono text-[9px]" style={{ color: 'var(--color-sage)' }}>
          (paper-reported)
        </span>
      </span>
    </div>
  );
}

// ─── Panel heading ────────────────────────────────────────────────────────────

function PanelHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3
      className="font-mono font-medium text-[10px] tracking-widest uppercase mb-2"
      style={{ color: 'var(--color-warm-grey)', fontVariant: 'small-caps' }}
    >
      {children}
    </h3>
  );
}

// ─── 404 state ────────────────────────────────────────────────────────────────

function NotFound() {
  return (
    <div className="min-h-full flex flex-col items-center justify-center gap-4 p-10">
      <p className="font-mono text-xs" style={{ color: 'var(--color-warm-grey)' }}>404</p>
      <h1
        className="font-serif font-black text-3xl text-center leading-snug"
        style={{ color: 'var(--color-ink)' }}
      >
        Paper not found
      </h1>
      <p className="font-sans text-sm" style={{ color: 'var(--color-graphite)' }}>
        This paper doesn&apos;t exist in your workspace.
      </p>
      <Link
        href="/workspace/papers"
        className="font-sans text-sm underline underline-offset-2"
        style={{ color: 'var(--color-green)' }}
      >
        ← Back to My Papers
      </Link>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function PaperDetailPageClient({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const paper = useStore((s) => s.papers.find((p) => p.id === id));
  const addImplementationPlan = useStore((s) => s.addImplementationPlan);
  const implementationPlans = useStore((s) => s.implementationPlans);

  const leftColRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState('abstract');
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [loading, setLoading] = useState(true);

  // 1-second skeleton on first mount
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Intersection observer for section navigation
  useEffect(() => {
    const el = leftColRef.current;
    if (!el) return;

    const sectionEls = SECTIONS.map((s) => el.querySelector(`#${s.id}`)).filter(Boolean) as Element[];

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          // Pick the topmost visible section
          const topmost = visible.reduce((a, b) =>
            a.boundingClientRect.top < b.boundingClientRect.top ? a : b
          );
          setActiveSection((topmost.target as HTMLElement).id);
        }
      },
      { root: el, threshold: 0.3 }
    );

    sectionEls.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [paper]);

  if (!paper) return <NotFound />;

  if (loading) {
    return (
      <div
        className="min-h-full flex flex-col md:flex-row"
        style={{ backgroundColor: 'var(--color-bg)' }}
      >
        <div className="w-full md:w-[60%] p-6 md:p-10 flex flex-col gap-6">
          <Skeleton height={12} width={80} />
          <Skeleton height={36} className="max-w-lg" />
          <Skeleton height={14} width={200} />
          <Skeleton height={14} width={120} />
          <div className="flex flex-col gap-3 mt-4">
            <Skeleton height={12} width={80} />
            <Skeleton height={14} />
            <Skeleton height={14} />
            <Skeleton height={14} width="80%" />
          </div>
        </div>
        <div
          className="w-full md:w-[40%] p-6 md:p-8 flex flex-col gap-6"
          style={{ backgroundColor: 'var(--color-bg-secondary)' }}
        >
          <Skeleton height={14} width={120} />
          <div className="flex flex-col gap-2">
            <Skeleton height={56} />
            <Skeleton height={56} />
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton height={40} />
            <Skeleton height={40} />
          </div>
        </div>
      </div>
    );
  }

  // ── Actions ────────────────────────────────────────────────────────────────

  function handleGeneratePlan() {
    setGeneratingPlan(true);

    // Check if a plan already exists for this paper
    const existing = implementationPlans.find((p) => p.paperId === paper!.id);
    if (existing) {
      router.push(`/workspace/implementation/${existing.id}`);
      return;
    }

    const planId = `plan-${paper!.id}-${Date.now()}`;
    const plan: ImplementationPlan = {
      id: planId,
      paperId: paper!.id,
      title: `Implementation Plan: ${paper!.title}`,
      steps: paper!.algorithms.flatMap((algo, ai) =>
        algo.pseudocode.slice(0, 3).map((line, si) => ({
          id: `step-${ai}-${si}`,
          order: ai * 10 + si,
          title: `${algo.name} — step ${si + 1}`,
          description: line,
          completed: false,
        }))
      ),
      dependencies: [],
      createdAt: new Date().toISOString(),
    };

    addImplementationPlan(plan);
    router.push(`/workspace/implementation/${planId}`);
  }

  function handleExportReport() {
    setExporting(true);
    const report: ResearchReport = {
      id: `report-${paper!.id}-${Date.now()}`,
      paperId: paper!.id,
      title: `Research Report: ${paper!.title}`,
      generatedAt: new Date().toISOString(),
      paper: paper!,
      implementationPlan: implementationPlans.find((p) => p.paperId === paper!.id),
      experiments: [],
    };
    downloadJson(report, `research-report-${paper!.id}.json`);
    setTimeout(() => setExporting(false), 800);
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <PageTransition className="min-h-full">
    <div
      className="min-h-full flex flex-col md:flex-row"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      {/* ── Left column (60%) ──────────────────────────────────────────────── */}
      <div
        ref={leftColRef}
        className="w-full md:w-[60%] overflow-y-auto pb-24 md:pb-10"
        style={{ maxHeight: '100vh' }}
      >
        {/* Reading progress */}
        <div className="sticky top-0 z-10 px-6 md:px-10 pt-3 pb-2" style={{ backgroundColor: 'var(--color-bg)' }}>
          <ReadingProgress scrollRef={leftColRef} />
        </div>

        <div className="px-6 md:px-10 pt-4 pb-8 flex flex-col gap-8">

          {/* Back link */}
          <Link
            href="/workspace/papers"
            className="font-sans text-xs inline-flex items-center gap-1 transition-colors duration-150"
            style={{ color: 'var(--color-graphite)' }}
          >
            ← My Papers
          </Link>

          {/* Title block */}
          <div className="flex flex-col gap-3">
            <h1
              className="font-serif font-black leading-tight"
              style={{
                fontSize: 'clamp(1.8rem, 4vw, 2.5rem)',
                color: 'var(--color-ink)',
              }}
            >
              {paper.title}
            </h1>

            {paper.authors.length > 0 && (
              <p
                className="font-sans text-sm tracking-wider"
                style={{
                  color: 'var(--color-graphite)',
                  fontVariant: 'small-caps',
                  letterSpacing: '0.08em',
                }}
              >
                {paper.authors.join(', ')}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <span
                className="font-mono text-sm"
                style={{ color: 'var(--color-warm-grey)' }}
              >
                <span
                  className="inline-block w-1 h-1 rounded-full mr-2 align-middle"
                  style={{ backgroundColor: 'var(--color-warm-grey)' }}
                />
                {paper.year}
              </span>
              <Badge variant={statusVariant(paper.status)}>
                {paper.status.charAt(0).toUpperCase() + paper.status.slice(1)}
              </Badge>
            </div>
          </div>

          {/* Section nav */}
          <SectionNav activeSection={activeSection} />

          {/* Abstract */}
          <section id="abstract" className="flex flex-col gap-3 scroll-mt-8">
            <h2
              className="font-mono font-medium text-xs tracking-widest uppercase"
              style={{ color: 'var(--color-warm-grey)' }}
            >
              Abstract
            </h2>
            <p
              className="font-serif italic text-base leading-relaxed"
              style={{ color: 'var(--color-ink)' }}
            >
              {paper.abstract}
            </p>
          </section>

          <hr style={{ borderColor: 'var(--color-sand)' }} />

          {/* Methodology */}
          <section id="methodology" className="flex flex-col gap-3 scroll-mt-8">
            <h2
              className="font-mono font-medium text-xs tracking-widest uppercase"
              style={{ color: 'var(--color-warm-grey)' }}
            >
              Methodology
            </h2>
            <p
              className="font-sans text-sm leading-relaxed"
              style={{ color: 'var(--color-ink)' }}
            >
              {paper.methodology}
            </p>
          </section>

          <hr style={{ borderColor: 'var(--color-sand)' }} />

          {/* Contributions */}
          <section id="contributions" className="flex flex-col gap-3 scroll-mt-8">
            <h2
              className="font-mono font-medium text-xs tracking-widest uppercase"
              style={{ color: 'var(--color-warm-grey)' }}
            >
              Contributions
            </h2>
            <ol className="flex flex-col gap-2">
              {paper.contributions.map((c, i) => (
                <li key={i} className="flex gap-3 items-start">
                  <span
                    className="font-mono text-xs font-medium shrink-0 w-5 pt-0.5"
                    style={{ color: 'var(--color-green)' }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="font-sans text-sm leading-relaxed" style={{ color: 'var(--color-ink)' }}>
                    {c}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <hr style={{ borderColor: 'var(--color-sand)' }} />

          {/* Limitations */}
          <section id="limitations" className="flex flex-col gap-3 scroll-mt-8">
            <h2
              className="font-mono font-medium text-xs tracking-widest uppercase"
              style={{ color: 'var(--color-warm-grey)' }}
            >
              Limitations
            </h2>
            <ul className="flex flex-col gap-2">
              {paper.limitations.map((l, i) => (
                <li key={i} className="flex gap-3 items-start">
                  <span
                    className="shrink-0 mt-1.5 w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: 'var(--color-vermilion)' }}
                  />
                  <span className="font-sans text-sm leading-relaxed" style={{ color: 'var(--color-ink)' }}>
                    {l}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* ── Right column (40%) ─────────────────────────────────────────────── */}
      <aside
        className="w-full md:w-[40%] md:sticky md:top-0 md:h-screen md:overflow-y-auto border-l flex flex-col gap-6 p-6 md:p-8"
        style={{
          borderColor: 'var(--color-sand)',
          backgroundColor: 'var(--color-bg-secondary)',
        }}
      >
        {/* Technical Overview heading */}
        <div>
          <h2
            className="font-mono font-medium text-xs tracking-widest uppercase mb-3"
            style={{ color: 'var(--color-graphite)', fontVariant: 'small-caps' }}
          >
            Technical Overview
          </h2>
          <Badge variant="info">{paper.domain}</Badge>
        </div>

        {/* Algorithms */}
        {paper.algorithms.length > 0 && (
          <div>
            <PanelHeading>Algorithms</PanelHeading>
            <div className="flex flex-col gap-2">
              {paper.algorithms.map((algo) => (
                <AlgorithmCard key={algo.id} algo={algo} />
              ))}
            </div>
          </div>
        )}

        {/* Datasets */}
        {paper.datasets.length > 0 && (
          <div>
            <PanelHeading>Datasets</PanelHeading>
            <div className="flex flex-col gap-2">
              {paper.datasets.map((ds) => (
                <DatasetCard key={ds.id} ds={ds} />
              ))}
            </div>
          </div>
        )}

        {/* Metrics */}
        {paper.metrics.length > 0 && (
          <div>
            <PanelHeading>Metrics</PanelHeading>
            <div>
              {paper.metrics.map((m) => (
                <MetricItem key={m.id} metric={m} />
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-2 pt-2">
          <Button
            variant="primary"
            size="md"
            onClick={handleGeneratePlan}
            loading={generatingPlan}
            className="w-full"
          >
            Generate Implementation Plan
          </Button>

          <Button
            variant="ghost"
            size="md"
            onClick={() => router.push('/workspace/graph')}
            className="w-full"
          >
            View in Knowledge Graph
          </Button>

          <Button
            variant="ghost"
            size="md"
            onClick={handleExportReport}
            loading={exporting}
            className="w-full"
          >
            Export Report
          </Button>
        </div>
      </aside>
    </div>
    </PageTransition>
  );
}
