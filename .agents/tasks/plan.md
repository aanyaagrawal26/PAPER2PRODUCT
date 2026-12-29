# Implementation Plan — Workspace Layout Density & Information Hierarchy

## Design Decisions

1. **No new colour tokens, no new font families, no border-radius changes.** All changes are
   structural (layout grid, padding, component hierarchy). The design system in `globals.css`
   and `tailwind.config.ts` is untouched.

2. **Split into three FEAT areas**: FEAT-001 covers KnowledgeGraph (most self-contained, D3
   complexity warrants isolation); FEAT-002 covers the workspace overview page; FEAT-003 covers
   the nine remaining pages (algorithms, datasets, implementation, code, experiments, runs,
   metrics, reports, papers). This decomposition lets each FEAT be verified independently.

3. **recharts is already installed** (`"recharts": "^3.11.3"` in package.json). The metrics page
   will use it. Import from `'recharts'` directly — no conditional check needed.

4. **`@/lib/codeGenerator` exists** at `src/lib/codeGenerator.ts` and exports
   `generatePythonScaffold` and `generateTests`. The code page will import both.

5. **`PageTransition` wraps every page** (already the pattern in most pages). Pages that
   currently lack it (`workspace/page.tsx`, `papers/page.tsx`, `experiments/page.tsx`,
   `implementation/page.tsx`) will be wrapped.

6. **Framer Motion stagger animation pattern**: use inline `motion.div` with
   `initial={{ opacity: 0, y: 6 }}`, `animate={{ opacity: 1, y: 0 }}`,
   `transition={{ delay: i * 0.05 }}` as specified — not the `custom/variants` pattern
   used in the existing workspace/page.tsx, which is heavier than needed.

7. **`h-[calc(100vh-64px)]` is not right for the graph page**: the workspace layout uses a
   64-px-tall nav rail only on mobile (bottom tab bar). The desktop nav rail is a side rail
   (not top). The graph page's outer div should be `flex-1 overflow-hidden h-full` and the
   KnowledgeGraph container div should be `h-full`. The layout already enforces `h-screen
   overflow-hidden` with `<main className="flex-1 overflow-y-auto">`. Setting
   `className="flex flex-col h-full"` on the graph page's root div (inside PageTransition)
   achieves a full-height canvas without magic numbers.

8. **ResizeObserver for the graph**: D3's SVG dimensions are set imperatively, so we cannot
   rely on CSS `width/height: 100%`. A `ResizeObserver` on `containerRef.current` will fire
   `initSimulation()` on every size change. To avoid infinite loops, track the last width/height
   in a ref and skip re-init when they haven't changed by more than 2px.

9. **Fit-to-screen after simulation stabilises**: use `sim.on('end', fitGraphToScreen)` rather
   than a fixed 300 ms timeout, because on slow machines 300 ms may fire before the layout
   settles. Provide a manual fallback button that calls `fitGraphToScreen` imperatively.

10. **Recharts in metrics page**: wrap the chart in `dynamic(() => import('./MetricsChart'),
    { ssr: false })` within the page file to prevent SSR hydration mismatch with recharts
    (recharts uses `window` on import). Since all workspace pages are `'use client'` anyway,
    the dynamic import is a minor guard — alternatively call it directly since `'use client'`
    disables SSR for the whole tree. Use the direct import and add `'use client'` (already
    present on the page) — this is safe.

---

## Shared helper to create

**`src/components/ui/StatusBadge.tsx`** — extracted from `workspace/page.tsx` and
`papers/page.tsx` where the same `StatusBadge` component is duplicated inline. Single source
for `'processing' | 'ready' | 'error'` status display. Import this in both pages.
*Decision*: create this shared component first so all subsequent pages can use it.

---

## Implementation Order

