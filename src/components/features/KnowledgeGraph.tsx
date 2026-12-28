'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3';
import Link from 'next/link';
import { useStore } from '@/store';
import type { ResearchPaper, Algorithm, Dataset, Metric } from '@/types';

// ─── Types ────────────────────────────────────────────────────────────────────

type NodeType = 'paper' | 'algorithm' | 'dataset' | 'metric';

interface GraphNode extends d3.SimulationNodeDatum {
  id: string;
  type: NodeType;
  label: string;
  data: ResearchPaper | Algorithm | Dataset | Metric;
}

interface GraphEdge extends d3.SimulationLinkDatum<GraphNode> {
  source: string | GraphNode;
  target: string | GraphNode;
  relationship: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const NODE_COLORS: Record<NodeType, string> = {
  paper: '#3D6B4F',
  algorithm: '#C0472A',
  dataset: '#1A1814',
  metric: '#8FA896',
};

const NODE_OPACITY: Record<NodeType, number> = {
  paper: 1,
  algorithm: 1,
  dataset: 0.65,
  metric: 1,
};

const TYPE_LABELS: Record<NodeType, string> = {
  paper: 'Papers',
  algorithm: 'Algorithms',
  dataset: 'Datasets',
  metric: 'Metrics',
};

// ─── Build graph data ─────────────────────────────────────────────────────────

function buildGraph(papers: ResearchPaper[]): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const algorithmIds = new Set<string>();
  const datasetIds = new Set<string>();
  const metricIds = new Set<string>();

  papers.forEach((paper) => {
    nodes.push({ id: paper.id, type: 'paper', label: paper.title, data: paper });

    paper.algorithms.forEach((algo) => {
      if (!algorithmIds.has(algo.id)) {
        algorithmIds.add(algo.id);
        nodes.push({ id: algo.id, type: 'algorithm', label: algo.name, data: algo });
      }
      edges.push({ source: paper.id, target: algo.id, relationship: 'extracted from' });
    });

    paper.datasets.forEach((ds) => {
      if (!datasetIds.has(ds.id)) {
        datasetIds.add(ds.id);
        nodes.push({ id: ds.id, type: 'dataset', label: ds.name, data: ds });
      }
      edges.push({ source: paper.id, target: ds.id, relationship: 'uses' });
    });

    paper.metrics.forEach((m) => {
      if (!metricIds.has(m.id)) {
        metricIds.add(m.id);
        nodes.push({ id: m.id, type: 'metric', label: m.name, data: m });
      }
      edges.push({ source: paper.id, target: m.id, relationship: 'reports' });
    });
  });

  return { nodes, edges };
}

// ─── Node shape renderer ──────────────────────────────────────────────────────

function drawNodeShape(
  selection: d3.Selection<SVGGElement, GraphNode, SVGGElement, unknown>
) {
  selection.each(function (d) {
    const g = d3.select(this);
    const color = NODE_COLORS[d.type];
    const opacity = NODE_OPACITY[d.type];

    if (d.type === 'paper') {
      g.append('circle')
        .attr('r', 18)
        .attr('fill', color)
        .attr('fill-opacity', opacity)
        .attr('stroke', '#F7F4EE')
        .attr('stroke-width', 2);
    } else if (d.type === 'algorithm') {
      // Diamond = rotated square
      g.append('rect')
        .attr('x', -13)
        .attr('y', -13)
        .attr('width', 26)
        .attr('height', 26)
        .attr('transform', 'rotate(45)')
        .attr('fill', color)
        .attr('fill-opacity', opacity)
        .attr('stroke', '#F7F4EE')
        .attr('stroke-width', 2);
    } else if (d.type === 'dataset') {
      g.append('rect')
        .attr('x', -12)
        .attr('y', -12)
        .attr('width', 24)
        .attr('height', 24)
        .attr('fill', color)
        .attr('fill-opacity', opacity)
        .attr('stroke', '#F7F4EE')
        .attr('stroke-width', 2);
    } else if (d.type === 'metric') {
      // Triangle
      g.append('polygon')
        .attr('points', '0,-16 14,10 -14,10')
        .attr('fill', color)
        .attr('fill-opacity', opacity)
        .attr('stroke', '#F7F4EE')
        .attr('stroke-width', 2);
    }
  });
}

