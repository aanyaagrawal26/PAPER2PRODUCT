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
    <PageTransition className="flex flex-col h-screen">
    <div
      className="flex flex-col h-screen"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      {/* Page header */}
      <div
        className="shrink-0 px-6 md:px-10 py-4 border-b flex items-end gap-4"
        style={{
          borderColor: 'var(--color-sand)',
          backgroundColor: 'var(--color-bg-secondary)',
        }}
      >
        <div>
          <h1
            className="font-serif font-black leading-tight"
            style={{ fontSize: 'clamp(1.3rem, 2.5vw, 1.8rem)', color: 'var(--color-ink)' }}
          >
            Research Knowledge Graph
          </h1>
          <p className="font-sans text-xs mt-0.5" style={{ color: 'var(--color-graphite)' }}>
            Explore relationships between papers, algorithms, datasets and metrics.
          </p>
        </div>
      </div>

      {/* Full-height graph */}
      <div className="flex-1 overflow-hidden" style={{ minHeight: '500px' }}>
        <KnowledgeGraph className="h-full" />
      </div>
    </div>
    </PageTransition>
  );
}