1. Create `StatusBadge` shared component
2. KnowledgeGraph.tsx + graph/page.tsx (FEAT-001)
3. workspace/page.tsx — dashboard overview (FEAT-002)
4. papers/page.tsx (FEAT-003, item 1)
5. algorithms/page.tsx (FEAT-003, item 2)
6. datasets/page.tsx (FEAT-003, item 3)
7. implementation/page.tsx (FEAT-003, item 4)
8. code/page.tsx (FEAT-003, item 5)
9. experiments/page.tsx (FEAT-003, item 6)
10. runs/page.tsx (FEAT-003, item 7)
11. metrics/page.tsx (FEAT-003, item 8)
12. reports/page.tsx (FEAT-003, item 9)
13. Build verification

---

## Detailed Plan

- [ ] 1. Create shared `StatusBadge` component.
      Extract the identical `StatusBadge` function that currently lives in both
      `workspace/page.tsx` and `papers/page.tsx` into a standalone exportable component.
      Files: `src/components/ui/StatusBadge.tsx`
      Verify: `npm run build` — no type errors (component must accept
      `status: ResearchPaper['status']`).

- [ ] 2. Rewrite `KnowledgeGraph.tsx` — responsive canvas, larger nodes, enhanced inspector.
      Changes:
      - Add `ResizeObserver` in a `useEffect` that watches `containerRef.current`; store
        last rendered dimensions in a ref; call `initSimulation()` only when width or height
        changes by more than 2 px; clean up observer on unmount.
      - In `initSimulation`: read `width = container.clientWidth` and `height =
        container.clientHeight`; pass them as explicit `width` and `height` attributes on the
        SVG (remove the implicit `className="w-full h-full"` sizing that was fighting D3).
      - Increase node sizes: paper circles `r=22`, algorithm diamonds half-size `13→18`
        (rect `x=-18 y=-18 width=36 height=36`), dataset squares `x=-13 y=-13 width=26
        height=26`, metric triangles `0,-20 17,13 -17,13`.
      - Increase label font size to 11px; add a background rect behind each label
        (`fill='var(--color-bg)'`, opacity 0.85, computed from text bbox via
        `node.select('text').node().getBBox()` after appending — safe in browser-only D3).
      - Change force parameters: `d3.forceManyBody().strength(-400)`,
        `d3.forceLink().distance(120)`.
      - Add `fitGraphToScreen` function: iterate `nodes` for min/max x/y, add 60 px padding,
        compute `scale = Math.min((w-120)/(xRange), (h-120)/(yRange))`, clamp to [0.15, 2],
        compute translate to center, apply via the stored `zoom` reference using
        `d3.zoom().transform(svgSel, d3.zoomIdentity.translate(tx,ty).scale(s))`.
      - Store the `zoom` and `svgSel` references in component-level refs so `fitGraphToScreen`
        and toolbar buttons can call them without re-running the simulation.
      - Call `fitGraphToScreen` in `sim.on('end', ...)` callback (fires once after alpha
        cools to alphaMin).
      - Add a slim controls toolbar row above the search/filter bar: "Fit to screen" button,
        "Reset layout" button (clears `fx/fy` on all nodes and calls
        `sim.alpha(0.5).restart()`), "+" zoom-in button, "−" zoom-out button — all call the
        stored zoom ref. Buttons styled with `font-mono text-[10px] px-2.5 py-1 rounded
        border` matching the existing filter buttons' style.
      - `InspectorPanel` when `node === null`: render "Knowledge Graph" heading in
        `font-serif font-semibold`, usage instructions in `font-sans text-xs`, a Legend
        section (each node type with its shape rendered as a small inline SVG snippet and
        `NODE_COLORS` colour), and Graph Statistics showing paper/algorithm/dataset/metric
        counts derived from the `papers` prop passed down from the parent component.
        Pass `papers` as a prop to `InspectorPanel` so it can display counts without
        accessing the store again.
      - `InspectorPanel` when `node !== null`: add a "Connected to" section. After
        `buildGraph` returns, build a neighbour map `Map<string, GraphNode[]>` from edges.
        Pass this map to `InspectorPanel` as `neighbours`. Render the connected nodes as
        a list with type badges and node labels.
      Files: `src/components/features/KnowledgeGraph.tsx`
      Verify: `npm run build` — no TypeScript errors. Load `/workspace/graph` in browser
      and confirm the graph fills the canvas and auto-fits on load.

