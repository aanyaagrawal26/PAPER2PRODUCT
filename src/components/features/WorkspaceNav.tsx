'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { useState } from 'react';

// ─── Nav data ────────────────────────────────────────────────────────────────

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface NavSection {
  heading: string;
  items: NavItem[];
}

const OverviewIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
    <rect x="9" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
    <rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
    <rect x="9" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const PapersIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3 2h7l3 3v9H3V2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M10 2v3h3" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <line x1="5" y1="7" x2="11" y2="7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="5" y1="10" x2="9" y2="10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

const GraphIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="8" cy="8" r="1.5" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="2.5" cy="4" r="1.5" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="13.5" cy="4" r="1.5" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="2.5" cy="12" r="1.5" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="13.5" cy="12" r="1.5" stroke="currentColor" strokeWidth="1.5" />
    <line x1="4" y1="4" x2="6.5" y2="6.8" stroke="currentColor" strokeWidth="1.2" />
    <line x1="12" y1="4" x2="9.5" y2="6.8" stroke="currentColor" strokeWidth="1.2" />
    <line x1="4" y1="12" x2="6.5" y2="9.2" stroke="currentColor" strokeWidth="1.2" />
    <line x1="12" y1="12" x2="9.5" y2="9.2" stroke="currentColor" strokeWidth="1.2" />
  </svg>
);

const ExperimentsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M6 2v5L3 13h10L10 7V2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="5" y1="2" x2="11" y2="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="7.5" cy="10.5" r="1" fill="currentColor" />
  </svg>
);

const AlgorithmsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <rect x="1" y="1" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <line x1="4" y1="5" x2="12" y2="5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="4" y1="8" x2="10" y2="8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="4" y1="11" x2="8" y2="11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

const DatasetsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <ellipse cx="8" cy="4" rx="5" ry="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M3 4v4c0 1.1 2.24 2 5 2s5-.9 5-2V4" stroke="currentColor" strokeWidth="1.5" />
    <path d="M3 8v4c0 1.1 2.24 2 5 2s5-.9 5-2V8" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const ImplementationIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <polyline points="2,5 6,8 2,11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="8" y1="11" x2="14" y2="11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const CodeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <polyline points="5,4 1,8 5,12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <polyline points="11,4 15,8 11,12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="9" y1="3" x2="7" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const RunsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
    <polyline points="6,5 11,8 6,11" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
  </svg>
);

const MetricsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <line x1="2" y1="13" x2="14" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <polyline points="2,10 5,6 8,8 11,4 14,5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ReportsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <rect x="2" y="1" width="10" height="14" rx="1" stroke="currentColor" strokeWidth="1.5" />
    <line x1="5" y1="5" x2="9" y2="5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="5" y1="8" x2="9" y2="8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="5" y1="11" x2="7" y2="11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="12.5" cy="12.5" r="2.5" fill="var(--color-bg-secondary)" stroke="currentColor" strokeWidth="1.2" />
    <line x1="11.5" y1="12.5" x2="13.5" y2="12.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    <line x1="12.5" y1="11.5" x2="12.5" y2="13.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

const sections: NavSection[] = [
  {
    heading: 'WORKSPACE',
    items: [
      { label: 'Overview', href: '/workspace', icon: <OverviewIcon /> },
      { label: 'My Papers', href: '/workspace/papers', icon: <PapersIcon /> },
      { label: 'Research Graph', href: '/workspace/graph', icon: <GraphIcon /> },
      { label: 'Experiments', href: '/workspace/experiments', icon: <ExperimentsIcon /> },
    ],
  },
  {
    heading: 'ENGINEERING',
    items: [
      { label: 'Algorithms', href: '/workspace/algorithms', icon: <AlgorithmsIcon /> },
      { label: 'Datasets', href: '/workspace/datasets', icon: <DatasetsIcon /> },
      { label: 'Implementation Plans', href: '/workspace/implementation', icon: <ImplementationIcon /> },
      { label: 'Code & Tests', href: '/workspace/code', icon: <CodeIcon /> },
    ],
  },
  {
    heading: 'VALIDATION',
    items: [
      { label: 'Reproduction Runs', href: '/workspace/runs', icon: <RunsIcon /> },
      { label: 'Metrics Comparison', href: '/workspace/metrics', icon: <MetricsIcon /> },
      { label: 'Research Reports', href: '/workspace/reports', icon: <ReportsIcon /> },
    ],
  },
];

// Bottom tab items (mobile) — first 4 main items
const mobileTabItems = [
  sections[0].items[0],
  sections[0].items[1],
  sections[0].items[2],
  sections[0].items[3],
];

// ─── Component ───────────────────────────────────────────────────────────────

export default function WorkspaceNav() {
  const pathname = usePathname();
  const [hovered, setHovered] = useState(false);

  const isActive = (href: string) => {
    if (href === '/workspace') return pathname === '/workspace';
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Desktop rail */}
      <motion.nav
        initial={false}
        animate={{ width: hovered ? 220 : 64 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        className="hidden md:flex flex-col h-full shrink-0 overflow-hidden border-r border-[var(--color-sand)]"
        style={{ backgroundColor: 'var(--color-bg-secondary)' }}
        aria-label="Workspace navigation"
      >
        {/* Logo mark */}
        <div className="h-14 flex items-center px-4 border-b border-[var(--color-sand)] shrink-0">
          <span
            className="font-serif font-black text-[var(--color-green)] whitespace-nowrap overflow-hidden"
            style={{ fontSize: '1.1rem', letterSpacing: '-0.01em' }}
          >
            {hovered ? 'P2P' : 'P'}
          </span>
        </div>

        {/* Nav sections */}
        <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-6">
          {sections.map((section) => (
            <div key={section.heading}>
              <motion.p
                animate={{ opacity: hovered ? 1 : 0 }}
                transition={{ duration: 0.15 }}
                className="px-4 mb-1 text-[10px] font-sans font-semibold tracking-widest text-[var(--color-warm-grey)]"
              >
                {section.heading}
              </motion.p>

              {section.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={[
                      'relative flex items-center h-9 px-4 gap-3 text-sm font-sans transition-colors duration-150',
                      active
                        ? 'text-[var(--color-green)] font-medium'
                        : 'text-[var(--color-graphite)] hover:text-[var(--color-ink)]',
                    ].join(' ')}
                    title={!hovered ? item.label : undefined}
                  >
                    {/* Active left border */}
                    {active && (
                      <motion.span
                        layoutId="nav-active-bar"
                        className="absolute left-0 top-1 bottom-1 w-[3px] rounded-r-full bg-[var(--color-green)]"
                      />
                    )}

                    {/* Icon */}
                    <span className="shrink-0 w-4 h-4 flex items-center justify-center">
                      {item.icon}
                    </span>

                    {/* Label */}
                    <motion.span
                      animate={{ opacity: hovered ? 1 : 0, x: hovered ? 0 : -4 }}
                      transition={{ duration: 0.15 }}
                      className="whitespace-nowrap overflow-hidden text-ellipsis"
                    >
                      {item.label}
                    </motion.span>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </motion.nav>

      {/* Mobile bottom tab bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex border-t border-[var(--color-sand)]"
        style={{ backgroundColor: 'var(--color-bg-secondary)' }}
        aria-label="Mobile navigation"
      >
        {mobileTabItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                'flex-1 flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-sans transition-colors duration-150',
                active
                  ? 'text-[var(--color-green)] font-medium'
                  : 'text-[var(--color-graphite)]',
              ].join(' ')}
            >
              <span className="w-5 h-5 flex items-center justify-center">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