// ─── Inspector panel ──────────────────────────────────────────────────────────

function InspectorPanel({ node, onClose }: { node: GraphNode | null; onClose: () => void }) {
  if (!node) {
    return (
      <div
        className="hidden md:flex flex-col items-center justify-center h-full"
        style={{ color: 'var(--color-warm-grey)' }}
      >
        <p className="font-sans text-xs text-center leading-relaxed">
          Click a node to<br />inspect details
        </p>
      </div>
    );
  }

  const color = NODE_COLORS[node.type];

  function renderDetails() {
    if (node!.type === 'paper') {
      const p = node!.data as ResearchPaper;
      return (
        <>
          <p className="font-serif font-bold text-base leading-snug" style={{ color: 'var(--color-ink)' }}>
            {p.title}
          </p>
          <p className="font-sans text-xs mt-1" style={{ color: 'var(--color-graphite)', fontVariant: 'small-caps' }}>
            {p.authors.join(', ')}
          </p>
          <p className="font-mono text-xs mt-1" style={{ color: 'var(--color-warm-grey)' }}>{p.year}</p>
          <div className="mt-3 flex flex-col gap-1">
            <span className="font-mono text-[10px]" style={{ color: 'var(--color-graphite)' }}>
              {p.algorithms.length} algorithm{p.algorithms.length !== 1 ? 's' : ''}
            </span>
            <span className="font-mono text-[10px]" style={{ color: 'var(--color-graphite)' }}>
              {p.datasets.length} dataset{p.datasets.length !== 1 ? 's' : ''}
            </span>
          </div>
          <Link
            href={`/workspace/papers/${p.id}`}
            className="mt-4 inline-flex items-center gap-1 font-sans text-xs underline underline-offset-2"
            style={{ color: 'var(--color-green)' }}
          >
            Open paper →
          </Link>
        </>
      );
    }

    if (node!.type === 'algorithm') {
      const a = node!.data as Algorithm;
      return (
        <>
          <p className="font-sans font-medium text-sm" style={{ color: 'var(--color-ink)' }}>{a.name}</p>
          <p className="font-mono text-[10px] mt-0.5" style={{ color: 'var(--color-sage)' }}>{a.complexity}</p>
          <p className="font-sans text-xs mt-2 leading-relaxed" style={{ color: 'var(--color-graphite)' }}>
            {a.description}
          </p>
          <Link
            href={`/workspace/implementation/${a.id}`}
            className="mt-4 inline-flex items-center gap-1 font-sans text-xs underline underline-offset-2"
            style={{ color: 'var(--color-green)' }}
          >
            Open implementation →
          </Link>
        </>
      );
    }

    if (node!.type === 'dataset') {
      const ds = node!.data as Dataset;
      return (
        <>
          <p className="font-sans font-medium text-sm" style={{ color: 'var(--color-ink)' }}>{ds.name}</p>
          <p className="font-mono text-xs mt-0.5" style={{ color: 'var(--color-graphite)' }}>{ds.size}</p>
          <p className="font-sans text-xs mt-2 leading-relaxed" style={{ color: 'var(--color-graphite)' }}>
            {ds.description}
          </p>
        </>
      );
    }

    if (node!.type === 'metric') {
      const m = node!.data as Metric;
      return (
        <>
          <p className="font-sans font-medium text-sm" style={{ color: 'var(--color-ink)' }}>{m.name}</p>
          <p className="font-mono text-lg font-bold mt-1" style={{ color: 'var(--color-green)' }}>
            {m.value}<span className="text-xs ml-0.5 font-normal">{m.unit}</span>
          </p>
          <p className="font-mono text-[10px] mt-1" style={{ color: 'var(--color-sage)' }}>
            (paper-reported)
          </p>
        </>
      );
    }
  }

  return (
    <div className="p-5 flex flex-col h-full overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <span
          className="font-mono text-[10px] tracking-widest uppercase px-2 py-0.5 rounded"
          style={{ color, backgroundColor: `${color}18` }}
        >
          {node.type}
        </span>
        <button
          onClick={onClose}
          className="font-mono text-xs"
          style={{ color: 'var(--color-warm-grey)' }}
          aria-label="Close inspector"
        >
          ✕
        </button>
      </div>
      {renderDetails()}
    </div>
  );
}