- [ ] 3. Rewrite `graph/page.tsx` — full-height canvas, correct overflow.
      - Change the outer `PageTransition` and inner div to use `className="flex flex-col
        h-full"` (not `h-screen`, since the workspace layout already constrains the
        `<main>` scroll container).
      - Remove the duplicate `<div className="flex flex-col h-screen">` wrapper; keep a
        single root div with `flex flex-col h-full` and `overflow-hidden`.
      - The `<div className="flex-1 overflow-hidden">` wrapping `<KnowledgeGraph>` can keep
        `minHeight: '500px'` for safety but rely on `flex-1` to fill.
      Files: `src/app/workspace/graph/page.tsx`
      Verify: `npm run build` passes. Graph panel fills the available viewport height.

- [ ] 4. Rewrite `workspace/page.tsx` — full-width dashboard.
      Keep the existing `useDropzone`/`parsePDF`/`extractX` import block and PDF-upload logic.
      Wrap the entire return in `<PageTransition>`.
      Replace the body structure:

      **A. Header row** (`flex items-center justify-between` at top):
      - Left: `<h1 className="font-serif font-black">Research Workspace</h1>` +
        `<p className="font-sans text-sm">` subtitle.
      - Right: Upload Paper button (calls `open()`) + a `<span>` with a 6 px green dot +
        "Active" in `font-sans text-xs` green.

      **B. Statistics strip** (single `<div className="flex border rounded divide-x">`):
      - 5 stats in one horizontal row, each `<div className="flex-1 px-4 py-3 flex flex-col
        gap-0.5">`:
        - Stat 1: `papers.length` / "Papers"
        - Stat 2: `papers.flatMap(p => p.algorithms).length` / "Algorithms"
        - Stat 3: `papers.flatMap(p => p.datasets).length` / "Datasets"
        - Stat 4: `experiments.length` / "Experiments"
        - Stat 5: `experiments.filter(e => e.status === 'completed').length` / "Reproductions"
      - Number in `font-mono text-2xl font-medium` green; label in `font-sans text-xs`
        graphite. Last item has no right border (the divide-x handles separators automatically).

      **C. Main two-column grid** (`<div className="grid grid-cols-3 gap-6">`):
      - LEFT (`col-span-2`):
        - "Recent Papers" heading + "View all →" link.
        - If `papers.length === 0`: empty state with upload CTA (keep existing `EmptyState`).
        - If papers exist: table-style list of last 5 papers sorted by `uploadedAt` desc:
          each row is a `flex items-center gap-4 py-2 border-b` row with:
          paper-icon SVG (12×14) | `<Link>` title in `font-serif text-sm truncate` |
          authors in `font-mono text-xs` graphite | year mono | domain badge | status badge |
          "Open →" link. All as inline items on a single row using `flex`.
        - Below: "Research Pipeline" heading. A `flex items-center gap-0` row with 6 stages.
          Each stage: a small circle (20 px) filled green if condition met, warm-grey border
          if pending. Connect with `<div className="flex-1 h-px">` lines between circles.
          Stage conditions:
          1. Paper Uploaded — `papers.length > 0`
          2. Text Extracted — `papers.some(p => p.rawText.length > 0 || p.status === 'ready')`
          3. Algorithms Identified — `papers.flatMap(p=>p.algorithms).length > 0`
          4. Implementation — `implementationPlans.length > 0` (read from store)
          5. Experiment — `experiments.length > 0`
          6. Reproduction — `experiments.filter(e=>e.status==='completed').length > 0`
          Label each circle with a `font-sans text-[10px]` caption below.

      - RIGHT (`col-span-1`):
        - "Activity" heading. Build `activityItems` array:
          - Up to 5 papers sorted by `uploadedAt` desc: `{ label: 'Paper uploaded · ' +
            paper.title.slice(0,30), time: paper.uploadedAt }`.
          - Up to 3 `implementationPlans` sorted by `createdAt` desc: `{ label: 'Plan
            created · ' + plan.title.slice(0,30), time: plan.createdAt }`.
          - Sort combined array by `time` desc, take first 8.
        - Render as a list: each item is a `flex flex-col gap-0.5 py-2 border-b` with
          `font-sans text-xs` label and `font-mono text-[10px] warm-grey` relative date
          (use `new Date(time).toLocaleDateString('en-GB', {day:'numeric', month:'short'})`).
        - "Quick Actions" heading below. 5 compact rows, each `<Link>` or `<button>` as
          `flex items-center justify-between py-2 border-b font-sans text-sm`:
          - Upload Paper → triggers `open()` (not a Link, a button)
          - Knowledge Graph → `/workspace/graph`
          - New Implementation → `/workspace/implementation`
          - Start Experiment → `/workspace/experiments`
          - Export Report → `/workspace/reports`
          Each has a small arrow `→` on the right in graphite.

      **D. Lower section** (`<div className="grid grid-cols-3 gap-6 mt-6">`):
      - Col 1 "Algorithms": last 4 algorithms from `papers.flatMap(p => p.algorithms.map(a =>
        ({...a, paperTitle: p.title})))` (take last 4). Each row: name in `font-serif
        text-sm font-medium` + complexity badge (mono text-[10px] green-light bg) + paper
        name in `font-mono text-xs` graphite.
      - Col 2 "Datasets": last 4 datasets similarly. Each row: name + size in mono + source
        paper mono.
      - Col 3 "Latest Experiment": `experiments[experiments.length - 1]`. If exists: name in
        serif, status badge, top 2 `reportedMetrics` side-by-side (each metric: name label +
        reported value vs `reproducedMetrics` value with ` (repro)` label in graphite mono,
        in a `grid grid-cols-2 gap-2`). If no experiments: informative empty state.
      Files: `src/app/workspace/page.tsx`
      Verify: `npm run build`. Open `/workspace` — no empty screen real estate below the fold.

