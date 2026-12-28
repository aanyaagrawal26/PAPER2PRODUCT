'use client';

import { use, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useStore } from '@/store';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { Experiment } from '@/types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function statusVariant(
  status: Experiment['status']
): 'default' | 'success' | 'warning' | 'error' {
  if (status === 'completed') return 'success';
  if (status === 'running') return 'warning';
  if (status === 'failed') return 'error';
  return 'default';
}

function formatStatusLabel(status: Experiment['status']): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

// ─── Fake log lines for simulated run ────────────────────────────────────────

function makeSimulatedLogLines(): string[] {
  const now = new Date();
  const ts = (offsetMs: number) => {
    const d = new Date(now.getTime() + offsetMs);
    return `[${d.toISOString().replace('T', ' ').slice(0, 19)}]`;
  };
  return [
    `${ts(0)} Starting simulated experiment run…`,
    `${ts(1000)} Loading dataset (ImageNet-2012, seed=42)`,
    `${ts(2000)} Running forward pass — batch 1/4`,
    `${ts(3000)} Running forward pass — batch 2/4`,
    `${ts(4000)} Running forward pass — batch 3/4`,
    `${ts(5000)} Running forward pass — batch 4/4`,
    `${ts(6000)} Computing metrics — Top-1 Accuracy, Top-5 Accuracy, Top-5 Error Rate`,
    `${ts(7000)} Run complete. Results logged.`,
  ];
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
        Experiment not found
      </h1>
      <p className="font-sans text-sm" style={{ color: 'var(--color-graphite)' }}>
        This experiment doesn&apos;t exist in your workspace.
      </p>
      <Link
        href="/workspace/experiments"
        className="font-sans text-sm underline underline-offset-2"
        style={{ color: 'var(--color-green)' }}
      >
        ← Back to Experiments
      </Link>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ExperimentStudioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const experiment = useStore((s) => s.experiments.find((e) => e.id === id));
  const papers = useStore((s) => s.papers);
  const updateExperiment = useStore((s) => s.updateExperiment);

  const paper = experiment ? papers.find((p) => p.id === experiment.paperId) : undefined;

  // Simulated run state
  const [simRunning, setSimRunning] = useState(false);

  const runSimulation = useCallback(() => {
    if (!experiment || simRunning) return;
    setSimRunning(true);
    const lines = makeSimulatedLogLines();
    let i = 0;

    const appendLine = () => {
      if (i < lines.length) {
        const line = lines[i];
        updateExperiment(id, {
          logs: [...(experiment.logs ?? []), line],
        });
        i++;
        setTimeout(appendLine, 100);
      } else {
        setSimRunning(false);
      }
    };

    setTimeout(appendLine, 100);
  }, [experiment, id, simRunning, updateExperiment]);

  if (!experiment) return <NotFound />;

  // ── Derived data ───────────────────────────────────────────────────────────

  const hasDemo = experiment.reproducedMetrics.some((m) => m.isDemo);

  // Build chart data for metrics that have both reported and reproduced values
  const chartData = experiment.reportedMetrics
    .map((rm) => {
      const repro = experiment.reproducedMetrics.find((r) => r.name === rm.name);
      const paperVal = parseFloat(rm.value);
      const reproVal = repro ? parseFloat(repro.value) : NaN;
      if (isNaN(paperVal) || isNaN(reproVal)) return null;
      return {
        name: rm.name,
        Paper: paperVal,
        Reproduced: reproVal,
      };
    })
    .filter((d): d is { name: string; Paper: number; Reproduced: number } => d !== null);

  const { seed, datasetVersion, environment, epochs, learningRate, batchSize } = experiment.config;

  return (
    <div
      className="min-h-full p-6 md:p-10 flex flex-col gap-10"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-3">
        {/* Back link */}
        <Link
          href="/workspace/experiments"
          className="font-sans text-xs inline-flex items-center gap-1 transition-colors duration-150"
          style={{ color: 'var(--color-graphite)' }}
        >
          ← Experiments
        </Link>

        <div className="flex flex-col gap-1">
          <h1
            className="font-serif font-black leading-tight"
            style={{ fontSize: 'clamp(1.6rem, 4vw, 2.2rem)', color: 'var(--color-ink)' }}
          >
            {experiment.name}
          </h1>

          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant={statusVariant(experiment.status)}>
              {formatStatusLabel(experiment.status)}
            </Badge>
            {paper && (
              <span className="font-sans text-xs" style={{ color: 'var(--color-graphite)' }}>
                Paper:{' '}
                <Link
                  href={`/workspace/papers/${paper.id}`}
                  className="underline underline-offset-2"
                  style={{ color: 'var(--color-green)' }}
                >
                  {paper.title}
                </Link>
              </span>
            )}
          </div>
        </div>

        {/* Demo notice banner */}
        {hasDemo && (
          <div
            className="rounded px-4 py-3 font-sans text-xs leading-relaxed"
            style={{
              backgroundColor: 'var(--color-sand)',
              color: 'var(--color-graphite)',
              border: '1px solid var(--color-warm-grey)',
            }}
          >
            <strong style={{ color: 'var(--color-ink)' }}>DEMO DATA</strong> — Some reproduced
            values are illustrative demo data. See labels on each metric.
          </div>
        )}
      </div>

      {/* ── Metrics comparison ─────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4">
        <h2
          className="font-mono font-medium text-xs tracking-widest uppercase"
          style={{ color: 'var(--color-warm-grey)' }}
        >
          Metrics Comparison
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Paper Reports card */}
          <div
            className="p-5 rounded-lg border flex flex-col gap-3"
            style={{
              borderColor: 'var(--color-sand)',
              backgroundColor: 'var(--color-bg-secondary)',
            }}
          >
            <p
              className="font-mono text-[10px] tracking-widest uppercase font-medium"
              style={{ color: 'var(--color-warm-grey)', fontVariant: 'small-caps' }}
            >
              Paper Reports
            </p>
            {experiment.reportedMetrics.map((m) => (
              <div key={m.id} className="border-b pb-2" style={{ borderColor: 'var(--color-sand)' }}>
                <p
                  className="font-mono text-[10px] tracking-wide uppercase"
                  style={{ color: 'var(--color-graphite)', fontVariant: 'small-caps' }}
                >
                  {m.name}
                </p>
                <p
                  className="font-serif text-2xl font-bold leading-tight mt-0.5"
                  style={{ color: 'var(--color-ink)' }}
                >
                  {m.value}
                  {m.unit && (
                    <span className="font-sans text-sm font-normal ml-1" style={{ color: 'var(--color-graphite)' }}>
                      {m.unit}
                    </span>
                  )}
                </p>
              </div>
            ))}
          </div>

          {/* Reproduced card */}
          <div
            className="p-5 rounded-lg border flex flex-col gap-3"
            style={{
              borderColor: 'var(--color-sand)',
              backgroundColor: 'var(--color-bg-secondary)',
            }}
          >
            <p
              className="font-mono text-[10px] tracking-widest uppercase font-medium"
              style={{ color: 'var(--color-warm-grey)', fontVariant: 'small-caps' }}
            >
              Reproduced
            </p>
            {experiment.reportedMetrics.map((rm) => {
              const repro = experiment.reproducedMetrics.find((r) => r.name === rm.name);
              const reportedNum = parseFloat(rm.value);
              const reproNum = repro ? parseFloat(repro.value) : NaN;
              const delta = !isNaN(reportedNum) && !isNaN(reproNum) ? reproNum - reportedNum : null;

              return (
                <div key={rm.id} className="border-b pb-2" style={{ borderColor: 'var(--color-sand)' }}>
                  <p
                    className="font-mono text-[10px] tracking-wide uppercase"
                    style={{ color: 'var(--color-graphite)', fontVariant: 'small-caps' }}
                  >
                    {rm.name}
                  </p>

                  {repro ? (
                    <div className="flex items-baseline gap-2 flex-wrap mt-0.5">
                      <p
                        className="font-serif text-2xl font-bold leading-tight"
                        style={{ color: 'var(--color-ink)' }}
                      >
                        {repro.value}
                        {repro.unit && (
                          <span className="font-sans text-sm font-normal ml-1" style={{ color: 'var(--color-graphite)' }}>
                            {repro.unit}
                          </span>
                        )}
                      </p>
                      {repro.isDemo && (
                        <span
                          className="font-sans text-xs italic"
                          style={{ color: 'var(--color-sage)' }}
                        >
                          (demo)
                        </span>
                      )}
                      {delta !== null && (
                        <span
                          className="font-mono text-xs"
                          style={{
                            color: delta >= 0 ? 'var(--color-green)' : 'var(--color-vermilion)',
                          }}
                        >
                          {delta >= 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(2)}
                          {rm.unit}
                        </span>
                      )}
                    </div>
                  ) : (
                    <p
                      className="font-serif text-2xl font-bold leading-tight mt-0.5"
                      style={{ color: 'var(--color-warm-grey)' }}
                    >
                      N/A
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bar chart */}
        {chartData.length > 0 && (
          <div
            className="p-5 rounded-lg border flex flex-col gap-3"
            style={{
              borderColor: 'var(--color-sand)',
              backgroundColor: 'var(--color-bg-secondary)',
            }}
          >
            <p
              className="font-serif font-semibold text-sm"
              style={{ color: 'var(--color-ink)' }}
            >
              Paper-Reported vs Reproduced Metrics
            </p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
                barCategoryGap="30%"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-sand)" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', fill: 'var(--color-graphite)' }}
                  axisLine={{ stroke: 'var(--color-sand)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', fill: 'var(--color-graphite)' }}
                  axisLine={{ stroke: 'var(--color-sand)' }}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    fontFamily: 'JetBrains Mono',
                    fontSize: 11,
                    backgroundColor: 'var(--color-bg)',
                    border: '1px solid var(--color-sand)',
                  }}
                />
                <Legend
                  wrapperStyle={{ fontFamily: 'JetBrains Mono', fontSize: 11 }}
                />
                <Bar dataKey="Paper" fill="#3D6B4F" radius={[2, 2, 0, 0]} />
                <Bar dataKey="Reproduced" fill="#8FA896" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <p
              className="font-sans text-[11px] italic"
              style={{ color: 'var(--color-warm-grey)' }}
            >
              Demo values are illustrative only and do not represent actual reproduced results.
            </p>
          </div>
        )}
      </div>

      {/* ── Experimental configuration ─────────────────────────────────────── */}
      <div className="flex flex-col gap-3">
        <h2
          className="font-mono font-medium text-xs tracking-widest uppercase"
          style={{ color: 'var(--color-warm-grey)' }}
        >
          Experimental Configuration
        </h2>

        <div
          className="rounded-lg border overflow-hidden"
          style={{ borderColor: 'var(--color-sand)' }}
        >
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: 'var(--color-bg-secondary)' }}>
                <th
                  className="font-mono text-[10px] tracking-widest uppercase text-left px-4 py-2"
                  style={{ color: 'var(--color-warm-grey)', borderBottom: '1px solid var(--color-sand)' }}
                >
                  Parameter
                </th>
                <th
                  className="font-mono text-[10px] tracking-widest uppercase text-left px-4 py-2"
                  style={{ color: 'var(--color-warm-grey)', borderBottom: '1px solid var(--color-sand)' }}
                >
                  Value
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                { param: 'Random Seed', value: String(seed) },
                { param: 'Dataset Version', value: datasetVersion },
                { param: 'Environment', value: environment },
                ...(epochs !== undefined ? [{ param: 'Epochs', value: String(epochs) }] : []),
                ...(learningRate !== undefined
                  ? [{ param: 'Learning Rate', value: String(learningRate) }]
                  : []),
                ...(batchSize !== undefined ? [{ param: 'Batch Size', value: String(batchSize) }] : []),
              ].map((row, i) => (
                <tr
                  key={row.param}
                  style={{ backgroundColor: i % 2 === 0 ? 'var(--color-bg)' : 'var(--color-bg-secondary)' }}
                >
                  <td
                    className="font-sans text-xs px-4 py-2.5"
                    style={{ color: 'var(--color-graphite)', borderBottom: '1px solid var(--color-sand)' }}
                  >
                    {row.param}
                  </td>
                  <td
                    className="font-mono text-xs px-4 py-2.5"
                    style={{ color: 'var(--color-ink)', borderBottom: '1px solid var(--color-sand)' }}
                  >
                    {row.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Execution logs ─────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2
            className="font-mono font-medium text-xs tracking-widest uppercase"
            style={{ color: 'var(--color-warm-grey)' }}
          >
            Execution Logs
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={runSimulation}
            loading={simRunning}
            disabled={simRunning}
          >
            Simulated Run
          </Button>
        </div>

        <pre
          className="p-4 rounded-lg font-mono text-[11px] overflow-y-auto leading-relaxed"
          style={{
            backgroundColor: 'var(--color-mono-bg)',
            color: 'var(--color-ink)',
            border: '1px solid var(--color-sand)',
            maxHeight: '220px',
          }}
        >
          {experiment.logs.length === 0 ? (
            <span style={{ color: 'var(--color-warm-grey)' }}>No logs yet.</span>
          ) : (
            experiment.logs.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))
          )}
        </pre>
      </div>

      {/* ── Reproduction status ────────────────────────────────────────────── */}
      <div className="flex flex-col gap-3">
        <h2
          className="font-mono font-medium text-xs tracking-widest uppercase"
          style={{ color: 'var(--color-warm-grey)' }}
        >
          Reproduction Status
        </h2>

        {experiment.status === 'completed' && (
          <div
            className="inline-flex items-center gap-3 px-6 py-4 rounded-lg self-start"
            style={{ backgroundColor: '#C8D9CE', border: '1px solid #8FA896' }}
          >
            <span className="text-2xl" aria-hidden="true">✓</span>
            <span
              className="font-mono font-bold text-lg tracking-widest uppercase"
              style={{ color: '#3D6B4F' }}
            >
              REPRODUCED
            </span>
          </div>
        )}

        {experiment.status === 'failed' && (
          <div
            className="inline-flex items-center gap-3 px-6 py-4 rounded-lg self-start"
            style={{ backgroundColor: '#f5d5cd', border: '1px solid #e09080' }}
          >
            <span className="text-2xl" aria-hidden="true">✗</span>
            <span
              className="font-mono font-bold text-lg tracking-widest uppercase"
              style={{ color: '#C0472A' }}
            >
              REPRODUCTION FAILED
            </span>
          </div>
        )}

        {(experiment.status === 'pending' || experiment.status === 'running') && (
          <div
            className="inline-flex items-center gap-3 px-6 py-4 rounded-lg self-start"
            style={{ backgroundColor: 'var(--color-bg-secondary)', border: '1px solid var(--color-sand)' }}
          >
            <span className="text-2xl" aria-hidden="true">⏳</span>
            <span
              className="font-mono font-bold text-lg tracking-widest uppercase"
              style={{ color: 'var(--color-graphite)' }}
            >
              {experiment.status === 'running' ? 'RUNNING' : 'PENDING REPRODUCTION'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
