'use client';

import { useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { parsePDF } from '@/lib/pdfParser';
import {
  extractTitle,
  extractAuthors,
  extractAbstract,
  extractAlgorithms,
  extractDatasets,
  extractMetrics,
  extractYear,
} from '@/lib/extractionHeuristics';
import { useStore } from '@/store';
import { samplePaper } from '@/data/samplePaper';
import type { ResearchPaper } from '@/types';

// ─── Pipeline visualization ─────────────────────────────────────────────────

const PIPELINE_NODES = [
  'RESEARCH PAPER',
  'ALGORITHM',
  'IMPLEMENTATION',
  'EXPERIMENT',
  'REPRODUCTION',
];

function PipelineViz() {
  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="min-w-[560px] relative flex items-center justify-between gap-0">
        {PIPELINE_NODES.map((label, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + i * 0.15, duration: 0.4, ease: 'easeOut' }}
            className="flex items-center"
          >
            {/* Node */}
            <div
              className="relative flex flex-col items-center gap-1.5"
              style={{ zIndex: 1 }}
            >
              <div
                className="px-3 py-1.5 border rounded text-[10px] font-mono font-medium tracking-wider whitespace-nowrap"
                style={{
                  borderColor: 'var(--color-green)',
                  color: 'var(--color-green)',
                  backgroundColor: 'var(--color-green-light)',
                  opacity: 0.9,
                }}
              >
                {label}
              </div>
              {/* Step dot */}
              <div
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: 'var(--color-green)' }}
              />
            </div>

            {/* Animated dashed connector (not after last node) */}
            {i < PIPELINE_NODES.length - 1 && (
              <motion.svg
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.55 + i * 0.15, duration: 0.3 }}
                width="48"
                height="20"
                viewBox="0 0 48 20"
                className="shrink-0 mx-1"
                aria-hidden="true"
              >
                <motion.line
                  x1="0"
                  y1="10"
                  x2="48"
                  y2="10"
                  stroke="var(--color-sage)"
                  strokeWidth="1.5"
                  strokeDasharray="5 3"
                  strokeLinecap="round"
                  initial={{ strokeDashoffset: 48 }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{
                    delay: 0.6 + i * 0.15,
                    duration: 0.5,
                    ease: 'easeOut',
                  }}
                />
                <motion.polygon
                  points="44,7 48,10 44,13"
                  fill="var(--color-sage)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.9 + i * 0.15, duration: 0.2 }}
                />
              </motion.svg>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ─── Live stats strip ────────────────────────────────────────────────────────

function StatsStrip() {
  const papers = useStore((s) => s.papers);
  const experiments = useStore((s) => s.experiments);

  const algorithmCount = papers.reduce((acc, p) => acc + (p.algorithms?.length ?? 0), 0);

  const stats = [
    { number: papers.length, label: 'Research Papers' },
    { number: algorithmCount, label: 'Algorithms Identified' },
    { number: experiments.length, label: 'Experiments Run' },
  ];

  return (
    <div
      className="border-t border-b py-6 flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-16"
      style={{ borderColor: 'var(--color-sand)' }}
    >
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-col items-center gap-1">
          <span
            className="font-mono text-3xl font-medium leading-none"
            style={{ color: 'var(--color-green)' }}
          >
            {stat.number}
          </span>
          <span
            className="font-sans text-xs tracking-wide uppercase"
            style={{ color: 'var(--color-graphite)' }}
          >
            {stat.label}
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── Upload dropzone ─────────────────────────────────────────────────────────

function UploadZone() {
  const router = useRouter();
  const addPaper = useStore((s) => s.addPaper);

  const [status, setStatus] = useState<'idle' | 'processing' | 'done' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const processFile = useCallback(
    async (file: File) => {
      setStatus('processing');
      setProgress(10);
      setFileName(file.name);
      setFileSize((file.size / 1024).toFixed(0) + ' KB');
      setErrorMsg('');

      try {
        setProgress(25);
        const { text, pageCount } = await parsePDF(file);
        setProgress(55);

        const paperId = `paper-${Date.now()}`;
        const title = extractTitle(text);
        const authors = extractAuthors(text);
        const abstract = extractAbstract(text);
        const year = extractYear(text);
        const algorithms = extractAlgorithms(text, paperId);
        const datasets = extractDatasets(text, paperId);
        const metrics = extractMetrics(text, paperId);

        setProgress(80);

        const paper: ResearchPaper = {
          id: paperId,
          title,
          authors,
          year,
          abstract,
          domain: 'Extracted — review for accuracy',
          problemStatement: '',
          methodology: '',
          contributions: [],
          limitations: [],
          algorithms,
          datasets,
          metrics,
          rawText: text.slice(0, 20000),
          fileName: file.name,
          uploadedAt: new Date().toISOString(),
          status: 'ready',
        };

        // unused var — just to suppress lint; pageCount is informational
        void pageCount;

        addPaper(paper);
        setProgress(100);
        setStatus('done');

        setTimeout(() => router.push(`/workspace/papers/${paperId}`), 400);
      } catch {
        setStatus('error');
        setErrorMsg('Failed to parse the PDF. Please try another file.');
      }
    },
    [addPaper, router]
  );

  const onDrop = useCallback(
    (accepted: File[], rejected: { file: File }[]) => {
      if (rejected.length > 0) {
        setStatus('error');
        setErrorMsg('Only PDF files are accepted.');
        return;
      }
      if (accepted.length > 0) {
        processFile(accepted[0]);
      }
    },
    [processFile]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false,
    disabled: status === 'processing',
  });

  return (
    <div className="w-full max-w-xl mx-auto">
      <div
        {...getRootProps()}
        className={[
          'relative rounded-lg border-2 border-dashed p-10 flex flex-col items-center gap-3 cursor-pointer transition-colors duration-200',
          isDragActive
            ? 'border-[var(--color-green)] bg-[var(--color-green-light)]'
            : status === 'error'
            ? 'border-[var(--color-vermilion)] bg-[#fdf4f2]'
            : 'border-[var(--color-sand)] bg-[var(--color-mono-bg)]',
          status === 'processing' ? 'pointer-events-none' : '',
        ].join(' ')}
      >
        <input {...getInputProps()} />

        {/* Upload icon */}
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          style={{ color: status === 'error' ? 'var(--color-vermilion)' : 'var(--color-green)' }}
        >
          <path
            d="M16 21V11M16 11l-4 4M16 11l4 4"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6 24a4 4 0 010-8h.5A7 7 0 0123 14a5 5 0 014 5H26a4 4 0 010 8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {status === 'idle' || status === 'error' ? (
          <>
            <p className="font-sans font-medium text-sm text-center" style={{ color: 'var(--color-ink)' }}>
              {isDragActive ? 'Release to upload' : 'Drop a research paper PDF here'}
            </p>
            <p className="font-sans text-xs" style={{ color: 'var(--color-graphite)' }}>
              or click to browse
            </p>
            {status === 'error' && (
              <p className="font-sans text-xs font-medium" style={{ color: 'var(--color-vermilion)' }}>
                {errorMsg}
              </p>
            )}
          </>
        ) : status === 'processing' ? (
          <div className="w-full flex flex-col items-center gap-3">
            <p className="font-sans text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
              Extracting from {fileName}
            </p>
            <div className="w-full max-w-xs h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-sand)' }}>
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: 'var(--color-green)' }}
                initial={{ width: '0%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </div>
            <p className="font-mono text-xs" style={{ color: 'var(--color-graphite)' }}>
              {progress}%
            </p>
          </div>
        ) : (
          <p className="font-sans text-sm font-medium" style={{ color: 'var(--color-green)' }}>
            ✓ Done — redirecting…
          </p>
        )}
      </div>

      {/* File meta */}
      {(status === 'processing' || status === 'done') && fileName && (
        <p className="mt-2 text-center font-mono text-xs" style={{ color: 'var(--color-graphite)' }}>
          {fileName} · {fileSize}
        </p>
      )}
    </div>
  );
}

// ─── Sample paper CTA ────────────────────────────────────────────────────────

function SamplePaperButton() {
  const router = useRouter();
  const addPaper = useStore((s) => s.addPaper);
  const papers = useStore((s) => s.papers);

  const handleClick = () => {
    const alreadyExists = papers.some((p) => p.id === samplePaper.id);
    if (!alreadyExists) {
      addPaper(samplePaper);
    }
    router.push(`/workspace/papers/${samplePaper.id}`);
  };

  return (
    <button
      onClick={handleClick}
      className="font-sans text-sm font-medium underline underline-offset-4 transition-colors duration-150"
      style={{ color: 'var(--color-graphite)' }}
    >
      Explore a sample paper
    </button>
  );
}

// ─── Main landing page ────────────────────────────────────────────────────────

export default function LandingClient() {
  const descriptionRef = useRef<HTMLDivElement>(null);

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-ink)' }}
    >
      {/* ── Top bar ── */}
      <header className="w-full px-6 md:px-12 h-14 flex items-center justify-between shrink-0 border-b" style={{ borderColor: 'var(--color-sand)' }}>
        <span
          className="font-serif font-black"
          style={{ fontSize: '1.5rem', color: 'var(--color-green)', letterSpacing: '-0.01em' }}
        >
          P2P
        </span>
        <div className="flex items-center gap-3">
          <Link
            href="/workspace"
            className="font-sans text-sm font-medium px-4 py-1.5 rounded border transition-colors duration-150"
            style={{
              borderColor: 'var(--color-sand)',
              color: 'var(--color-graphite)',
            }}
          >
            Sign in
          </Link>
          <Link
            href="/workspace"
            className="font-sans text-sm font-medium px-4 py-1.5 rounded transition-colors duration-150"
            style={{
              backgroundColor: 'var(--color-green)',
              color: 'var(--color-bg)',
            }}
          >
            Start project
          </Link>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="flex-1 w-full px-6 md:px-12 pt-16 pb-10 flex flex-col items-center text-center gap-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="flex flex-col items-center gap-4 max-w-3xl"
        >
          <h1
            className="font-serif leading-tight tracking-tight"
            style={{
              fontSize: 'clamp(2.5rem, 7vw, 4.5rem)',
              fontWeight: 900,
              color: 'var(--color-ink)',
            }}
          >
            Research doesn't end at discovery.
          </h1>

          <p
            className="font-serif italic"
            style={{
              fontSize: 'clamp(1.1rem, 2.5vw, 1.5rem)',
              color: 'var(--color-graphite)',
            }}
          >
            It begins when you reproduce it.
          </p>

          <p
            className="font-sans text-base leading-relaxed max-w-xl"
            style={{ color: 'var(--color-graphite)' }}
          >
            An intelligent research engineering environment that transforms scientific papers
            into implementation plans, executable code, and reproducible experiments.
          </p>
        </motion.div>

        {/* Pipeline */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="w-full max-w-3xl"
        >
          <PipelineViz />
        </motion.div>

        {/* Upload */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.5, ease: 'easeOut' }}
          className="w-full max-w-xl"
          ref={descriptionRef}
        >
          <UploadZone />
        </motion.div>

        {/* CTA row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.4 }}
          className="flex flex-col sm:flex-row items-center gap-4"
        >
          <Link
            href="/workspace"
            className="font-sans text-sm font-semibold px-6 py-2.5 rounded transition-colors duration-150"
            style={{
              backgroundColor: 'var(--color-ink)',
              color: 'var(--color-bg)',
            }}
          >
            Start a research project
          </Link>
          <SamplePaperButton />
        </motion.div>
      </section>

      {/* ── Stats strip ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.0, duration: 0.5 }}
      >
        <StatsStrip />
      </motion.div>

      {/* ── Footer ── */}
      <footer className="py-6 text-center">
        <p
          className="font-sans text-xs"
          style={{ color: 'var(--color-graphite)' }}
        >
          Paper2Product — From Research to Reproducible Reality
        </p>
      </footer>
    </div>
  );
}