- [ ] 5. Rewrite `papers/page.tsx` — richer library view.
      - Wrap in `<PageTransition>`.
      - **Header row**: "My Papers" h1 (serif font-black) + count badge (`font-mono text-xs
        px-2 py-0.5 rounded` bg-green-light text-green) + Upload Paper button (calls
        `open()` from a local `useDropzone`; keep existing PDF-parse logic from workspace
        page — or simply provide a `<Link href="/workspace">Upload Paper</Link>` button that
        navigates to the workspace upload trigger since the full upload logic lives there).
        *Decision*: for simplicity, the Upload Paper button on this page links to
        `/workspace` where the user can drag-drop. Add a note "Drop PDF on the Overview page".
        The full upload logic stays in `workspace/page.tsx` only.
      - **Toolbar row**: search `<input>` (useState `search`), sort `<select>` or existing
        button group for 'Date added'/'Title'/'Year', status filter buttons 'All'/'Ready'/
        'Processing'/'Error' (useState `statusFilter`). Filter `sorted` array client-side:
        `const filtered = sorted.filter(p => matchesSearch && matchesStatus)`.
      - **Paper list**: replace the existing `py-6 border-b` layout with compact rows:
        each `<motion.article>` is `flex items-center gap-4 py-2.5 border-b`. Columns:
        1. Paper icon SVG (14×16) in warm-grey
        2. `<div className="flex-1 min-w-0">`: `<Link>` title `font-serif font-semibold
           text-sm truncate` + authors `font-mono text-xs` on next line
        3. year `font-mono text-xs`
        4. domain `DomainBadge`
        5. `<StatusBadge>` from new shared component
        6. `font-mono text-[10px]` algo count + dataset count
        7. "Open →" link
      - **Empty state**: if `papers.length === 0` show existing SVG + text + "Go to workspace
        to upload" link.
      Files: `src/app/workspace/papers/page.tsx`
      Verify: `npm run build`. Open `/workspace/papers` — rows are compact; search filters.

