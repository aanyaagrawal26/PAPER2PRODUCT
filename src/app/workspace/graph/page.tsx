'use client';

import dynamic from 'next/dynamic';
import { PageTransition } from '@/components/features/PageTransition';

// D3 uses browser APIs; skip SSR to avoid hydration issues
const KnowledgeGraph = dynamic(
  () => import('@/components/features/KnowledgeGraph').then((m) => m.KnowledgeGraph),
  { ssr: false, loading: () => <GraphSkeleton /> }
);

function GraphSkeleton() {
  return (
    <div
      className="flex items-center justify-center h-full"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      <div className="flex flex-col items-center gap-3">
        <div
          className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: 'var(--color-green)' }}
        />
        <p className="font-mono text-xs" style={{ color: 'var(--color-warm-grey)' }}>
          Loading graph…
        </p>
      </div>
    </div>
  );
}

export default function GraphPage() {
  return (
    <PageTransition className="flex flex-col h-full min-h-0">
      <div className="flex flex-col h-full min-h-0" style={{ backgroundColor: 'var(--color-bg)' }}>
        {/* Compact page header */}
        <div
          className="shrink-0 px-6 md:px-8 py-3 border-b flex items-end justify-between gap-4"
          style={{
            borderColor: 'var(--color-sand)',
            backgroundColor: 'var(--color-bg-secondary)',
          }}
        >
          <div>
            <h1
              className="font-serif font-black leading-tight"
              style={{ fontSize: 'clamp(1.2rem, 2.2vw, 1.7rem)', color: 'var(--color-ink)' }}
            >
              Research Knowledge Graph
            </h1>
            <p className="font-sans text-xs mt-0.5" style={{ color: 'var(--color-graphite)' }}>
              Papers, algorithms, datasets, metrics, implementations and experiments — connected.
            </p>
          </div>
        </div>

        {/* Graph fills the remaining viewport */}
        <div className="flex-1 min-h-0 overflow-hidden">
          <KnowledgeGraph className="h-full" />
        </div>
      </div>
    </PageTransition>
  );
}
