# Paper2Product

**From Research to Reproducible Reality.**

Paper2Product is a research engineering environment that transforms academic research papers into implementation plans, executable code scaffolds, and reproducibility experiments — entirely in the browser, with no backend required.

---

## Table of Contents

- [Overview](#overview)
- [Live Demo](#live-demo)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Installation & Local Setup](#installation--local-setup)
- [The Research-to-Reproduction Workflow](#the-research-to-reproduction-workflow)
- [Honest Capability Disclosure](#honest-capability-disclosure)
- [Current Limitations](#current-limitations)
- [Future Scope](#future-scope)
- [Contributing](#contributing)

---

## Overview

Academic research often ends at publication. Reproducing results — the most important step for scientific progress — requires significant engineering effort that most researchers don't have tooling for.

Paper2Product provides a structured engineering environment that:

1. Accepts research paper PDFs and extracts structured information using client-side heuristics
2. Builds a knowledge graph connecting papers, algorithms, datasets, metrics, implementations and experiments
3. Generates step-by-step implementation plans with Python code scaffolds
4. Tracks reproduction experiments and compares reported vs reproduced results
5. Exports structured research reports as JSON

Everything runs in the browser. No server, no database, no API keys required.

---

## Live Demo

🔗 **[paper2product.vercel.app](https://paper2product.vercel.app)** *(deployment URL)*

---

## Features

### Research Paper Library
- Drag-and-drop PDF upload parsed entirely client-side using PDF.js
- Heuristic extraction of title, authors, year, abstract, algorithms, datasets and metrics
- Searchable, filterable, sortable paper collection
- Full paper analysis view with two-column editorial layout and reading progress

### Research Knowledge Graph
- Interactive D3 force-directed graph connecting all entities across your workspace
- Six node types with distinct shapes: papers (circle), algorithms (diamond), datasets (square), metrics (triangle), implementations (hexagon), experiments (outlined hexagon)
- Zoom, pan, drag, fit-to-screen, reset layout
- Node selection with connected-entity inspector
- Search and category filter
- Always-visible inspector panel showing legend and graph statistics when nothing is selected

### Implementation Lab
- Auto-generated Python scaffolds derived from extracted algorithm steps
- Step-by-step implementation checklists that persist across sessions
- Monaco code editor with syntax highlighting (editable, not read-only)
- Automated pytest stub generation
- Simulated test run with per-line output

### Experiment & Reproducibility Studio
- Side-by-side comparison of paper-reported vs reproduced metrics
- Recharts bar chart visualization
- Experiment configuration table (seed, dataset, environment, epochs, learning rate)
- Scrollable execution log with simulated run button
- Clear labelling of demo data vs paper-reported values

### Metrics Comparison
- Per-paper comparison tables with Δ (delta) column
- Colour-coded delta (green ≤1%, amber ≤5%, red >5%)
- Recharts bar charts per paper
- Explicit integrity notice distinguishing sources of values

### Research Reports
- Per-paper report library with contents preview
- JSON export of complete paper record + implementation plan + experiments
- Staggered batch export for all papers

### Workspace Overview Dashboard
- Five-stat strip (papers, algorithms, datasets, experiments, reproductions)
- Recent papers table with status, domain and date
- Research pipeline stage indicator driven by real store data
- Activity timeline from actual upload/plan/experiment events
- Quick actions panel

### Developer Environment (Code & Tests)
- Generated file explorer showing scaffold and test filenames
- One-click download of `scaffold_{id}.py` and `tests_{id}.py`
- Engineering stats panel (total plans, steps, completion percentage)
- Honest test status ("stubs · not executed") with explanation

---

## Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript) |
| Styling | Tailwind CSS v4 with CSS custom properties design tokens |
| Animation | Framer Motion v15 |
| Knowledge Graph | D3.js v7 (force simulation, zoom/pan) |
| PDF Parsing | PDF.js v5 (client-side, no server) |
| State Management | Zustand v5 with localStorage persistence |
| Code Editor | Monaco Editor (via @monaco-editor/react) |
| Charts | Recharts v3 |
| File Upload | react-dropzone |
| Typography | Playfair Display (serif headings) + Inter (UI) + JetBrains Mono (code/metrics) |
| Deployment | Vercel |

**No backend. No database. No environment variables required.**

All data lives in the browser's `localStorage`. The app is a pure client-side Next.js application with static and partial-prerender routes.

---

## Architecture

```
Paper2Product (Next.js App Router)
│
├── src/app/                       # Route segments
│   ├── page.tsx                   # Landing page
│   ├── layout.tsx                 # Root layout (fonts, page transition wrapper)
│   └── workspace/                 # Main application workspace
│       ├── layout.tsx             # Workspace shell (nav rail + main)
│       ├── page.tsx               # Overview dashboard
│       ├── papers/                # Paper library + [id] analysis page
│       ├── graph/                 # Knowledge graph
│       ├── algorithms/            # Algorithm catalogue
│       ├── datasets/              # Dataset explorer
│       ├── implementation/        # Plan list + [id] implementation lab
│       ├── code/                  # Code & tests developer view
│       ├── experiments/           # Experiment list + [id] studio
│       ├── runs/                  # Reproduction runs table
│       ├── metrics/               # Metrics comparison
│       └── reports/               # Research report library
│
├── src/components/
│   ├── ui/                        # Button, Badge, Card, Progress, Skeleton, Tooltip
│   └── features/                  # LandingClient, WorkspaceNav, KnowledgeGraph,
│                                  # PageTransition, usePaperUpload hook
│
├── src/store/index.ts             # Zustand store (persist to localStorage)
├── src/types/index.ts             # All TypeScript interfaces
├── src/lib/
│   ├── pdfParser.ts               # PDF.js dynamic import wrapper
│   ├── extractionHeuristics.ts    # Rule-based text extraction
│   └── codeGenerator.ts          # Python scaffold + pytest generator
└── src/data/samplePaper.ts        # ResNet fixture (pre-loaded on first visit)
```

### Data flow

```
PDF Upload
  → PDF.js (client-side text extraction)
  → Extraction heuristics (title / authors / abstract / algorithms / datasets / metrics)
  → Zustand store (persisted to localStorage)
  → All pages read from store (no prop drilling, no server state)
```

---

## Project Structure

```
paper2product/
├── src/
│   ├── app/                 # Next.js App Router pages
│   ├── components/          # Shared UI and feature components
│   ├── data/                # Sample paper fixture
│   ├── lib/                 # PDF parsing, heuristics, code generation
│   ├── store/               # Zustand global state
│   └── types/               # TypeScript interfaces
├── public/                  # Static assets
├── next.config.ts           # Next.js 16 configuration
├── tailwind.config.ts       # Design token documentation (Tailwind v4)
├── tsconfig.json
└── package.json
```

---

## Installation & Local Setup

### Prerequisites

- Node.js 20+
- npm 10+

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/aanyaagrawal26/PAPER2PRODUCT.git
cd PAPER2PRODUCT

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm run start
```

### No environment variables are required.

This application has no server-side secrets, API keys, or external service integrations. Everything runs in the browser.

---

## The Research-to-Reproduction Workflow

### Step 1 — Upload a paper
Drag and drop a text-based research PDF onto the landing page or any workspace upload zone. The file is parsed client-side using PDF.js; no data is sent to any server.

### Step 2 — Review extracted information
The paper analysis page shows the extracted title, authors, year, abstract, methodology, contributions and limitations in a two-column editorial layout. The right panel lists extracted algorithms, datasets and reported metrics.

> All extraction is **heuristic** (keyword matching, known dataset name lookup, regex metric patterns). Accuracy depends on the PDF's text layer quality. Results must be reviewed before use.

### Step 3 — Generate an implementation plan
Click "Generate Implementation Plan" on the paper analysis page. A checklist of implementation steps is created from the extracted algorithm pseudocode and stored in your workspace.

### Step 4 — Work in the Implementation Lab
Open the lab to see the step checklist, check off completed steps, read and edit the auto-generated Python scaffold and pytest stubs in Monaco editors, and download both files.

### Step 5 — Record an experiment
Navigate to Experiments to view the sample reproduction run. The studio shows paper-reported metrics side by side with reproduced measurements, a bar chart comparison, the experiment configuration, and execution logs.

### Step 6 — Compare metrics
The Metrics Comparison page shows per-paper tables with Δ columns and bar charts. All demo values are explicitly flagged.

### Step 7 — Export a report
The Research Reports page exports a complete JSON document containing the paper record, implementation plan, and all experiments for archival or sharing.

---

## Honest Capability Disclosure

This tool makes the following things **very clear** throughout the UI:

| Capability | Status |
|---|---|
| PDF text extraction | ✅ Real — PDF.js client-side |
| Algorithm extraction | ⚠️ Heuristic — keyword matching, labelled "HEURISTIC" in code |
| Dataset detection | ⚠️ Heuristic — known dataset name lookup |
| Metric extraction | ⚠️ Heuristic — regex pattern matching |
| Knowledge graph | ✅ Real — built from actual extracted entities |
| Implementation plans | ✅ Real — generated from extracted steps, editable |
| Python scaffold | ✅ Real — downloadable, labelled "AUTO-GENERATED — Review before use" |
| Pytest stubs | ✅ Real — downloadable, stubs that skip until implemented |
| Test execution | 🎭 Simulated — labelled "Run Tests (Simulated)" |
| Experiment results | 🎭 Sample data — labelled "DEMO DATA" with amber banners |
| LLM analysis | ❌ Not implemented — no AI/LLM integration |
| OCR | ❌ Not implemented — requires a text-layer PDF |
| Vector search | ❌ Not implemented |
| Actual code execution | ❌ Not implemented — Python runs locally after download |

---

## Current Limitations

1. **PDF quality dependency** — Scanned PDFs without a text layer will produce no useful extraction. Only text-based PDFs work.
2. **Heuristic extraction accuracy** — Algorithm and metric extraction is best-effort regex/keyword matching. It will miss content and produce false positives on some papers.
3. **No collaboration** — All data is stored in browser `localStorage`. Clearing browser data or switching browsers loses your workspace.
4. **No export to execution** — Generated Python scaffolds are templates; they require human completion before they can run.
5. **Sample experiment data** — The pre-loaded ResNet experiment uses illustrative numbers, not actual training results.
6. **No cross-paper analysis** — Metrics comparison is per-paper; there is no automated cross-paper insight generation.

---

## Future Scope

- **LLM-powered extraction** — Replace heuristics with structured LLM prompts for better accuracy
- **Backend + user accounts** — PostgreSQL + Auth for multi-user, persistent workspaces
- **Real code execution** — Sandboxed Python execution via e.g. Pyodide or a managed runner
- **Semantic similarity** — Vector embeddings for related-paper discovery
- **Citation graph** — Cross-paper reference network
- **Export to Jupyter** — Generate runnable notebooks from implementation plans
- **Collaboration** — Shared workspaces and annotations

---

## Contributing

Pull requests are welcome. For large changes, open an issue first to discuss what you would like to change.

```bash
# Fork, clone, install
git clone https://github.com/aanyaagrawal26/PAPER2PRODUCT.git
npm install

# Create a feature branch
git checkout -b feat/your-feature

# Make changes, then build and check types
npm run build
npx tsc --noEmit

# Push and open a PR
```

---

## License

MIT