- [ ] 6. Rewrite `algorithms/page.tsx` — research catalogue.
      - Wrap in `<PageTransition>` (already wrapped — keep it).
      - **Header**: "Algorithms" h1 + count badge + subtitle.
      - **Toolbar**: `<input>` for search by name (useState `search`); complexity filter
        buttons derived from `[...new Set(allAlgorithms.map(a=>a.complexity).filter(Boolean))]`
        — render up to 5 unique complexity values as toggle buttons (useState
        `complexityFilter: string | 'all'`); paper filter `<select>` populated from
        `papers.map(p => ({id: p.id, title: p.title}))` (useState `paperFilter`).
      - **Algorithm rows**: for each algorithm matching filters, a `<motion.div>` row with
        `flex items-start gap-4 py-3 border-b`:
        1. Name in `font-serif font-medium text-sm`
        2. Origin paper link in `font-mono text-xs` graphite underline
        3. Complexity badge (green-light bg, green text, mono text-[10px])
        4. Pseudocode preview: `<pre className="font-mono text-[10px] bg-[var(--color-mono-bg)]
           px-2 py-1 rounded line-clamp-2 max-w-xs">` showing `algo.pseudocode.slice(0,2)
           .join('\n')`
        5. Implementation plan status: check `implementationPlans.find(pl =>
           pl.paperId === algo.paperId)` — if exists render green "Plan exists" badge, else
           warm-grey "No plan" badge. Read `implementationPlans` from store.
        6. "Implement →" `<Link href={'/workspace/implementation'}>` aligned right.
      - **Group by paper**: render a `<div>` heading `font-serif text-xs uppercase tracking-
        widest text-graphite border-b mb-1 pb-1` with paper title before each paper's block.
      Files: `src/app/workspace/algorithms/page.tsx`
      Verify: `npm run build`. Open `/workspace/algorithms` — catalogue rows are compact;
      search and complexity filter work.

- [ ] 7. Rewrite `datasets/page.tsx` — dataset explorer.
      - Wrap in `<PageTransition>` (already wrapped — keep it).
      - **Header**: "Datasets" h1 + count badge + subtitle.
      - **Dataset rows**: each `<motion.div>` with `flex items-start gap-4 py-3 border-b`:
        1. Name in `font-serif font-medium text-sm`
        2. Description `font-sans text-sm line-clamp-2` graphite
        3. Size badge in `font-mono text-[10px] bg-mono-bg px-2 py-0.5 rounded`
        4. Source paper link `font-mono text-xs`
        5. Inferred type badge: pattern-match `ds.name.toLowerCase()`:
           - includes `imagenet` or `cifar` or `coco` or `voc` → `'Vision'`
           - includes `squad` or `glue` or `bert` or `text` or `wiki` or `arxiv` → `'NLP'`
           - includes `graph` or `citation` or `protein` → `'Graph'`
           - includes `audio` or `speech` or `wav` or `librispeech` → `'Audio'`
           - else → `'General'`
           Label with `(Inferred)` in `font-sans text-[10px] warm-grey` appended.
      Files: `src/app/workspace/datasets/page.tsx`
      Verify: `npm run build`. Open `/workspace/datasets` — compact rows with inferred type.

