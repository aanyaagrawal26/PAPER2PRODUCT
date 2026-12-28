'use client';

import { use, useState, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useStore } from '@/store';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';
import { Skeleton } from '@/components/ui/Skeleton';
import { PageTransition } from '@/components/features/PageTransition';
import { generatePythonScaffold, generateTests } from '@/lib/codeGenerator';

// Monaco editor loaded client-side only to avoid SSR issues
const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

// ─── Helpers ──────────────────────────────────────────────────────────────────

function downloadText(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── 404 ─────────────────────────────────────────────────────────────────────

function NotFound() {
  return (
    <div className="min-h-full flex flex-col items-center justify-center gap-4 p-10">
      <p className="font-mono text-xs" style={{ color: 'var(--color-warm-grey)' }}>404</p>
      <h1
        className="font-serif font-black text-3xl text-center leading-snug"
        style={{ color: 'var(--color-ink)' }}
      >
        Plan not found
      </h1>
      <p className="font-sans text-sm" style={{ color: 'var(--color-graphite)' }}>
        This implementation plan doesn&apos;t exist in your workspace.
      </p>
      <Link
        href="/workspace/implementation"
        className="font-sans text-sm underline underline-offset-2"
        style={{ color: 'var(--color-green)' }}
      >
        ← Back to Implementation Plans
      </Link>
    </div>
  );
}

// ─── Collapsible code block ───────────────────────────────────────────────────

function CollapsibleCode({ code }: { code: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2">
      <button
        onClick={() => setOpen((v) => !v)}
        className="font-mono text-[10px] flex items-center gap-1.5 transition-colors duration-150"
        style={{ color: 'var(--color-sage)' }}
      >
        <span
          style={{
            display: 'inline-block',
            transform: open ? 'rotate(90deg)' : 'rotate(0deg)',
            transition: 'transform 0.15s',
          }}
        >
          ▶
        </span>
        {open ? 'Hide' : 'Show'} code snippet
      </button>
      {open && (
        <pre
          className="mt-2 p-3 rounded text-[11px] font-mono overflow-x-auto"
          style={{
            backgroundColor: 'var(--color-mono-bg)',
            color: 'var(--color-ink)',
            border: '1px solid var(--color-sand)',
          }}
        >
          {code}
        </pre>
      )}
    </div>
  );
}

// ─── Fake test log simulation ─────────────────────────────────────────────────

const FAKE_LOG_LINES = [
  'collecting ... found 3 items',
  'test_residual_block SKIPPED (TODO: implement test for Residual Block)',
  'test_skip_connection SKIPPED (TODO: implement test for Skip Connection (Identity Shortcut))',
  'test_metric_top_1_accuracy SKIPPED (TODO: run evaluation and compare Top-1 Accuracy)',
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ImplementationLabPageClient({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const plan = useStore((s) => s.implementationPlans.find((p) => p.id === id));
  const papers = useStore((s) => s.papers);
  const updateImplementationStep = useStore((s) => s.updateImplementationStep);

  const paper = plan ? papers.find((p) => p.id === plan.paperId) : undefined;

  // Editor values (editable by user)
  const scaffoldDefault = paper ? generatePythonScaffold(paper) : '';
  const testsDefault = paper ? generateTests(paper) : '';
  const [scaffoldCode, setScaffoldCode] = useState(scaffoldDefault);
  const [testsCode, setTestsCode] = useState(testsDefault);

  // Test run simulation
  const [testRunning, setTestRunning] = useState(false);
  const [testLogs, setTestLogs] = useState<string[]>([]);
  const [testDone, setTestDone] = useState(false);

  // 1-second skeleton on first mount
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const runTests = useCallback(() => {
    if (testRunning) return;
    setTestRunning(true);
    setTestLogs([]);
    setTestDone(false);

    let i = 0;
    const appendLine = () => {
      if (i < FAKE_LOG_LINES.length) {
        const line = FAKE_LOG_LINES[i];
        setTestLogs((prev) => [...prev, line]);
        i++;
        setTimeout(appendLine, 50);
      } else {
        setTestRunning(false);
        setTestDone(true);
      }
    };
    setTimeout(appendLine, 50);
  }, [testRunning]);

  if (!plan || !paper) return <NotFound />;

  if (loading) {
    return (
      <div
        className="flex flex-col md:flex-row h-full"
        style={{ backgroundColor: 'var(--color-bg)' }}
      >
        <div className="w-full md:w-[40%] p-6 flex flex-col gap-5 border-r" style={{ borderColor: 'var(--color-sand)' }}>
          <Skeleton height={12} width={100} />
          <Skeleton height={28} />
          <Skeleton height={14} width={160} />
          <Skeleton height={8} />
          <div className="flex flex-col gap-2 mt-2">
            <Skeleton height={48} />
            <Skeleton height={48} />
            <Skeleton height={48} />
          </div>
        </div>
        <div className="flex-1 p-6 flex flex-col gap-5">
          <Skeleton height={20} width={200} />
          <Skeleton height={340} />
          <Skeleton height={20} width={160} />
          <Skeleton height={260} />
        </div>
      </div>
    );
  }

  const completedSteps = plan.steps.filter((s) => s.completed).length;
  const totalSteps = plan.steps.length;
  const progressPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  return (
    <PageTransition className="flex-1">
    <div
      className="flex flex-col md:flex-row h-full overflow-y-auto md:overflow-hidden"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      {/* ── Left pane (40%) ────────────────────────────────────────────────── */}
      <div
        className="w-full md:w-[40%] md:shrink-0 md:overflow-y-auto border-b md:border-b-0 md:border-r flex flex-col gap-6 p-6"
        style={{ borderColor: 'var(--color-sand)' }}
      >
        {/* Back link */}
        <Link
          href="/workspace/implementation"
          className="font-sans text-xs inline-flex items-center gap-1 transition-colors duration-150"
          style={{ color: 'var(--color-graphite)' }}
        >
          ← Implementation Plans
        </Link>

        {/* Plan title */}
        <div className="flex flex-col gap-1">
          <h1
            className="font-serif font-black leading-tight"
            style={{ fontSize: 'clamp(1.4rem, 3vw, 1.9rem)', color: 'var(--color-ink)' }}
          >
            {plan.title}
          </h1>
          <p className="font-sans text-xs" style={{ color: 'var(--color-graphite)' }}>
            Paper:{' '}
            <Link
              href={`/workspace/papers/${paper.id}`}
              className="underline underline-offset-2"
              style={{ color: 'var(--color-green)' }}
            >
              {paper.title}
            </Link>
          </p>
        </div>

        {/* Progress */}
        <div>
          <p
            className="font-mono text-[10px] tracking-widest uppercase mb-2"
            style={{ color: 'var(--color-warm-grey)' }}
          >
            Implementation Progress
          </p>
          <Progress value={progressPct} label={`${completedSteps} / ${totalSteps} steps`} showPercentage />
        </div>

        {/* Steps checklist */}
        <div className="flex flex-col gap-1">
          <p
            className="font-mono text-[10px] tracking-widest uppercase mb-1"
            style={{ color: 'var(--color-warm-grey)' }}
          >
            Steps
          </p>
          {plan.steps.length === 0 && (
            <p className="font-sans text-xs" style={{ color: 'var(--color-graphite)' }}>
              No steps defined.
            </p>
          )}
          {plan.steps
            .slice()
            .sort((a, b) => a.order - b.order)
            .map((step) => (
              <div
                key={step.id}
                className="flex gap-3 items-start py-3 border-b"
                style={{ borderColor: 'var(--color-sand)' }}
              >
                {/* Checkbox */}
                <input
                  type="checkbox"
                  checked={step.completed}
                  onChange={() =>
                    updateImplementationStep(plan.id, step.id, { completed: !step.completed })
                  }
                  className="mt-1 shrink-0 cursor-pointer accent-[var(--color-green)]"
                  aria-label={`Mark step "${step.title}" as completed`}
                />

                <div className="flex-1 min-w-0">
                  {/* Step number + title */}
                  <div className="flex items-baseline gap-2">
                    <span
                      className="font-mono text-[10px] shrink-0"
                      style={{ color: 'var(--color-sage)' }}
                    >
                      {String(step.order + 1).padStart(2, '0')}
                    </span>
                    <span
                      className="font-sans text-sm font-medium"
                      style={{
                        color: step.completed ? 'var(--color-warm-grey)' : 'var(--color-ink)',
                        textDecoration: step.completed ? 'line-through' : 'none',
                      }}
                    >
                      {step.title}
                    </span>
                  </div>

                  {/* Description */}
                  <p
                    className="font-sans text-xs mt-1 leading-relaxed"
                    style={{ color: 'var(--color-graphite)' }}
                  >
                    {step.description}
                  </p>

                  {/* Code snippet */}
                  {step.codeSnippet && <CollapsibleCode code={step.codeSnippet} />}
                </div>
              </div>
            ))}
        </div>

        {/* Dependencies */}
        {plan.dependencies.length > 0 && (
          <div>
            <p
              className="font-mono text-[10px] tracking-widest uppercase mb-2"
              style={{ color: 'var(--color-warm-grey)' }}
            >
              Dependencies
            </p>
            <div className="flex flex-wrap gap-2">
              {plan.dependencies.map((dep) => (
                <code
                  key={dep}
                  className="font-mono text-[11px] px-2 py-0.5 rounded"
                  style={{
                    backgroundColor: 'var(--color-mono-bg)',
                    color: 'var(--color-ink)',
                    border: '1px solid var(--color-sand)',
                  }}
                >
                  {dep}
                </code>
              ))}
            </div>
          </div>
        )}

        {/* Download buttons */}
        <div className="flex flex-col gap-2 pt-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => downloadText(generatePythonScaffold(paper), `scaffold_${paper.id}.py`)}
            className="w-full"
          >
            ↓ Download Scaffold
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => downloadText(generateTests(paper), `tests_${paper.id}.py`)}
            className="w-full"
          >
            ↓ Download Tests
          </Button>
        </div>
      </div>

      {/* ── Right pane (60%) ───────────────────────────────────────────────── */}
      <div
        className="flex-1 overflow-y-auto flex flex-col"
        style={{ backgroundColor: 'var(--color-bg)' }}
      >
        {/* Scaffold editor */}
        <div className="flex flex-col flex-1 p-6 gap-3 min-h-0">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2
              className="font-serif font-semibold text-base"
              style={{ color: 'var(--color-ink)' }}
            >
              Generated Code Scaffold
            </h2>
            <Badge variant="warning"># AUTO-GENERATED — Review before use</Badge>
          </div>

          {/* Scaffold Monaco editor */}
          <div
            className="rounded border overflow-hidden"
            style={{ borderColor: 'var(--color-sand)', height: '340px' }}
          >
            <MonacoEditor
              language="python"
              theme="vs"
              value={scaffoldCode}
              onChange={(v) => setScaffoldCode(v ?? '')}
              options={{
                fontSize: 13,
                fontFamily: 'JetBrains Mono, Menlo, monospace',
                minimap: { enabled: false },
                wordWrap: 'on',
                readOnly: false,
                scrollBeyondLastLine: false,
              }}
            />
          </div>
        </div>

        {/* Tests editor */}
        <div className="flex flex-col px-6 pb-4 gap-3">
          <h3
            className="font-serif font-semibold text-sm"
            style={{ color: 'var(--color-ink)' }}
          >
            Generated Tests
          </h3>

          <div
            className="rounded border overflow-hidden"
            style={{ borderColor: 'var(--color-sand)', height: '260px' }}
          >
            <MonacoEditor
              language="python"
              theme="vs"
              value={testsCode}
              onChange={(v) => setTestsCode(v ?? '')}
              options={{
                fontSize: 13,
                fontFamily: 'JetBrains Mono, Menlo, monospace',
                minimap: { enabled: false },
                wordWrap: 'on',
                readOnly: false,
                scrollBeyondLastLine: false,
              }}
            />
          </div>
        </div>

        {/* Test run simulation */}
        <div className="px-6 pb-8 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3
              className="font-sans text-sm font-medium"
              style={{ color: 'var(--color-ink)' }}
            >
              Test run status
            </h3>
            <Button
              variant="secondary"
              size="sm"
              onClick={runTests}
              loading={testRunning}
              disabled={testRunning}
            >
              Run Tests (Simulated)
            </Button>
          </div>

          {(testLogs.length > 0 || testDone) && (
            <pre
              className="p-3 rounded text-[11px] font-mono overflow-x-auto"
              style={{
                backgroundColor: 'var(--color-mono-bg)',
                color: 'var(--color-ink)',
                border: '1px solid var(--color-sand)',
                minHeight: '80px',
              }}
            >
              {testLogs.map((line, i) => (
                <span key={i} className="block">
                  {line}
                </span>
              ))}
              {testDone && (
                <span
                  className="block font-mono font-medium mt-1"
                  style={{ color: 'var(--color-green)' }}
                >
                  ✓ 3 tests passed
                </span>
              )}
            </pre>
          )}
        </div>
      </div>
    </div>
    </PageTransition>
  );
}