// ─── Tooltip ──────────────────────────────────────────────────────────────────

interface TooltipState {
  x: number;
  y: number;
  label: string;
  type: NodeType;
}

// ─── Main component ───────────────────────────────────────────────────────────

interface KnowledgeGraphProps {
  className?: string;
}

export function KnowledgeGraph({ className = '' }: KnowledgeGraphProps) {
  const papers = useStore((s) => s.papers);
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const simulationRef = useRef<d3.Simulation<GraphNode, GraphEdge> | null>(null);

  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<NodeType | 'all'>('all');

  // We need stable references to these for the D3 event handlers
  const searchRef = useRef(search);
  const typeFilterRef = useRef(typeFilter);
  useEffect(() => { searchRef.current = search; }, [search]);
  useEffect(() => { typeFilterRef.current = typeFilter; }, [typeFilter]);

  // ── D3 simulation ─────────────────────────────────────────────────────────

  const initSimulation = useCallback(() => {
    const svg = svgRef.current;
    const container = containerRef.current;
    if (!svg || !container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    // Clear previous render
    d3.select(svg).selectAll('*').remove();
    if (simulationRef.current) {
      simulationRef.current.stop();
    }

    if (papers.length === 0) return;

    const { nodes, edges } = buildGraph(papers);

    // SVG setup
    const svgSel = d3.select(svg)
      .attr('width', width)
      .attr('height', height);

    // Defs: arrow marker
    const defs = svgSel.append('defs');
    defs.append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '-0 -5 10 10')
      .attr('refX', 26)
      .attr('refY', 0)
      .attr('orient', 'auto')
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .append('path')
      .attr('d', 'M 0,-4 L 8,0 L 0,4')
      .attr('fill', '#DDD5C8');

    // Zoom + pan
    const zoomG = svgSel.append('g').attr('class', 'zoom-g');

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 4])
      .on('zoom', (event) => {
        zoomG.attr('transform', event.transform);
      });
    svgSel.call(zoom);

    // Edges
    const edgeG = zoomG.append('g').attr('class', 'edges');
    const link = edgeG
      .selectAll<SVGLineElement, GraphEdge>('line')
      .data(edges)
      .enter()
      .append('line')
      .attr('stroke', '#DDD5C8')
      .attr('stroke-width', 1.5)
      .attr('stroke-opacity', 0)
      .attr('marker-end', 'url(#arrowhead)');

    // Animate edges in
    link.transition()
      .duration(600)
      .delay((_, i) => i * 30)
      .attr('stroke-opacity', 0.6);

    // Nodes
    const nodeG = zoomG.append('g').attr('class', 'nodes');
    const node = nodeG
      .selectAll<SVGGElement, GraphNode>('g')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('cursor', 'pointer')
      .attr('opacity', 0)
      .call(drawNodeShape);

    // Labels
    node.append('text')
      .text((d) => d.label.length > 18 ? d.label.slice(0, 16) + '…' : d.label)
      .attr('dy', (d) => d.type === 'metric' ? 24 : d.type === 'paper' ? 26 : 22)
      .attr('text-anchor', 'middle')
      .attr('font-size', 10)
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('fill', '#5C5750')
      .attr('pointer-events', 'none');

    // Fade nodes in
    node.transition()
      .duration(500)
      .delay((_, i) => i * 40)
      .attr('opacity', 1);

    // Drag
    const drag = d3.drag<SVGGElement, GraphNode>()
      .on('start', (event, d) => {
        if (!event.active) sim.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event, d) => {
        if (!event.active) sim.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    node.call(drag);

    // Hover
    node
      .on('mouseenter', (event: MouseEvent, d: GraphNode) => {
        const rect = (event.target as Element).closest('svg')!.getBoundingClientRect();
        setTooltip({
          x: event.clientX - rect.left + 12,
          y: event.clientY - rect.top - 32,
          label: d.label,
          type: d.type,
        });

        // Highlight connected edges
        link.attr('stroke', (e: GraphEdge) => {
          const srcId = typeof e.source === 'object' ? (e.source as GraphNode).id : e.source;
          const tgtId = typeof e.target === 'object' ? (e.target as GraphNode).id : e.target;
          return srcId === d.id || tgtId === d.id ? '#3D6B4F' : '#DDD5C8';
        }).attr('stroke-width', (e: GraphEdge) => {
          const srcId = typeof e.source === 'object' ? (e.source as GraphNode).id : e.source;
          const tgtId = typeof e.target === 'object' ? (e.target as GraphNode).id : e.target;
          return srcId === d.id || tgtId === d.id ? 2.5 : 1.5;
        });
      })
      .on('mousemove', (event: MouseEvent) => {
        const rect = (event.target as Element).closest('svg')!.getBoundingClientRect();
        setTooltip((prev) =>
          prev ? { ...prev, x: event.clientX - rect.left + 12, y: event.clientY - rect.top - 32 } : null
        );
      })
      .on('mouseleave', () => {
        setTooltip(null);
        link.attr('stroke', '#DDD5C8').attr('stroke-width', 1.5);
      })
      .on('click', (_event: MouseEvent, d: GraphNode) => {
        setSelectedNode(d);
      });

    // Force simulation
    const sim = d3.forceSimulation<GraphNode, GraphEdge>(nodes)
      .force('link', d3.forceLink<GraphNode, GraphEdge>(edges).id((d) => d.id).distance(120))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide(40))
      .on('tick', () => {
        link
          .attr('x1', (d) => (d.source as GraphNode).x ?? 0)
          .attr('y1', (d) => (d.source as GraphNode).y ?? 0)
          .attr('x2', (d) => (d.target as GraphNode).x ?? 0)
          .attr('y2', (d) => (d.target as GraphNode).y ?? 0);

        node.attr('transform', (d) => `translate(${d.x ?? 0},${d.y ?? 0})`);
      });

    simulationRef.current = sim as unknown as d3.Simulation<GraphNode, GraphEdge>;
  }, [papers]);

  useEffect(() => {
    initSimulation();
    return () => {
      simulationRef.current?.stop();
    };
  }, [initSimulation]);

  // Filter nodes by search/type
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const q = search.toLowerCase();
    d3.select(svg)
      .selectAll<SVGGElement, GraphNode>('.node')
      .attr('opacity', (d) => {
        const matchesSearch = q === '' || d.label.toLowerCase().includes(q);
        const matchesType = typeFilter === 'all' || d.type === typeFilter;
        return matchesSearch && matchesType ? 1 : 0.1;
      });
  }, [search, typeFilter]);

  // ── Empty state ───────────────────────────────────────────────────────────

  if (papers.length === 0) {
    return (
      <div className={`flex items-center justify-center h-full ${className}`}>
        <div className="text-center flex flex-col items-center gap-4">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <circle cx="24" cy="24" r="22" stroke="var(--color-sand)" strokeWidth="1.5" />
            <circle cx="10" cy="16" r="4" stroke="var(--color-warm-grey)" strokeWidth="1.5" />
            <circle cx="38" cy="16" r="4" stroke="var(--color-warm-grey)" strokeWidth="1.5" />
            <circle cx="10" cy="32" r="4" stroke="var(--color-warm-grey)" strokeWidth="1.5" />
            <circle cx="38" cy="32" r="4" stroke="var(--color-warm-grey)" strokeWidth="1.5" />
          </svg>
          <p className="font-sans text-sm" style={{ color: 'var(--color-graphite)' }}>
            Upload papers to build your knowledge graph
          </p>
        </div>
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────

  const typeButtons: Array<{ key: NodeType | 'all'; label: string }> = [
    { key: 'all', label: 'All' },
    { key: 'paper', label: TYPE_LABELS.paper },
    { key: 'algorithm', label: TYPE_LABELS.algorithm },
    { key: 'dataset', label: TYPE_LABELS.dataset },
    { key: 'metric', label: TYPE_LABELS.metric },
  ];

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Search + filter bar */}
      <div
        className="flex flex-col sm:flex-row items-start sm:items-center gap-3 px-4 py-3 border-b shrink-0"
        style={{ borderColor: 'var(--color-sand)', backgroundColor: 'var(--color-bg-secondary)' }}
      >
        <input
          type="text"
          placeholder="Search nodes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="font-sans text-xs px-3 py-1.5 rounded border w-full sm:w-48 outline-none focus:ring-1"
          style={{
            borderColor: 'var(--color-sand)',
            backgroundColor: 'var(--color-bg)',
            color: 'var(--color-ink)',
          }}
        />
        <div className="flex gap-1 flex-wrap">
          {typeButtons.map((btn) => (
            <button
              key={btn.key}
              onClick={() => setTypeFilter(btn.key)}
              className="font-mono text-[10px] px-2.5 py-1 rounded border transition-colors duration-150"
              style={{
                borderColor: typeFilter === btn.key ? NODE_COLORS[btn.key as NodeType] ?? 'var(--color-green)' : 'var(--color-sand)',
                color: typeFilter === btn.key ? (NODE_COLORS[btn.key as NodeType] ?? 'var(--color-green)') : 'var(--color-graphite)',
                backgroundColor: typeFilter === btn.key
                  ? `${NODE_COLORS[btn.key as NodeType] ?? 'var(--color-green)'}18`
                  : 'transparent',
              }}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Graph area + inspector */}
      <div className="flex flex-1 overflow-hidden">
        {/* SVG canvas */}
        <div ref={containerRef} className="flex-1 relative overflow-hidden">
          <svg
            ref={svgRef}
            className="w-full h-full"
            style={{ backgroundColor: 'var(--color-bg)' }}
          />

          {/* Tooltip */}
          {tooltip && (
            <div
              className="absolute pointer-events-none px-2 py-1 rounded font-mono text-[10px] shadow-sm border"
              style={{
                left: tooltip.x,
                top: tooltip.y,
                backgroundColor: 'var(--color-bg-secondary)',
                borderColor: 'var(--color-sand)',
                color: 'var(--color-ink)',
                zIndex: 10,
              }}
            >
              <span style={{ color: NODE_COLORS[tooltip.type] }}>■ </span>
              {tooltip.label}
              <span className="ml-1" style={{ color: 'var(--color-warm-grey)' }}>
                ({tooltip.type})
              </span>
            </div>
          )}
        </div>

        {/* Inspector panel */}
        <div
          className="hidden md:flex flex-col border-l w-[280px] shrink-0"
          style={{
            borderColor: 'var(--color-sand)',
            backgroundColor: 'var(--color-bg-secondary)',
          }}
        >
          <div
            className="px-5 py-3 border-b shrink-0"
            style={{ borderColor: 'var(--color-sand)' }}
          >
            <p
              className="font-mono text-[10px] tracking-widest uppercase"
              style={{ color: 'var(--color-warm-grey)' }}
            >
              Inspector
            </p>
          </div>
          <InspectorPanel node={selectedNode} onClose={() => setSelectedNode(null)} />
        </div>
      </div>
    </div>
  );
}