- [ ] 8. Rewrite `implementation/page.tsx` — engineering workflow.
      - **Header row**: "Implementation Plans" h1 + count badge + "New Plan" link to
        `/workspace/papers` (since plans are created from paper detail pages).
      - **Plan rows**: each `<motion.div>` with `flex flex-col gap-2 py-4 border-b`:
        Row 1 (flex): title `font-serif font-medium text-sm` + source paper link mono +
        created date mono + "Open Lab →" link
        Row 2 (flex gap-3): `X/Y steps` mono + `<Progress value={pct} />` (max-w-48) +
        dependencies badges (comma-sep, each `font-mono text-[10px] bg-mono-bg px-1.5 py-0.5
        rounded`)
        Row 3: first 3 step titles as `<ul>` in `font-mono text-[10px] list-none` with
        bullet `·` prefix — if step is `completed` render with `line-through text-warm-grey`.
      Files: `src/app/workspace/implementation/page.tsx`
      Verify: `npm run build`. Open `/workspace/implementation` — compact rows show steps.

- [ ] 9. Rewrite `code/page.tsx` — developer environment entry.
      - Wrap in `<PageTransition>` (already wrapped — keep it).
      - **Two-column layout** (`<div className="grid grid-cols-3 gap-6">`):
        LEFT (`col-span-2`): "Implementation Plans" heading + compact plan list (same row
        pattern as step 8 but lighter — just title, paper, progress bar, "Open Lab →" link).
        RIGHT (`col-span-1`): two stacked panels:
        Panel A "Quick Stats": `<div className="flex flex-col gap-1 p-4 border rounded mb-4">`.
        Stats: total plans, total steps, completed steps, percent complete — each in
        `font-mono text-sm` number + `font-sans text-xs` label.
        Panel B "Generated Files": for each plan, two file rows:
        - `scaffold_{plan.paperId}.py` with Download button that calls
          `generatePythonScaffold(paper)` via blob download (import `generatePythonScaffold`
          from `'@/lib/codeGenerator'`).
        - `tests_{plan.paperId}.py` with Download button calling `generateTests(paper)`.
        Each file row: `flex items-center justify-between py-2 border-b` with `font-mono
        text-xs` filename + "Download" button in secondary style.
        Only show files for plans where `paper` resolves from the store.
      Files: `src/app/workspace/code/page.tsx`
      Verify: `npm run build`. Download buttons produce valid Python files.

- [ ] 10. Rewrite `experiments/page.tsx` — experiment list.
       - Wrap in `<PageTransition>` (keep existing wrap pattern from Badge import).
         *Note*: currently this page does NOT wrap in `<PageTransition>` — add it.
       - **Header**: "Experiments" h1 + count badge + "New Experiment" `<button disabled>`
         styled as a secondary button with `opacity-50 cursor-not-allowed` (placeholder).
       - **Experiment rows**: each `<motion.div>` with `flex flex-col gap-1.5 py-3 border-b`:
         Row 1 (flex gap-3): name `font-serif font-medium text-sm` + status `<Badge>` +
         "Open Studio →" `<Link href={'/workspace/experiments/'+exp.id}>` aligned right
         Row 2: paper link mono text-xs
         Row 3: config summary `font-mono text-[10px] warm-grey` —
         `seed={exp.config.seed}  ·  {exp.config.datasetVersion}  ·  {exp.config.environment}`
         Row 4: metrics mini-grid — first 2 `exp.reportedMetrics` as
         `font-mono text-[10px]`: `{metric.name}: {metric.value}{metric.unit}` in a
         `flex gap-4` row
         Row 5: created date `font-mono text-[10px] warm-grey`
       Files: `src/app/workspace/experiments/page.tsx`
       Verify: `npm run build`. Open `/workspace/experiments` — richer rows with config.

- [ ] 11. Rewrite `runs/page.tsx` — reproduction history.
       - Wrap in `<PageTransition>` (already wrapped — keep it).
       - **Show all experiments** (not just those with both metric sets), but highlight metric
         comparison only when `exp.reportedMetrics.length > 0 && exp.reproducedMetrics.length > 0`.
       - **Run rows**: each `<motion.div>` with `flex flex-col gap-1.5 py-3 border-b`:
         Row 1 (flex): name `font-serif font-medium text-sm` + status badge + `<Link>` right
         Row 2: paper link mono text-xs + environment mono text-xs
         Row 3 (metric comparison — only if both metric sets exist): for the first metric in
         `exp.reportedMetrics`, show:
         `{name}` label | "Paper: {reported value}{unit}" in `font-mono text-xs ink` |
         "Repro: {reproduced value}{unit}" in mono green | "Δ {delta}" coloured:
         - Compute `delta = Math.abs(parseFloat(repro) - parseFloat(reported))`.
         - If `delta / parseFloat(reported) <= 0.01` → green; if > 0.05 → vermilion; else
           warm-grey.
         - Display as `Δ {delta.toFixed(2)}`.
         If `exp.reproducedMetrics[0]?.isDemo`, show amber "Sample Data" badge.
       Files: `src/app/workspace/runs/page.tsx`
       Verify: `npm run build`. Open `/workspace/runs` — delta colour-coding visible for
       the sample experiment.

- [ ] 12. Rewrite `metrics/page.tsx` — metrics comparison with charts.
       - Wrap in `<PageTransition>` (already wrapped — keep it).
       - **Prominent notice** banner at top: a `<div className="flex items-start gap-2 p-3
         border rounded">` with an ℹ SVG and text "Values marked (paper-reported) are from
         the paper text. Reproduced values are from simulation runs." in `font-sans text-xs`.
       - **Group by paper**: `papers.filter(p => p.metrics.length > 0)`. For each paper:
         - Paper title as `<h2 className="font-serif font-semibold text-base mt-6 mb-3">`.
         - Comparison table with columns: Metric Name | Paper Reports | Reproduced | Delta |
           Status. Each cell styled as before. Delta computed as in runs page. Colour-code
           the Delta cell: green if ≤1%, vermilion if >5%, warm-grey otherwise.
           Status cell: green checkmark SVG if ≤1%, red × if >5%, `—` otherwise.
         - **Recharts bar chart** below each table for papers with at least one reproduced
           value. Build `chartData = paper.metrics.filter(m => m.reproducedValue).map(m =>
           ({ name: m.name, 'Paper': parseFloat(m.value), 'Reproduced':
           parseFloat(m.reproducedValue!) }))`. Render:
           ```tsx
           <ResponsiveContainer width="100%" height={200}>
             <BarChart data={chartData}>
               <XAxis dataKey="name" tick={{fontSize: 10, fontFamily: 'JetBrains Mono'}} />
               <YAxis tick={{fontSize: 10}} />
               <Tooltip />
               <Legend />
               <Bar dataKey="Paper" fill="var(--color-green)" />
               <Bar dataKey="Reproduced" fill="var(--color-sage)" />
             </BarChart>
           </ResponsiveContainer>
           ```
           Import `{ BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer }`
           from `'recharts'` at the top of the file.
         - If no reproduced values exist for a paper: show `font-sans text-xs warm-grey`
           note "No reproduction data yet."
       Files: `src/app/workspace/metrics/page.tsx`
       Verify: `npm run build`. Open `/workspace/metrics` — charts render for the sample
       paper's metrics.

- [ ] 13. Rewrite `reports/page.tsx` — report library for ALL papers.
       - Wrap in `<PageTransition>` (already wrapped — keep it).
       - **Change**: currently only shows `reportablePapers` (papers with experiments). Change
         to show ALL `papers` — every paper gets a report entry.
       - **Header row**: "Research Reports" h1 + count badge (papers.length) + "Generate All
         Reports" button (kept, calls `handleGenerateAll`).
       - **Report rows**: each `<motion.div>` with `flex flex-col gap-2 py-4 border-b`:
         Row 1 (flex justify-between): `font-serif font-semibold text-sm`
         "Research Report: {paper.title}" + action buttons row
         Row 2: paper reference `font-mono text-xs` link to `/workspace/papers/{id}` +
         generation date `font-mono text-xs warm-grey` ("Generated today" or today's date —
         use `useEffect` hydration-safe pattern already present in this file)
         Row 3: report sections preview list — `font-mono text-[10px]` items on one line
         separated by `·`: "Abstract · Algorithms ({n}) · Datasets ({n}) · Metrics ({n}) ·
         Impl. {hasplan? 'Yes':'—'} · Experiments ({n})"
         Row 4: two buttons:
         - "Export JSON" calls `handleExport(paper.id)` (keep existing logic)
         - "View Details" `<button disabled>` placeholder with `opacity-50`
       Files: `src/app/workspace/reports/page.tsx`
       Verify: `npm run build`. Open `/workspace/reports` — sample paper appears even
       without experiments.

- [ ] 14. Build verification.
       Run `npm run build` from the project root. Expected: 0 TypeScript errors, 0 ESLint
       errors, all 11 workspace routes compile. The build output should show each page as
       a client bundle (marked `○` or `●` in Next.js output). No `any` types permitted
       (TypeScript strict mode is on).
       Files: none (verification only)
       Verify: `npm run build` exits with code 0 in
       `/Users/hp/Desktop/Paper2Product/paper2product`.

---

## Potential Pitfalls

### TypeScript strict mode
- `d3.zoom()` returns `d3.ZoomBehavior<SVGSVGElement, unknown>`. Calling `.transform()` on
  it requires the first argument to be a D3 selection, not the raw SVG element. Store the
  selection (`svgSel`) in a ref; type it as
  `React.MutableRefObject<d3.Selection<SVGSVGElement, unknown, null, undefined> | null>`.
- `sim.on('end', callback)` returns the simulation; TypeScript may complain about unused
  return value — assign to `_` or chain.
- When computing `delta`, `parseFloat` returns `NaN` if the string is non-numeric — guard
  with `isNaN(delta) ? null : delta`.
- `getBBox()` is not in the TypeScript DOM lib for `SVGTextElement` directly — cast:
  `(textNode as SVGTextElement).getBBox()`. This is browser-only so it's fine inside the
  D3 `useEffect`.
- `algo.pseudocode` is `string[]` per types — `algo.pseudocode.slice(0,2).join('\n')` is safe.
- `implementationPlans` must be read from `useStore` in `algorithms/page.tsx` — currently that
  page only reads `papers`.

### D3 typing
- `d3.forceLink<GraphNode, GraphEdge>()` requires explicit generic types to satisfy strict
  null checks on `.id()` callback.
- The node selection type in `drawNodeShape` is
  `d3.Selection<SVGGElement, GraphNode, SVGGElement, unknown>` — this exact type must match
  the `node.call(drawNodeShape)` call.
- `ResizeObserver` is in the global `lib.dom.d.ts` — no additional import needed; just
  `new ResizeObserver(callback)`.

### recharts
- `recharts` v3.x is installed. Import paths haven't changed from v2 for the components used.
- Recharts uses `window` internally — safe inside `'use client'` pages because SSR is
  disabled for the whole client component tree. No `dynamic()` wrapper needed.
- `ResponsiveContainer` requires a numeric or percentage `width` and `height`. Use
  `width="100%"` and `height={200}` (a number, not a string "200px").

### Next.js 16 / React 19
- `useDropzone` returns `open` only when `noClick: true` is set — the existing code already
  sets this correctly.
- `'use client'` must be the first line of every page file, before any imports — verify no
  stray comments above it after edits.
- Next.js 16 may emit build-time warnings about `h-screen` inside a nested layout — these
  are warnings only, not errors.

### hydration
- The `today` date string in `reports/page.tsx` is set via `useEffect` to avoid server/client
  mismatch. Keep this pattern — do not replace it with `new Date().toLocaleDateString()`
  inline in JSX.

### KnowledgeGraph ResizeObserver loop
- Calling `initSimulation()` inside a `ResizeObserver` callback can re-trigger a resize if
  the SVG changes the layout (unlikely since `position: absolute` SVG inside a `flex-1`
  container won't reflow the parent). Guard with the size-change threshold (>2 px) described
  above.
